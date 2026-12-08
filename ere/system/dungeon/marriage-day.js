/**
 * @file 结婚日事件（issue #342，阶段 5a L11）。
 *
 * 全局单字母 y 在主分发中掷出后由分支共用，ere 侧改为显式参数；
 * 所有随机分支均接受注入的随机源，确保测试与回放可复现。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const { begin, STATE } = require('#/system/flow/game-state');
const {
  LOVER_NAMES,
  dungeon_town_lover,
  dungeon_town_lover_chara_enter,
} = require('#/system/dungeon/dungeon-lovers');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { she } = require('#/utils/chara-utils');
const era_flag = require('#/era-utils/era-flag');
const era_exflag = require('#/era-utils/era-exflag');
const { search_family } = require('#/system/chara/chara-family');
const { clitoris_word } = require('#/system/dungeon/dungeon-battle2');
const { item_name, monster_data } = require('#/system/dungeon/monster-data');
const {
  BATTLE_COLUMN,
  battle_column,
} = require('#/system/dungeon/battle-state');
const { SETTING_MASK } = require('#/data/setting-const');
const marriage_beast_kojo = require('#/kojo/marriage-day/beast.kojo');
const marriage_brain_kojo = require('#/kojo/marriage-day/brain.kojo');
const marriage_common_kojo = require('#/kojo/marriage-day/common.kojo');
const marriage_dog_kojo = require('#/kojo/marriage-day/dog.kojo');
const marriage_faily_kojo = require('#/kojo/marriage-day/faily.kojo');
const marriage_giant_kojo = require('#/kojo/marriage-day/giant.kojo');
const marriage_girl_kojo = require('#/kojo/marriage-day/girl.kojo');
const marriage_horse_kojo = require('#/kojo/marriage-day/horse.kojo');
const marriage_insect_kojo = require('#/kojo/marriage-day/insect.kojo');
const marriage_ivy_kojo = require('#/kojo/marriage-day/ivy.kojo');
const marriage_man_kojo = require('#/kojo/marriage-day/man.kojo');
const marriage_orc_kojo = require('#/kojo/marriage-day/orc.kojo');
const marriage_slime_kojo = require('#/kojo/marriage-day/slime.kojo');
const marriage_syokusyu_kojo = require('#/kojo/marriage-day/syokusyu.kojo');
const marriage_you_kojo = require('#/kojo/marriage-day/you.kojo');

const marriage_name = (cid) => item_name(EraChara.get(cid).cflag.spouse || 0);
const talent_name = (index) => era.get(`talentname:${index}`) ?? '';
// ITEM[怪物编号] = 当前持有的对应怪物数量（婚后事件的配偶存在判断条件）。
const monster_stock = (monster_id) => era.get(`item:${monster_id}`) || 0;
const power = (base, exponent) => base ** exponent;
const lover_display_name = (lover_type) => {
  const name = LOVER_NAMES.get(lover_type) ?? '';
  return name ? name.padEnd(14, '　') : '';
};

// CFLAG[603] = 结婚对象状态（0 普通、1 出轨、2 私通、3 私通妊娠）；
const marriage_partner_status = (cid) => EraChara.get(cid).cflag.spouse_status;
// CFLAG[609] = 结婚对象采用角色数据的标志；同名“结婚对象名字”槽。
const marriage_partner_character = (cid) => EraChara.get(cid).cflag.spouse_name;
// JUEL[4]/[5]/[6] = 欲情／恭顺／屈服点数。
const desire_points = (cid) => EraChara.get(cid).jewel.obedience;
const obedience_points = (cid) => EraChara.get(cid).jewel.lust;
const submission_points = (cid) => EraChara.get(cid).jewel.submission;
// TALENT[183]/[184] = 有常客／求爱；Talent.yml 的静态表定义。
const has_regular_customer = (cid) =>
  EraChara.get(cid).talent.has_regular_guest;
const is_courting = (cid) => EraChara.get(cid).talent.seeking_love;

// marriage_day
async function marriage_day(cid, rand = default_rand, restart_turnend = true) {
  const marriage_type = EraChara.get(cid).cflag.spouse; // CFLAG[601] = 结婚对象
  const unavailable =
    EraChara.get(cid).cflag.state !== 0 || marriage_type === 0;

  if (unavailable) {
    if (EraChara.get(cid).cflag.lover === 0) {
      await dungeon_town_lover_chara_enter(cid, rand);
    }
    if (EraChara.get(cid).cflag.lover === 200) {
      await dungeon_town_lover(cid, rand);
    }
    return 0;
  }

  EraChara.get(cid).cflag.spousal_love += 1; // CFLAG[602]
  const monster_id = marriage_type;
  if (marriage_type < 900 && (marriage_partner_character(cid) || 0) === 0) {
    if (monster_stock(monster_id) <= 0) return 0;
  }

  era.println();
  era.drawLine();

  let marriage_chara = 0;
  let lover_type = 0;
  let monster_kind = 0;
  let spouse_name;
  if (marriage_type === 902) {
    lover_type = EraChara.get(cid).cflag.lover;
    spouse_name = lover_display_name(lover_type);
  } else if ((marriage_partner_character(cid) || 0) > 0) {
    marriage_chara = search_family(cid, 'MARRIAGE');
    spouse_name = marriage_chara < 0 ? '奴隶' : chara_name(marriage_chara);
  } else if (marriage_type < 900) {
    monster_data(marriage_type, 5, -1, -1, -1, rand);
    monster_kind = battle_column(BATTLE_COLUMN.RAVISH).rape_type;
    spouse_name = item_name(monster_id);
  } else if (marriage_type === 900) {
    spouse_name = '野狗';
  } else if (marriage_type === 901) {
    spouse_name = '你';
  } else {
    marriage_chara = search_family(cid, 'MARRIAGE');
    spouse_name = marriage_chara < 0 ? '奴隶' : chara_name(marriage_chara);
  }
  await marriage_common_kojo['marriage_day_1']({
    TARGET: String(chara_name(cid)),
    SPOUSE_NAME: String(spouse_name),
  });

  if (EraChara.get(cid).talent.pregnant) {
    await marriage_common_kojo['marriage_day_2']({});
    return 0;
  }
  if (EraChara.get(cid).talent.nursing_child) {
    await marriage_common_kojo['marriage_day_3']({});
    return 0;
  }

  const y = rand(5) + 1;
  let final_y = y;
  EraChara.get(cid).cflag.spouse = marriage_type;
  EraChara.get(cid).cflag.monster_vaginal_ejaculation = 0; // CFLAG[107]
  EraChara.get(cid).cflag.fetus_monster_index = 0; // CFLAG[112] = 异种妊娠对象

  if (marriage_type === 900) {
    final_y = await marriage_day_dog(cid, y, rand);
  } else if (marriage_type === 901) {
    final_y = await marriage_day_you(cid, y, rand);
  } else if (marriage_type === 902) {
    await marriage_day_lovers(lover_type, cid, rand);
  } else if ((marriage_partner_character(cid) || 0) > 0 && marriage_chara > 0) {
    await marriage_day_slave(cid, marriage_chara);
  } else {
    const branches = [
      null,
      orc_marriage_day,
      slime_marriage_day,
      insect_marriage_day,
      ivy_marriage_day,
      syokusyu_marriage_day,
      faily_marriage_day,
      giant_marriage_day,
      man_marriage_day,
      girl_marriage_day,
      beast_marriage_day,
      brain_marriage_day,
      horse_marriage_day,
    ];
    const branch = branches[monster_kind];
    if (branch) final_y = await branch(cid, y, rand);
    else await marriage_day_slave(cid, marriage_chara);
  }

  if (
    (EraChara.get(cid).talent.virgin || 0) === 1 &&
    (EraChara.get(cid).exp.vagina_exp || 0) > 0 &&
    (EraChara.get(cid).talent.vagina_seal || 0) === 0 &&
    (EraChara.get(cid).cflag.special_costume_type || 0) !== 79 &&
    ![2, 3, 4].includes(monster_kind)
  ) {
    await marriage_common_kojo['marriage_day_4']({});
    EraChara.get(cid).talent.virgin = 0; // TALENT[0]（跨域写，属主 chara）
  }

  if (
    EraChara.get(cid).cflag.monster_vaginal_ejaculation !== 0 &&
    ![900, 901, 902].includes(marriage_type)
  ) {
    EraChara.get(cid).cflag.fetus_monster_index = monster_id;
  }

  if ((EraChara.get(cid).talent.lactation_body || 0) === 1) {
    await era.printAndWait(
      `${chara_name(cid)}多余的奶水被卖出了获得${final_y * 100}pts`,
    );
    era_flag.money += final_y * 100;
    era_exflag.legit_money += final_y * 100;
  }
  // 子程序内 BEGIN TURNEND 会结束本次婚后事件。转场是返回值：调用方若已在
  // TURNEND 处理器内，照样会中断余下结算并无限重进本状态，故由
  // restart_turnend 显式关闭；关闭时等价地顺接后文（返回 1）。
  if (restart_turnend) return begin(STATE.TURNEND);
  return 1;
}

// marriage_day_dog
async function marriage_day_dog(cid, y = 1, rand = default_rand) {
  await marriage_dog_kojo['marriage_day_dog_1']({
    TARGET: String(chara_name(cid)),
  });

  if (
    cid === 0 &&
    EraChara.get(cid).talent.bitch == 0 &&
    (EraChara.get(cid).abl.bestiality_addiction <= 1 ||
      EraChara.get(cid).cflag.spousal_love < 50)
  ) {
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_dog_kojo['marriage_day_dog_2']({
        TARGET: String(chara_name(cid)),
      });
      marriage_dog_kojo['marriage_day_dog_3']({ Y: String(y) });
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      await marriage_dog_kojo['marriage_day_dog_4']({ Y: String(y) });
      // EXP[56] + = y（变量语义：EXP 族，(cid)[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;
    } else {
      await marriage_dog_kojo['marriage_day_dog_5']({
        TARGET: String(chara_name(cid)),
      });
      marriage_dog_kojo['marriage_day_dog_6']({ Y: String(y) });
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      await marriage_dog_kojo['marriage_day_dog_7']({ Y: String(y) });
      // EXP[56] + = y（变量语义：EXP 族，(cid)[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;
      // CFLAG[106] + = y（变量语义：CFLAG 族，(cid)[106] +）
      EraChara.get(cid).cflag.dog_vaginal_ejaculation += y;
    }
  } else if (EraChara.get(cid).talent.bitch == 1) {
    let description = chara_name(cid);

    if (EraChara.get(cid).cflag.spousal_love > 40) {
      description += '满心欢喜地';
    }

    if (EraChara.get(cid).talent.race == 2) {
      description += '摇着尾巴';
    } else {
      description += '摇着屁股';
    }

    if (EraChara.get(cid).abl.exhibitionism >= 3) {
      description += '在公众场所';
    }

    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      description += '用肛门';
    }

    description += '和野狗';

    if (rand(3) == 0) {
      await marriage_dog_kojo['marriage_day_dog_8']({
        DESCRIPTION: String(description),
      });
    } else if (rand(2) == 0) {
      await marriage_dog_kojo['marriage_day_dog_9']({
        DESCRIPTION: String(description),
      });
    } else {
      await marriage_dog_kojo['marriage_day_dog_10']({
        DESCRIPTION: String(description),
      });
    }

    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      marriage_dog_kojo['marriage_day_dog_11']({ Y: String(y) });
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      await marriage_dog_kojo['marriage_day_dog_12']({ Y: String(y) });
      // EXP[56] + = y（变量语义：EXP 族，(cid)[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;

      era.print(
        `肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      await marriage_dog_kojo['marriage_day_dog_13']({ Y: String(y) });
      // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y;
    } else {
      marriage_dog_kojo['marriage_day_dog_14']({ Y: String(y) });
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      await marriage_dog_kojo['marriage_day_dog_15']({ Y: String(y) });
      // EXP[56] + = y（变量语义：EXP 族，(cid)[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;

      era.print(
        `私处点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[1] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      await marriage_dog_kojo['marriage_day_dog_16']({ Y: String(y) });
      // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y;

      // CFLAG[106] + = y（变量语义：CFLAG 族，(cid)[106] +）
      EraChara.get(cid).cflag.dog_vaginal_ejaculation += y;
    }
  } else if (
    EraChara.get(cid).abl.bestiality_addiction >= 1 ||
    EraChara.get(cid).cflag.spousal_love > 40
  ) {
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_dog_kojo['marriage_day_dog_17']({
        TARGET: String(chara_name(cid)),
      });
      marriage_dog_kojo['marriage_day_dog_18']({ Y: String(y) });
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      await marriage_dog_kojo['marriage_day_dog_19']({ Y: String(y) });
      // EXP[56] + = y（变量语义：EXP 族，(cid)[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;

      era.print(`肛门点数+${EraChara.get(cid).cflag.spousal_love * 8 * y + 8}`);
      // JUEL:cid[2] + = (CFLAG:cid[602] * 8 * y + 8)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
      await marriage_dog_kojo['marriage_day_dog_20']({ Y: String(y) });
      // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y;
    } else {
      await marriage_dog_kojo['marriage_day_dog_21']({
        TARGET: String(chara_name(cid)),
      });
      marriage_dog_kojo['marriage_day_dog_22']({ Y: String(y) });
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      await marriage_dog_kojo['marriage_day_dog_23']({ Y: String(y) });
      // EXP[56] + = y（变量语义：EXP 族，(cid)[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;

      era.print(`私处点数+${EraChara.get(cid).cflag.spousal_love * 8 * y + 8}`);
      // JUEL:cid[1] + = (CFLAG:cid[602] * 8 * y + 8)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
      await marriage_dog_kojo['marriage_day_dog_24']({ Y: String(y) });
      // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y;

      // CFLAG[106] + = y（变量语义：CFLAG 族，(cid)[106] +）
      EraChara.get(cid).cflag.dog_vaginal_ejaculation += y;
    }
  } else if (EraChara.get(cid).cflag.spousal_love > 20) {
    if (EraChara.get(cid).talent.rebellious == 1) {
      await marriage_dog_kojo['marriage_day_dog_25']({
        TARGET: String(chara_name(cid)),
      });

      await era.printAndWait(
        `屈服点数+${EraChara.get(cid).cflag.spousal_love * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * y + 10)（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * y + 10;
    } else if (EraChara.get(cid).talent.firm == 1) {
      await marriage_dog_kojo['marriage_day_dog_26']({
        TARGET: String(chara_name(cid)),
      });

      await era.printAndWait(
        `屈服点数+${EraChara.get(cid).cflag.spousal_love * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * y + 10)（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * y + 10;
    } else if (
      EraChara.get(cid).talent.frank == 1 ||
      EraChara.get(cid).talent.favorite_thing == 12
    ) {
      await marriage_dog_kojo['marriage_day_dog_27']({
        TARGET: String(chara_name(cid)),
      });

      era.print(
        `屈服点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      await era.printAndWait(
        `欲情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    } else {
      await marriage_dog_kojo['marriage_day_dog_28']({
        TARGET: String(chara_name(cid)),
      });

      await era.printAndWait(
        `恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
    }
  } else {
    if (EraChara.get(cid).talent.rebellious == 1) {
      await marriage_dog_kojo['marriage_day_dog_29']({
        TARGET: String(chara_name(cid)),
      });

      await era.printAndWait(
        `屈服点数+${EraChara.get(cid).cflag.spousal_love * 2 * y + 2}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 2 * y + 2)（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 2 * y + 2;
    } else if (EraChara.get(cid).talent.firm == 1) {
      await marriage_dog_kojo['marriage_day_dog_30']({
        TARGET: String(chara_name(cid)),
      });

      await era.printAndWait(
        `恭顺点数+${EraChara.get(cid).cflag.spousal_love * 2 * y + 2}`,
      );
      // JUEL:cid[4] + = (CFLAG:cid[602] * 2 * y + 2)（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 2 * y + 2;
    } else if (
      EraChara.get(cid).talent.frank == 1 ||
      EraChara.get(cid).talent.favorite_thing == 12
    ) {
      await marriage_dog_kojo['marriage_day_dog_31']({
        TARGET: String(chara_name(cid)),
      });

      await era.printAndWait(
        `欲情点数+${EraChara.get(cid).cflag.spousal_love * 2 * y + 2}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 2 * y + 2)（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 2 * y + 2;
    } else {
      await marriage_dog_kojo['marriage_day_dog_32']({
        TARGET: String(chara_name(cid)),
      });

      await era.printAndWait(
        `恐怖点数+${EraChara.get(cid).cflag.spousal_love * 2 * y + 2}`,
      );
      // JUEL:cid[10] + = (CFLAG:cid[602] * 2 * y + 2)（变量语义：JUEL 族，cid[10] +）
      EraChara.get(cid).jewel.fear +=
        EraChara.get(cid).cflag.spousal_love * 2 * y + 2;
    }
  }

  return y;
}

// marriage_day_you,cid
//
async function marriage_day_you(cid, y = 1) {
  if (EraChara.get(cid).cflag.state != 0 || EraChara.get(0).cflag.state != 0) {
    return y;
  }

  marriage_you_kojo['marriage_day_you_1']({
    TARGET: String(chara_name(cid)),
    MASTER: String(chara_name(0)),
  });

  if (EraChara.get(cid).talent.in_love == 1) {
    await marriage_you_kojo['marriage_day_you_2']({
      TARGET: String(chara_name(cid)),
    });

    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).abl.obedience * y * 10}`,
    );
    // JUEL:cid[6] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).abl.obedience * y * 10;
    // JUEL:cid[5] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust += EraChara.get(cid).abl.obedience * y * 10;
    // JUEL:cid[4] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).abl.obedience * y * 10;
    // JUEL:cid[8] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame += EraChara.get(cid).abl.obedience * y * 10;
    if (EraChara.get(cid).talent.male) {
      era.print(
        `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).abl.obedience * y * 10}`,
      );
      // JUEL:cid[0] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).abl.obedience * y * 10;
      // JUEL:cid[14] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).abl.obedience * y * 10;
      // JUEL:cid[2] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus += EraChara.get(cid).abl.obedience * y * 10;
    } else {
      era.print(
        `${clitoris_word(cid)},乳房,肛门,私处点数+${EraChara.get(cid).abl.obedience * y * 10}`,
      );
      // JUEL:cid[0] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).abl.obedience * y * 10;
      // JUEL:cid[14] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).abl.obedience * y * 10;
      // JUEL:cid[1] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).abl.obedience * y * 10;
      // JUEL:cid[2] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus += EraChara.get(cid).abl.obedience * y * 10;
    }
    era.print(`话术+${EraChara.get(cid).abl.obedience * y * 10}`);
    // JUEL:cid[7] + = (ABL:cid[10] * y * 10)（变量语义：JUEL 族，cid[7] +）
    EraChara.get(cid).jewel.learning +=
      EraChara.get(cid).abl.obedience * y * 10;
    era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 5 + 10}`);
    // JUEL:cid[9] + = (ABL:cid[10] * y * 5 + 10 )（变量语义：JUEL 族，cid[9] +）
    EraChara.get(cid).jewel.pain +=
      EraChara.get(cid).abl.obedience * y * 5 + 10;
    if (EraChara.get(cid).talent.male) {
      marriage_you_kojo['marriage_day_you_3']({ Y: String(y) });
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[22] + = y（变量语义：EXP 族，cid[22] +）
      EraChara.get(cid).exp.oral_exp += y;
    } else {
      marriage_you_kojo['marriage_day_you_4']({ Y: String(y) });
      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[22] + = y（变量语义：EXP 族，cid[22] +）
      EraChara.get(cid).exp.oral_exp += y;
    }
    marriage_you_kojo['marriage_day_you_5']({ Y: String(y) });
    // EXP:cid[5] + = y（变量语义：EXP 族，cid[5] +）
    EraChara.get(cid).exp.intercourse_exp += y;
    // EXP:cid[20] + = y（变量语义：EXP 族，cid[20] +）
    EraChara.get(cid).exp.semen_exp += y;
    marriage_you_kojo['marriage_day_you_6']({ Y: String(y) });
    // EXP:cid[73] + = y（变量语义：EXP 族，cid[73] +）
    EraChara.get(cid).exp.training_talk_exp += y;
    marriage_you_kojo['marriage_day_you_7']({ Y: String(y) });
    // EXP:cid[10] + = y（变量语义：EXP 族，cid[10] +）
    EraChara.get(cid).exp.masturbation_exp += y;
    // EXP:cid[11] + = y（变量语义：EXP 族，cid[11] +）
    EraChara.get(cid).exp.trained_masturbation_exp += y;
    era.print(`绝顶经验+${Math.trunc(y / 2)}`);
    // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
    EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    await marriage_you_kojo['marriage_day_you_8']({ Y: String(y) });
    // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
    EraChara.get(cid).exp.masochist_pleasure_exp += y;
    // EXP:cid[33] + = y（变量语义：EXP 族，cid[33] +）
    EraChara.get(cid).exp.sadist_pleasure_exp += y;
  } else if (EraChara.get(cid).talent.lewd == 1) {
    const body =
      EraChara.get(cid).talent.futanari || EraChara.get(cid).talent.male
        ? '阴茎'
        : '身体';
    await marriage_you_kojo['marriage_day_you_9']({
      TARGET: String(chara_name(cid)),
      BODY: String(body),
    });

    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).abl.obedience * y * 10}`,
    );
    // JUEL:cid[6] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission += EraChara.get(cid).abl.lust * y * 10;
    // JUEL:cid[5] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust += EraChara.get(cid).abl.lust * y * 10;
    // JUEL:cid[4] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience += EraChara.get(cid).abl.lust * y * 10;
    // JUEL:cid[8] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame += EraChara.get(cid).abl.lust * y * 10;
    if (EraChara.get(cid).talent.male) {
      era.print(
        `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).abl.obedience * y * 10}`,
      );
      // JUEL:cid[0] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris += EraChara.get(cid).abl.lust * y * 10;
      // JUEL:cid[14] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast += EraChara.get(cid).abl.lust * y * 10;
      // JUEL:cid[2] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus += EraChara.get(cid).abl.lust * y * 10;
    } else {
      era.print(
        `${clitoris_word(cid)},乳房,肛门,私处点数+${EraChara.get(cid).abl.obedience * y * 10}`,
      );
      // JUEL:cid[0] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris += EraChara.get(cid).abl.lust * y * 10;
      // JUEL:cid[14] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast += EraChara.get(cid).abl.lust * y * 10;
      // JUEL:cid[1] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina += EraChara.get(cid).abl.lust * y * 10;
      // JUEL:cid[2] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus += EraChara.get(cid).abl.lust * y * 10;
    }
    era.print(`话术+${EraChara.get(cid).abl.lust * y * 10}`);
    // JUEL:cid[7] + = (ABL:cid[11] * y * 10)（变量语义：JUEL 族，cid[7] +）
    EraChara.get(cid).jewel.learning += EraChara.get(cid).abl.lust * y * 10;
    era.print(`苦痛点数+${EraChara.get(cid).abl.lust * y * 5 + 10}`);
    // JUEL:cid[9] + = (ABL:cid[11] * y * 5 + 10)（变量语义：JUEL 族，cid[9] +）
    EraChara.get(cid).jewel.pain += EraChara.get(cid).abl.lust * y * 5 + 10;
    if (EraChara.get(cid).talent.male) {
      era.print(`肛门,口交经验+${Math.trunc(y / 2)}`);
      // EXP:cid[1] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += Math.trunc(y / 2);
      // EXP:cid[22] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[22] +）
      EraChara.get(cid).exp.oral_exp += Math.trunc(y / 2);
    } else {
      era.print(`私处,肛门,口交经验+${Math.trunc(y / 2)}`);
      // EXP:cid[0] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += Math.trunc(y / 2);
      // EXP:cid[1] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += Math.trunc(y / 2);
      // EXP:cid[22] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[22] +）
      EraChara.get(cid).exp.oral_exp += Math.trunc(y / 2);
    }
    era.print(`性交经验,精液经验+${Math.trunc(y / 2)}`);
    // EXP:cid[5] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[5] +）
    EraChara.get(cid).exp.intercourse_exp += Math.trunc(y / 2);
    // EXP:cid[20] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[20] +）
    EraChara.get(cid).exp.semen_exp += Math.trunc(y / 2);
    era.print(`兽奸经验,异常经验,卖淫经验+${Math.trunc(y / 2)}`);
    // EXP:cid[50] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[50] +）
    EraChara.get(cid).exp.abnormal_exp += Math.trunc(y / 2);
    // EXP:cid[56] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[56] +）
    EraChara.get(cid).exp.bestiality_exp += Math.trunc(y / 2);
    // EXP:cid[74] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[74] +）
    EraChara.get(cid).exp.prostitution_exp += Math.trunc(y / 2);
    era.print(`调教会话经验+${Math.trunc(y / 2)}`);
    // EXP:cid[73] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[73] +）
    EraChara.get(cid).exp.training_talk_exp += Math.trunc(y / 2);
    era.print(`自慰经验,调教自慰经验+${Math.trunc(y / 2)}`);
    // EXP:cid[10] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[10] +）
    EraChara.get(cid).exp.masturbation_exp += Math.trunc(y / 2);
    // EXP:cid[11] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[11] +）
    EraChara.get(cid).exp.trained_masturbation_exp += Math.trunc(y / 2);
    era.print(`绝顶经验+${Math.trunc(y / 2)}`);
    // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
    EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    era.print(`施虐经验,被虐经验+${Math.trunc(y / 2)}`);
    // EXP:cid[30] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[30] +）
    EraChara.get(cid).exp.masochist_pleasure_exp += Math.trunc(y / 2);
    // EXP:cid[33] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[33] +）
    EraChara.get(cid).exp.sadist_pleasure_exp += Math.trunc(y / 2);
  } else if (EraChara.get(cid).abl.obedience >= 3) {
    await marriage_you_kojo['marriage_day_you_10']({
      TARGET: String(chara_name(cid)),
    });

    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).abl.lust * y * 8 + EraChara.get(cid).abl.obedience * y * 8 + 8}`,
    );
    // JUEL:cid[6] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).abl.lust * y * 8 +
      EraChara.get(cid).abl.obedience * y * 8 +
      8;
    // JUEL:cid[5] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).abl.lust * y * 8 +
      EraChara.get(cid).abl.obedience * y * 8 +
      8;
    // JUEL:cid[4] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).abl.lust * y * 8 +
      EraChara.get(cid).abl.obedience * y * 8 +
      8;
    // JUEL:cid[8] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).abl.lust * y * 8 +
      EraChara.get(cid).abl.obedience * y * 8 +
      8;
    if (EraChara.get(cid).talent.male) {
      era.print(
        `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).abl.lust * y * 8 + EraChara.get(cid).abl.obedience * y * 8 + 8}`,
      );
      // JUEL:cid[0] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).abl.lust * y * 8 +
        EraChara.get(cid).abl.obedience * y * 8 +
        8;
      // JUEL:cid[14] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).abl.lust * y * 8 +
        EraChara.get(cid).abl.obedience * y * 8 +
        8;
      // JUEL:cid[2] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).abl.lust * y * 8 +
        EraChara.get(cid).abl.obedience * y * 8 +
        8;
    } else {
      era.print(
        `${clitoris_word(cid)},乳房,肛门,私处点数+${EraChara.get(cid).abl.lust * y * 8 + EraChara.get(cid).abl.obedience * y * 8 + 8}`,
      );
      // JUEL:cid[0] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).abl.lust * y * 8 +
        EraChara.get(cid).abl.obedience * y * 8 +
        8;
      // JUEL:cid[14] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).abl.lust * y * 8 +
        EraChara.get(cid).abl.obedience * y * 8 +
        8;
      // JUEL:cid[1] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).abl.lust * y * 8 +
        EraChara.get(cid).abl.obedience * y * 8 +
        8;
      // JUEL:cid[2] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).abl.lust * y * 8 +
        EraChara.get(cid).abl.obedience * y * 8 +
        8;
    }
    await era.printAndWait(
      `话术+${EraChara.get(cid).abl.lust * y * 8 + EraChara.get(cid).abl.obedience * y * 8 + 8}`,
    );
    // JUEL:cid[7] + = (ABL:cid[11] * y * 8 + ABL:cid[10] * y * 8 + 8)（变量语义：JUEL 族，cid[7] +）
    EraChara.get(cid).jewel.learning +=
      EraChara.get(cid).abl.lust * y * 8 +
      EraChara.get(cid).abl.obedience * y * 8 +
      8;
  } else if (EraChara.get(cid).mark.resistance_mark >= 1) {
    await marriage_you_kojo['marriage_day_you_11']({
      TARGET: String(chara_name(cid)),
    });

    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).abl.lust * y * 5 + EraChara.get(cid).abl.obedience * y * 5 + 5}`,
    );
    // JUEL:cid[6] + = (ABL:cid[11] * y * 5 + ABL:cid[10] * y * 5 + 5)（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).abl.lust * y * 5 +
      EraChara.get(cid).abl.obedience * y * 5 +
      5;
    // JUEL:cid[5] + = (ABL:cid[11] * y * 5 + ABL:cid[10] * y * 5 + 5)（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).abl.lust * y * 5 +
      EraChara.get(cid).abl.obedience * y * 5 +
      5;
    // JUEL:cid[4] + = (ABL:cid[11] * y * 5 + ABL:cid[10] * y * 5 + 5)（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).abl.lust * y * 5 +
      EraChara.get(cid).abl.obedience * y * 5 +
      5;
    // JUEL:cid[8] + = (ABL:cid[11] * y * 5 + ABL:cid[10] * y * 5 + 5)（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).abl.lust * y * 5 +
      EraChara.get(cid).abl.obedience * y * 5 +
      5;
  } else {
    await marriage_you_kojo['marriage_day_you_12']({
      TARGET: String(chara_name(cid)),
    });

    await era.printAndWait(
      `屈服,恐惧,痛苦点数+${EraChara.get(cid).abl.lust * y * 2 + EraChara.get(cid).abl.obedience * y * 2 + 2}`,
    );
    // JUEL:cid[6] + = (ABL:cid[11] * y * 2 + ABL:cid[10] * y * 2 + 2)（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).abl.lust * y * 2 +
      EraChara.get(cid).abl.obedience * y * 2 +
      2;
    // JUEL:cid[9] + = (ABL:cid[11] * y * 2 + ABL:cid[10] * y * 2 + 2)（变量语义：JUEL 族，cid[9] +）
    EraChara.get(cid).jewel.pain +=
      EraChara.get(cid).abl.lust * y * 2 +
      EraChara.get(cid).abl.obedience * y * 2 +
      2;
    // JUEL:cid[10] + = (ABL:cid[11] * y * 2 + ABL:cid[10] * y * 2 + 2)（变量语义：JUEL 族，cid[10] +）
    EraChara.get(cid).jewel.fear +=
      EraChara.get(cid).abl.lust * y * 2 +
      EraChara.get(cid).abl.obedience * y * 2 +
      2;
  }

  await era.waitAnyKey();
  return y;
}

// marriage_day_lovers,cid[0],cid[1]
//
async function marriage_day_lovers(lover_type, cid, rand = default_rand) {
  const lover_name = lover_display_name(lover_type);
  marriage_common_kojo['marriage_day_lovers_1']({
    TARGET: String(chara_name(cid)),
    LOVER_NAME: String(lover_name),
  });
  await dungeon_town_lover(cid, rand);
  await era.waitAnyKey();
  return 0;
}

// marriage_day_slave
async function marriage_day_slave(cid, spouse) {
  era.print(
    `${chara_name(cid)}和${spouse < 0 ? '奴隶' : chara_name(spouse)}一起生活着。`,
  );
  await era.waitAnyKey();
  return 0;
}

// orc_marriage_day
async function orc_marriage_day(cid, y = 1, rand = default_rand) {
  await marriage_orc_kojo['orc_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });

  let jump_to_day40 = false;
  if (cid == 0 && EraChara.get(cid).cflag.spousal_love < 40) {
    if (rand(2) == 0) {
      if (
        EraChara.get(cid).talent.vagina_seal == 1 ||
        (EraChara.get(cid).cflag.special_costume_type == 79 &&
          EraChara.get(cid).cflag.clothing_state & 64 &&
          era_flag.clothing_system) ||
        EraChara.get(cid).talent.male == 1
      ) {
        await marriage_orc_kojo['orc_marriage_day_2']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        marriage_orc_kojo['orc_marriage_day_3']({ Y: String(y) });
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
        // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
        EraChara.get(cid).exp.oral_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
      } else {
        await marriage_orc_kojo['orc_marriage_day_4']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        marriage_orc_kojo['orc_marriage_day_5']({ Y: String(y) });
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
        // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
        EraChara.get(cid).exp.anal_exp += y;
        // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
        EraChara.get(cid).exp.oral_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
        EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
      }
      await era.waitAnyKey();
      return y;
    } else if (EraChara.get(cid).cflag.spousal_love > 40) {
      // RAW: GOTO ORC_MARRIAGE_DAY40
      jump_to_day40 = true;
    } else {
      await marriage_orc_kojo['orc_marriage_day_6']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_orc_kojo['orc_marriage_day_7']({ Y: String(y) });
      // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
      EraChara.get(cid).exp.oral_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      await era.waitAnyKey();
      return y;
    }
  }
  if (jump_to_day40 || EraChara.get(cid).cflag.spousal_love > 40) {
    // RAW: $ORC_MARRIAGE_DAY40

    y = 10 + EraChara.get(cid).abl.lust + EraChara.get(cid).abl.service_skill;
    if (rand(2) == 0) {
      let description = chara_name(cid);

      if (EraChara.get(cid).abl.exhibitionism >= 3) {
        description += `在众多${marriage_name(cid)}包围之下，`;
      }

      if (EraChara.get(cid).cflag.spousal_love > 60) {
        description += '已经非常坦然了。';
      }
      if (
        EraChara.get(cid).talent.vagina_seal == 1 ||
        EraChara.get(cid).talent.male == 1
      ) {
        description += '用手指撑开肛门，';
      } else {
        description += '张开大腿，';
      }
      await marriage_orc_kojo['orc_marriage_day_8']({
        DESCRIPTION: String(description),
        MARRIAGE: String(marriage_name(cid)),
      });
      if (rand(2) == 0) {
        await marriage_orc_kojo['orc_marriage_day_9']({});
      } else {
        await marriage_orc_kojo['orc_marriage_day_10']({});
      }
      if (EraChara.get(cid).talent.male) {
        await marriage_orc_kojo['orc_marriage_day_11']({});
      } else {
        await marriage_orc_kojo['orc_marriage_day_12']({});
      }
      await marriage_orc_kojo['orc_marriage_day_13']({
        MARRIAGE: String(marriage_name(cid)),
      });
      if (
        EraChara.get(cid).talent.vagina_seal == 1 ||
        EraChara.get(cid).talent.male == 1
      ) {
        era.print(`肛门,性交,口交,精液经验+${y + 5}`);
        // EXP[0] + = y + 5（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y + 5;
        // EXP[5] + = y + 5（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y + 5;
        // EXP[22] + = y + 5（变量语义：EXP 族，(cid)[22] +）
        EraChara.get(cid).exp.oral_exp += y + 5;
        // EXP[20] + = y + 5（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y + 5;
        era.print(
          `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).cflag.spousal_love * y + 5}`,
        );
        // JUEL:cid[0] + = (CFLAG:cid[602] * y + 5)（变量语义：JUEL 族，cid[0] +）
        EraChara.get(cid).jewel.clitoris +=
          EraChara.get(cid).cflag.spousal_love * y + 5;
        // JUEL:cid[14] + = (CFLAG:cid[602] * y + 5)（变量语义：JUEL 族，cid[14] +）
        EraChara.get(cid).jewel.breast +=
          EraChara.get(cid).cflag.spousal_love * y + 5;
        // JUEL:cid[2] + = (CFLAG:cid[602] * y + 5)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * y + 5;
      } else {
        marriage_orc_kojo['orc_marriage_day_14']({ Y: String(y) });
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
        // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
        EraChara.get(cid).exp.anal_exp += y;
        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y;
        // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
        EraChara.get(cid).exp.oral_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
        EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
        era.print(
          `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * y}`,
        );
        // JUEL:cid[0] + = (CFLAG:cid[602] * y)（变量语义：JUEL 族，cid[0] +）
        EraChara.get(cid).jewel.clitoris +=
          EraChara.get(cid).cflag.spousal_love * y;
        // JUEL:cid[14] + = (CFLAG:cid[602] * y)（变量语义：JUEL 族，cid[14] +）
        EraChara.get(cid).jewel.breast +=
          EraChara.get(cid).cflag.spousal_love * y;
        // JUEL:cid[2] + = (CFLAG:cid[602] * y)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * y;
        // JUEL:cid[1] + = (CFLAG:cid[602] * y)（变量语义：JUEL 族，cid[1] +）
        EraChara.get(cid).jewel.vagina +=
          EraChara.get(cid).cflag.spousal_love * y;
      }
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 15 * y + 5}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 25 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 25 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 25 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 25 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 25 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 25 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 25 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 25 * y + 5;
      era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 50 + 10}`);
      // JUEL:cid[9] + = (ABL:cid[10] * y * 50 + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).abl.obedience * y * 50 + 10;
      era.print(`绝顶,异常,被虐经验+${Math.trunc((y * 3) / 2)}`);
      // EXP:cid[2] + = Math.trunc(y * 3 / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc((y * 3) / 2);
      // EXP:cid[50] + = Math.trunc(y * 3 / 2)（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += Math.trunc((y * 3) / 2);
      // EXP:cid[30] + = Math.trunc(y * 3 / 2)（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += Math.trunc((y * 3) / 2);
    } else {
      await marriage_orc_kojo['orc_marriage_day_15']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_orc_kojo['orc_marriage_day_16']({ Y: String(y) });
      // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
      EraChara.get(cid).exp.oral_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;

      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(
        `${clitoris_word(cid)},乳房点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(`饮精绝顶, 异常,被虐经验+${Math.trunc(y / 2)}`);
      // EXP:cid[8] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[8] +）
      EraChara.get(cid).exp.semen_drink_orgasm_exp += Math.trunc(y / 2);
      // EXP:cid[50] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += Math.trunc(y / 2);
      // EXP:cid[30] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += Math.trunc(y / 2);
    }
  } else if (EraChara.get(cid).abl.intercourse_addiction >= 1) {
    y =
      EraChara.get(cid).abl.lust + EraChara.get(cid).abl.intercourse_addiction;
    await marriage_orc_kojo['orc_marriage_day_17']({
      MARRIAGE: String(marriage_name(cid)),
      TARGET: String(chara_name(cid)),
    });
    const roll_1 = rand(3);
    marriage_orc_kojo[`orc_marriage_day_pick1_${roll_1 + 1}`]({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });
    const roll_2 = rand(2);
    marriage_orc_kojo[`orc_marriage_day_pick2_${roll_2 + 1}`]({
      MARRIAGE: String(marriage_name(cid)),
      TARGET: String(chara_name(cid)),
    });
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_orc_kojo['orc_marriage_day_18']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_orc_kojo['orc_marriage_day_19']({ Y: String(y) });
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      era.print(
        `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).cflag.spousal_love * y + 10}`,
      );
      // JUEL:cid[2] + = (CFLAG:cid[602] * y + 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * y + 10;
    } else {
      await marriage_orc_kojo['orc_marriage_day_20']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_orc_kojo['orc_marriage_day_21']({ Y: String(y) });
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
      EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
      era.print(
        `${clitoris_word(cid)},乳房,私处点数+${EraChara.get(cid).cflag.spousal_love * y + 10}`,
      );
      // JUEL:cid[1] + = (CFLAG:cid[602] * y + 10)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * y + 10;
    }
    // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
    EraChara.get(cid).exp.oral_exp += y;
    // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
    EraChara.get(cid).exp.intercourse_exp += y;
    // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
    EraChara.get(cid).exp.semen_exp += y;
    // JUEL:cid[0] + = (CFLAG:cid[602] * y + 10)（变量语义：JUEL 族，cid[0] +）
    EraChara.get(cid).jewel.clitoris +=
      EraChara.get(cid).cflag.spousal_love * y + 10;
    // JUEL:cid[14] + = (CFLAG:cid[602] * y + 10)（变量语义：JUEL 族，cid[14] +）
    EraChara.get(cid).jewel.breast +=
      EraChara.get(cid).cflag.spousal_love * y + 10;

    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`,
    );
    // JUEL:cid[6] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
    // JUEL:cid[5] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
    // JUEL:cid[4] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
    // JUEL:cid[8] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
    era.print(`绝顶经验+${Math.trunc(y / 2)}`);
    // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
    EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    await marriage_orc_kojo['orc_marriage_day_22']({ Y: String(y) });
    // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
    EraChara.get(cid).exp.abnormal_exp += y;
    // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
    EraChara.get(cid).exp.masochist_pleasure_exp += y;
  } else {
    if (rand(2)) {
      await marriage_orc_kojo['orc_marriage_day_23']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_orc_kojo['orc_marriage_day_24']({ Y: String(y) });
      // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
      EraChara.get(cid).exp.oral_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
    } else {
      await marriage_orc_kojo['orc_marriage_day_25']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      if (EraChara.get(cid).talent.male) {
        marriage_orc_kojo['orc_marriage_day_26']({ Y: String(y) });
        // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
        EraChara.get(cid).exp.anal_exp += y;
      } else {
        marriage_orc_kojo['orc_marriage_day_27']({ Y: String(y) });
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
      }
      // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
      EraChara.get(cid).exp.intercourse_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
    }

    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  }
  await era.waitAnyKey();
  return y;
}

// slime_marriage_day,cid
//
async function slime_marriage_day(cid, y = 1) {
  await marriage_slime_kojo['slime_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
    SHE: String(she(cid)),
  });
  if (EraChara.get(cid).abl.lust >= 3) {
    await marriage_slime_kojo['slime_marriage_day_2']({
      TARGET: String(chara_name(cid)),
    });
  }
  era.print(
    `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
  );
  // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
  EraChara.get(cid).jewel.submission +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
  EraChara.get(cid).jewel.lust +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
  EraChara.get(cid).jewel.obedience +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
  EraChara.get(cid).jewel.shame +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  era.print(
    `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
  );
  // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[0] +）
  EraChara.get(cid).jewel.clitoris +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[14] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[14] +）
  EraChara.get(cid).jewel.breast +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
  EraChara.get(cid).jewel.anus +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

  era.print(`绝顶经验+${Math.trunc(y / 2)}`);
  // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
  EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
  if (EraChara.get(cid).abl.lust >= 3) {
    marriage_slime_kojo['slime_marriage_day_3']({ Y: String(y) });
  }
  if (EraChara.get(cid).abl.lust >= 3) {
    // EXP:cid[10] + = y（变量语义：EXP 族，cid[10] +）
    EraChara.get(cid).exp.masturbation_exp += y;
  }
  await marriage_slime_kojo['slime_marriage_day_4']({ Y: String(y) });
  // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
  EraChara.get(cid).exp.abnormal_exp += y;
  // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
  EraChara.get(cid).exp.masochist_pleasure_exp += y;

  return y;
}

// insect_marriage_day,cid
//
async function insect_marriage_day(cid, y = 1, rand = default_rand) {
  await marriage_insect_kojo['insect_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });

  if (
    EraChara.get(cid).talent.virgin == 0 &&
    EraChara.get(cid).talent.male == 0
  ) {
    if (
      rand(10) == 0 &&
      EraChara.get(cid).abl.lust >= 5 &&
      EraChara.get(cid).talent.pregnant == 0 &&
      EraChara.get(cid).talent.lactation_body == 0
    ) {
      marriage_insect_kojo['insect_marriage_day_2']({
        MARRIAGE: String(marriage_name(cid)),
        TARGET: String(chara_name(cid)),
      });
      await marriage_insect_kojo['insect_marriage_day_3']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[10] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[10] +）
      EraChara.get(cid).jewel.fear +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(
        `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await marriage_insect_kojo['insect_marriage_day_4']({ Y: String(y) });
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
      marriage_insect_kojo['insect_marriage_day_5']({
        TARGET: String(chara_name(cid)),
        TALENT_NAME: String(talent_name(130)),
        TALENT_NAME_2: String(talent_name(190)),
      });
      await marriage_insect_kojo['insect_marriage_day_6']({
        TARGET: String(chara_name(cid)),
        TALENT_NAME: String(talent_name(191)),
      });
      // TALENT:cid[130]  = 1（变量语义：TALENT 族，cid[130]）
      EraChara.get(cid).talent.lactation_body = 1;
      // TALENT:cid[190]  = 1（变量语义：TALENT 族，cid[190]）
      EraChara.get(cid).talent.vagina_spawn = 1;
      // TALENT:cid[191]  = 1（变量语义：TALENT 族，cid[191]）
      EraChara.get(cid).talent.rectal_spawn = 1;
    } else if (
      rand(5) == 0 &&
      EraChara.get(cid).abl.lust >= 5 &&
      EraChara.get(cid).talent.pregnant == 0 &&
      EraChara.get(cid).talent.lactation_body == 1 &&
      EraChara.get(cid).talent.maternal == 0
    ) {
      marriage_insect_kojo['insect_marriage_day_7']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      await marriage_insect_kojo['insect_marriage_day_8']({
        MARRIAGE: String(marriage_name(cid)),
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[10] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[10] +）
      EraChara.get(cid).jewel.fear +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(
        `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await marriage_insect_kojo['insect_marriage_day_9']({ Y: String(y) });
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
      marriage_insect_kojo['insect_marriage_day_10']({
        TARGET: String(chara_name(cid)),
        TALENT_NAME: String(talent_name(155)),
      });
      // TALENT:cid[155]  = 1（变量语义：TALENT 族，cid[155]）
      EraChara.get(cid).talent.maternal = 1;
    } else if (
      rand(5) <= 1 &&
      EraChara.get(cid).abl.lust >= 5 &&
      EraChara.get(cid).talent.pregnant == 0 &&
      EraChara.get(cid).talent.maternal == 1 &&
      EraChara.get(cid).talent.lactation_body == 1 &&
      EraChara.get(cid).abl.lust <= 9
    ) {
      marriage_insect_kojo['insect_marriage_day_11']({
        MARRIAGE: String(marriage_name(cid)),
        TARGET: String(chara_name(cid)),
      });
      await marriage_insect_kojo['insect_marriage_day_12']({
        TARGET: String(chara_name(cid)),
      });
      // CFLAG:cid[2] + = 300（变量语义：CFLAG 族，cid[2] +）
      EraChara.get(cid).cflag.affection += 300;

      if (
        EraChara.get(cid).abl.lust >= 5 &&
        obedience_points(cid) >=
          power(2, EraChara.get(cid).abl.lust - 4) * 10000
      ) {
        // JUEL:cid[5] - = (power(2,(ABL:cid[11] - 4)) * 10000)（变量语义：JUEL 族，cid[5] -）
        EraChara.get(cid).jewel.lust += -(
          power(2, EraChara.get(cid).abl.lust - 4) * 10000
        );
        // ABL:cid[11] + = 1（变量语义：ABL 族，cid[11] +）
        EraChara.get(cid).abl.lust += 1;
        await marriage_insect_kojo['insect_marriage_day_13']({
          TARGET: String(chara_name(cid)),
        });
        await era.printAndWait(
          `欲情点数减少${power(2, EraChara.get(cid).abl.lust - 4) * 10000}`,
        );
      }
      y += EraChara.get(cid).abl.lust;
      era.print(`侍奉快乐经验,卖淫经验+${y * 10}`);
      // EXP:cid[21] + = y * 10（变量语义：EXP 族，cid[21] +）
      EraChara.get(cid).exp.service_pleasure_exp += y * 10;
      // EXP:cid[74] + = y * 10（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 10;
      era.print(
        `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[10] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[10] +）
      EraChara.get(cid).jewel.fear +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(
        `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await marriage_insect_kojo['insect_marriage_day_14']({ Y: String(y) });
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
      if (
        EraChara.get(cid).abl.lust >= 8 &&
        EraChara.get(cid).talent.prostitute == 0
      ) {
        await marriage_insect_kojo['insect_marriage_day_15']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(180)),
        });
      }
      if (
        EraChara.get(cid).abl.lust >= 8 &&
        EraChara.get(cid).talent.prostitute == 0
      ) {
        // TALENT:cid[180]  = 1（变量语义：TALENT 族，cid[180]）
        EraChara.get(cid).talent.prostitute = 1;
      }

      if (
        EraChara.get(cid).abl.lust >= 9 &&
        EraChara.get(cid).talent.courtesan == 0
      ) {
        if (
          EraChara.get(cid).talent.vagina_spawn == 1 ||
          EraChara.get(cid).talent.rectal_spawn == 1 ||
          EraChara.get(cid).talent.worm == 1 ||
          EraChara.get(cid).talent.worm == 1
        ) {
          await marriage_insect_kojo['insect_marriage_day_16']({
            TARGET: String(chara_name(cid)),
          });
          if (EraChara.get(cid).talent.vagina_spawn == 1) {
            await marriage_insect_kojo['insect_marriage_day_17']({
              TARGET: String(chara_name(cid)),
              TALENT_NAME: String(talent_name(190)),
            });
          }
          if (EraChara.get(cid).talent.rectal_spawn == 1) {
            await marriage_insect_kojo['insect_marriage_day_18']({
              TARGET: String(chara_name(cid)),
              TALENT_NAME: String(talent_name(191)),
            });
          }
          if (EraChara.get(cid).talent.worm == 1) {
            await marriage_insect_kojo['insect_marriage_day_19']({
              TARGET: String(chara_name(cid)),
              TALENT_NAME: String(talent_name(192)),
            });
          }
          if (EraChara.get(cid).talent.anal_worm == 1) {
            await marriage_insect_kojo['insect_marriage_day_20']({
              TARGET: String(chara_name(cid)),
              TALENT_NAME: String(talent_name(193)),
            });
          }
          if (EraChara.get(cid).talent.vagina_spawn == 1) {
            // TALENT:cid[190]  = 0（变量语义：TALENT 族，cid[190]）
            EraChara.get(cid).talent.vagina_spawn = 0;
          }
          if (EraChara.get(cid).talent.rectal_spawn == 1) {
            // TALENT:cid[191]  = 0（变量语义：TALENT 族，cid[191]）
            EraChara.get(cid).talent.rectal_spawn = 0;
          }
          if (EraChara.get(cid).talent.worm == 1) {
            // TALENT:cid[192]  = 0（变量语义：TALENT 族，cid[192]）
            EraChara.get(cid).talent.worm = 0;
          }
          if (EraChara.get(cid).talent.anal_worm == 1) {
            // TALENT:cid[193]  = 0（变量语义：TALENT 族，cid[193]）
            EraChara.get(cid).talent.anal_worm = 0;
          }
        }

        await marriage_insect_kojo['insect_marriage_day_21']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(181)),
        });
        // TALENT:cid[181]  = 1（变量语义：TALENT 族，cid[181]）
        EraChara.get(cid).talent.courtesan = 1;
      }

      if (
        EraChara.get(cid).abl.lust == 10 &&
        EraChara.get(cid).talent.silver_tongue == 0
      ) {
        await marriage_insect_kojo['insect_marriage_day_22']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(182)),
        });
      }
      if (
        EraChara.get(cid).abl.lust == 10 &&
        EraChara.get(cid).talent.silver_tongue == 0
      ) {
        // TALENT:cid[182]  = 1（变量语义：TALENT 族，cid[182]）
        EraChara.get(cid).talent.silver_tongue = 1;
      }
    } else if (
      rand(5) <= 2 &&
      EraChara.get(cid).abl.lust == 10 &&
      EraChara.get(cid).talent.pregnant == 0 &&
      EraChara.get(cid).talent.maternal == 1 &&
      EraChara.get(cid).talent.lactation_body == 1 &&
      EraChara.get(cid).talent.prostitute == 1 &&
      EraChara.get(cid).talent.courtesan == 1 &&
      EraChara.get(cid).talent.silver_tongue == 1 &&
      (EraChara.get(cid).talent.songstress == 0 ||
        EraChara.get(cid).talent.dancer == 0 ||
        EraChara.get(cid).talent.charisma == 0 ||
        EraChara.get(cid).talent.popular == 0)
    ) {
      marriage_insect_kojo['insect_marriage_day_23']({
        TARGET: String(chara_name(cid)),
      });
      y +=
        EraChara.get(cid).abl.prostitution_addiction +
        EraChara.get(cid).abl.lust;

      marriage_insect_kojo['insect_marriage_day_24']({});
      await marriage_insect_kojo['insect_marriage_day_25']({});

      if (
        EraChara.get(cid).talent.charisma == 0 &&
        EraChara.get(cid).abl.prostitution_addiction >= 6
      ) {
        await marriage_insect_kojo['insect_marriage_day_26']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(113)),
        });
      }
      if (
        EraChara.get(cid).talent.charisma == 0 &&
        EraChara.get(cid).abl.prostitution_addiction >= 6
      ) {
        // TALENT:cid[113]  = 0（变量语义：TALENT 族，cid[113]）
        EraChara.get(cid).talent.charisma = 0;
      }
      if (
        EraChara.get(cid).talent.popular == 0 &&
        EraChara.get(cid).abl.prostitution_addiction >= 8
      ) {
        await marriage_insect_kojo['insect_marriage_day_27']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(126)),
        });
      }
      if (
        EraChara.get(cid).talent.popular == 0 &&
        EraChara.get(cid).abl.prostitution_addiction >= 8
      ) {
        // TALENT:cid[126]  = 1（变量语义：TALENT 族，cid[126]）
        EraChara.get(cid).talent.popular = 1;
      }
      if (
        EraChara.get(cid).talent.songstress == 0 &&
        EraChara.get(cid).abl.prostitution_addiction == 10
      ) {
        await marriage_insect_kojo['insect_marriage_day_28']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(185)),
        });
      }
      if (EraChara.get(cid).talent.songstress == 0) {
        // TALENT:cid[185]  = 1（变量语义：TALENT 族，cid[185]）
        EraChara.get(cid).talent.songstress = 1;
      }

      if (
        EraChara.get(cid).talent.dancer == 0 &&
        EraChara.get(cid).abl.prostitution_addiction == 10
      ) {
        marriage_insect_kojo['insect_marriage_day_29']({
          TARGET: String(chara_name(cid)),
        });
      }
      if (
        EraChara.get(cid).talent.dancer == 0 &&
        EraChara.get(cid).abl.prostitution_addiction == 10
      ) {
        await marriage_insect_kojo['insect_marriage_day_30']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(186)),
        });
      }
      if (
        EraChara.get(cid).talent.dancer == 0 &&
        EraChara.get(cid).abl.prostitution_addiction == 10
      ) {
        // TALENT:cid[186]  = 1（变量语义：TALENT 族，cid[186]）
        EraChara.get(cid).talent.dancer = 1;
      }

      await era.printAndWait(`卖淫经验+ ${y * 10}`);
      // EXP:cid[74] + = y * 10（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 10;
      era.print(
        `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[10] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[10] +）
      EraChara.get(cid).jewel.fear +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(
        `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;

      if (
        EraChara.get(cid).abl.prostitution_addiction <= 9 &&
        desire_points(cid) >=
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 1500 &&
        obedience_points(cid) >=
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 2000 &&
        submission_points(cid) >=
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 1000 &&
        EraChara.get(cid).exp.prostitution_exp >=
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 20
      ) {
        // JUEL:cid[4] - = (power(2,(ABL:cid[37])) * 1500)（变量语义：JUEL 族，cid[4] -）
        EraChara.get(cid).jewel.obedience += -(
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 1500
        );
        // JUEL:cid[5] - = (power(2,(ABL:cid[37])) * 2000)（变量语义：JUEL 族，cid[5] -）
        EraChara.get(cid).jewel.lust += -(
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 2000
        );
        // JUEL:cid[6] - = (power(2,(ABL:cid[37])) * 1000)（变量语义：JUEL 族，cid[6] -）
        EraChara.get(cid).jewel.submission += -(
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 1000
        );
        // EXP:cid[74] - = (power(2,(ABL:cid[37])) * 20)（变量语义：EXP 族，cid[74] -）
        EraChara.get(cid).exp.prostitution_exp += -(
          power(2, EraChara.get(cid).abl.prostitution_addiction) * 20
        );
        // ABL:cid[37] + = 1（变量语义：ABL 族，cid[37] +）
        EraChara.get(cid).abl.prostitution_addiction += 1;
        await marriage_insect_kojo['insect_marriage_day_31']({
          TARGET: String(chara_name(cid)),
        });
        era.print(
          `恭顺点数减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 1500}`,
        );
        era.print(
          `情欲点数减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 2000}`,
        );
        era.print(
          `情欲点数减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 1000}`,
        );
        await era.printAndWait(
          `卖淫经验减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 20}`,
        );
      }
      await marriage_insect_kojo['insect_marriage_day_32']({ Y: String(y) });
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
    } else if (
      EraChara.get(cid).cflag.spousal_love >= 10 &&
      EraChara.get(cid).abl.lust == 10 &&
      EraChara.get(cid).abl.prostitution_addiction == 10 &&
      EraChara.get(cid).talent.pregnant == 0 &&
      EraChara.get(cid).talent.maternal == 1 &&
      EraChara.get(cid).talent.lactation_body == 1 &&
      EraChara.get(cid).talent.prostitute == 1 &&
      EraChara.get(cid).talent.silver_tongue == 1 &&
      EraChara.get(cid).talent.songstress == 1 &&
      EraChara.get(cid).talent.dancer == 1 &&
      EraChara.get(cid).talent.courtesan == 1 &&
      EraChara.get(cid).talent.charisma == 1 &&
      EraChara.get(cid).talent.popular == 1 &&
      EraChara.get(cid).talent.breeding_bed == 0
    ) {
      y += 20;
      await marriage_insect_kojo['insect_marriage_day_33']({
        TARGET: String(chara_name(cid)),
      });
      if (EraChara.get(cid).talent.warrior == 1) {
        // TALENT:cid[200]  = 0（变量语义：TALENT 族，cid[200]）
        EraChara.get(cid).talent.warrior = 0;
      }
      if (EraChara.get(cid).talent.mage == 1) {
        // TALENT:cid[201]  = 0（变量语义：TALENT 族，cid[201]）
        EraChara.get(cid).talent.mage = 0;
      }
      if (EraChara.get(cid).talent.priest == 1) {
        // TALENT:cid[202]  = 0（变量语义：TALENT 族，cid[202]）
        EraChara.get(cid).talent.priest = 0;
      }
      if (EraChara.get(cid).talent.thief == 1) {
        // TALENT:cid[203]  = 0（变量语义：TALENT 族，cid[203]）
        EraChara.get(cid).talent.thief = 0;
      }
      if (EraChara.get(cid).talent.cum_dump == 1) {
        // TALENT:cid[204]  = 0（变量语义：TALENT 族，cid[204]）
        EraChara.get(cid).talent.cum_dump = 0;
      }
      if (EraChara.get(cid).talent.knight == 1) {
        // TALENT:cid[205]  = 0（变量语义：TALENT 族，cid[205]）
        EraChara.get(cid).talent.knight = 0;
      }
      if (EraChara.get(cid).talent.shrine_maiden == 1) {
        // TALENT:cid[206]  = 0（变量语义：TALENT 族，cid[206]）
        EraChara.get(cid).talent.shrine_maiden = 0;
      }
      if (EraChara.get(cid).talent.ninja == 1) {
        // TALENT:cid[207]  = 0（变量语义：TALENT 族，cid[207]）
        EraChara.get(cid).talent.ninja = 0;
      }
      if (EraChara.get(cid).talent.archer == 1) {
        // TALENT:cid[208]  = 0（变量语义：TALENT 族，cid[208]）
        EraChara.get(cid).talent.archer = 0;
      }
      await marriage_insect_kojo['insect_marriage_day_34']({
        TARGET: String(chara_name(cid)),
      });
      if (EraChara.get(cid).talent.breeding_bed == 0) {
        // TALENT:cid[209]  = 1（变量语义：TALENT 族，cid[209]）
        EraChara.get(cid).talent.breeding_bed = 1;
      }
      await marriage_insect_kojo['insect_marriage_day_35']({
        TARGET: String(chara_name(cid)),
        TALENT_NAME: String(talent_name(209)),
      });
      era.print(
        `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[10] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[10] +）
      EraChara.get(cid).jewel.fear +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(
        `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await marriage_insect_kojo['insect_marriage_day_36']({ Y: String(y) });
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
    } else {
      await marriage_insect_kojo['insect_marriage_day_37']({
        MARRIAGE: String(marriage_name(cid)),
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[10] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[10] +）
      EraChara.get(cid).jewel.fear +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      era.print(
        `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      await marriage_insect_kojo['insect_marriage_day_38']({ Y: String(y) });
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
    }
  } else {
    await marriage_insect_kojo['insect_marriage_day_39']({
      MARRIAGE: String(marriage_name(cid)),
    });
    era.print(
      `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[9] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[9] +）
    EraChara.get(cid).jewel.pain +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[10] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[10] +）
    EraChara.get(cid).jewel.fear +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    era.print(
      `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[0] +）
    EraChara.get(cid).jewel.clitoris +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[14] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[14] +）
    EraChara.get(cid).jewel.breast +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
    EraChara.get(cid).jewel.anus +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    await marriage_insect_kojo['insect_marriage_day_40']({ Y: String(y) });
    // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
    EraChara.get(cid).exp.anal_exp += y;
    // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
    EraChara.get(cid).exp.abnormal_exp += y;
    // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
    EraChara.get(cid).exp.masochist_pleasure_exp += y;
  }

  return y;
}

// ivy_marriage_day,cid
//
async function ivy_marriage_day(cid, y = 1) {
  await marriage_ivy_kojo['ivy_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });

  if (EraChara.get(cid).abl.lust >= 4) {
    marriage_ivy_kojo['ivy_marriage_day_2']({
      TARGET: String(chara_name(cid)),
    });
    if (EraChara.get(cid).talent.male) {
      marriage_ivy_kojo['ivy_marriage_day_3']({});
    } else {
      marriage_ivy_kojo['ivy_marriage_day_4']({});
    }
    marriage_ivy_kojo['ivy_marriage_day_5']({});
    if (EraChara.get(cid).abl.service_spirit >= 1) {
      y += 2;
      marriage_ivy_kojo['ivy_marriage_day_6']({
        MARRIAGE: String(marriage_name(cid)),
        TARGET: String(chara_name(cid)),
      });
      if (EraChara.get(cid).abl.masturbation_addiction >= 1) {
        y += 2;
        marriage_ivy_kojo['ivy_marriage_day_7']({});
        era.print(
          `${clitoris_word(cid)}点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
        );
        // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[0] +）
        EraChara.get(cid).jewel.clitoris +=
          EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
        marriage_ivy_kojo['ivy_marriage_day_8']({ Y: String(y) });
        // EXP:cid[22] + = y（变量语义：EXP 族，cid[22] +）
        EraChara.get(cid).exp.oral_exp += y;
        // EXP:cid[10] + = y（变量语义：EXP 族，cid[10] +）
        EraChara.get(cid).exp.masturbation_exp += y;
      } else {
        marriage_ivy_kojo['ivy_marriage_day_9']({ Y: String(y) });
        // EXP:cid[22] + = y（变量语义：EXP 族，cid[22] +）
        EraChara.get(cid).exp.oral_exp += y;
      }
      marriage_ivy_kojo['ivy_marriage_day_10']({
        TARGET: String(chara_name(cid)),
      });
      await era.printAndWait(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    }
    await era.printAndWait(
      `${chara_name(cid)} 对你的好感提升+100 侍奉快乐+${y * 10}`,
    );
    // CFLAG:cid[2] + = 100（变量语义：CFLAG 族，cid[2] +）
    EraChara.get(cid).cflag.affection += 100;
    // EXP:cid[21] + = y * 10（变量语义：EXP 族，cid[21] +）
    EraChara.get(cid).exp.service_pleasure_exp += y * 10;
    era.print(
      `恭顺,欲情,屈服,话术,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[7] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[7] +）
    EraChara.get(cid).jewel.learning +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    await marriage_ivy_kojo['ivy_marriage_day_11']({ Y: String(y) });
    // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
    EraChara.get(cid).exp.masochist_pleasure_exp += y;
    // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
    EraChara.get(cid).exp.anal_exp += y;
  } else {
    marriage_ivy_kojo['ivy_marriage_day_12']({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });
    await marriage_ivy_kojo['ivy_marriage_day_13']({
      MARRIAGE: String(marriage_name(cid)),
    });
    era.print(
      `恭顺,欲情,屈服点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
  }
  era.print(
    `耻情,苦痛,话术,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
  );
  // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
  EraChara.get(cid).jewel.obedience +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
  EraChara.get(cid).jewel.lust +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
  EraChara.get(cid).jewel.submission +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[7] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[7] +）
  EraChara.get(cid).jewel.learning +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
  EraChara.get(cid).jewel.shame +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[9] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[9] +）
  EraChara.get(cid).jewel.pain +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[10] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[10] +）
  EraChara.get(cid).jewel.fear +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  era.print(`肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`);
  // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
  EraChara.get(cid).jewel.anus +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  await marriage_ivy_kojo['ivy_marriage_day_14']({ Y: String(y) });
  // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
  EraChara.get(cid).exp.anal_exp += y;
  // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
  EraChara.get(cid).exp.masochist_pleasure_exp += y;

  return y;
}

// syokusyu_marriage_day,cid
//
async function syokusyu_marriage_day(cid, y = 1) {
  marriage_syokusyu_kojo['syokusyu_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });
  await marriage_syokusyu_kojo['syokusyu_marriage_day_2']({
    MARRIAGE: String(marriage_name(cid)),
  });

  if (
    EraChara.get(cid).talent.vagina_seal == 1 ||
    (EraChara.get(cid).cflag.special_costume_type == 79 &&
      EraChara.get(cid).cflag.clothing_state & 64 &&
      era_flag.clothing_system) ||
    EraChara.get(cid).talent.male == 1
  ) {
    era.print(
      `${clitoris_word(cid)},乳房,肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[0] +）
    EraChara.get(cid).jewel.clitoris +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[14] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[14] +）
    EraChara.get(cid).jewel.breast +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
    EraChara.get(cid).jewel.anus +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  } else {
    era.print(
      `${clitoris_word(cid)},乳房,私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[0] +）
    EraChara.get(cid).jewel.clitoris +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[14] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[14] +）
    EraChara.get(cid).jewel.breast +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[1] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[1] +）
    EraChara.get(cid).jewel.vagina +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
    EraChara.get(cid).jewel.anus +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

    marriage_syokusyu_kojo['syokusyu_marriage_day_3']({ Y: String(y) });
    // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
    EraChara.get(cid).exp.vagina_exp += y;
  }

  era.print(
    `欲情,屈服,耻情,苦痛,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
  );
  // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
  EraChara.get(cid).jewel.lust +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
  EraChara.get(cid).jewel.submission +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
  EraChara.get(cid).jewel.shame +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[9] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[9] +）
  EraChara.get(cid).jewel.pain +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[10] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[10] +）
  EraChara.get(cid).jewel.fear +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  marriage_syokusyu_kojo['syokusyu_marriage_day_4']({ Y: String(y) });
  // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
  EraChara.get(cid).exp.anal_exp += y;
  // EXP:cid[22] + = y（变量语义：EXP 族，cid[22] +）
  EraChara.get(cid).exp.oral_exp += y;
  await marriage_syokusyu_kojo['syokusyu_marriage_day_5']({ Y: String(y) });

  // EXP:cid[55] + = y（变量语义：EXP 族，cid[55] +）
  EraChara.get(cid).exp.tentacle_exp += y;
  // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
  EraChara.get(cid).exp.masochist_pleasure_exp += y;

  return y;
}

// faily_marriage_day,cid
//
async function faily_marriage_day(cid, y = 1, rand = default_rand) {
  await marriage_faily_kojo['faily_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });
  y +=
    EraChara.get(cid).abl.lust +
    EraChara.get(cid).abl.obedience +
    EraChara.get(cid).abl.prostitution_addiction;
  era.print(
    `${clitoris_word(cid)},恭顺,欲情,屈服,苦痛点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
  );
  // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[0] +）
  EraChara.get(cid).jewel.clitoris +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
  EraChara.get(cid).jewel.obedience +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
  EraChara.get(cid).jewel.lust +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
  EraChara.get(cid).jewel.submission +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  // JUEL:cid[9] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[9] +）
  EraChara.get(cid).jewel.pain +=
    EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  await marriage_faily_kojo['faily_marriage_day_2']({ Y: String(y) });
  // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
  EraChara.get(cid).exp.anal_exp += y;
  // EXP:cid[33] + = y（变量语义：EXP 族，cid[33] +）
  EraChara.get(cid).exp.sadist_pleasure_exp += y;
  // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
  EraChara.get(cid).exp.abnormal_exp += y;
  // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
  EraChara.get(cid).exp.masochist_pleasure_exp += y;
  // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
  EraChara.get(cid).exp.orgasm_exp += y;
  if (rand(10) == 0) {
    await marriage_faily_kojo['faily_marriage_day_3']({
      MARRIAGE: String(marriage_name(cid)),
      TARGET: String(chara_name(cid)),
    });
    if (EraChara.get(cid).talent.charming == 0) {
      // TALENT:cid[91]  = 1（变量语义：TALENT 族，cid[91]）
      EraChara.get(cid).talent.charming = 1;
      await marriage_faily_kojo['faily_marriage_day_4']({
        TALENT_NAME: String(talent_name(91)),
      });
    } else if (EraChara.get(cid).talent.mysterious_charm == 0) {
      // TALENT:cid[92]  = 1（变量语义：TALENT 族，cid[92]）
      EraChara.get(cid).talent.mysterious_charm = 1;
      await marriage_faily_kojo['faily_marriage_day_5']({
        TALENT_NAME: String(talent_name(92)),
      });
    } else if (EraChara.get(cid).talent.intimidating == 0) {
      // TALENT:cid[93]  = 1（变量语义：TALENT 族，cid[93]）
      EraChara.get(cid).talent.intimidating = 1;
      await marriage_faily_kojo['faily_marriage_day_6']({
        TALENT_NAME: String(talent_name(93)),
      });
    } else {
      await marriage_faily_kojo['faily_marriage_day_7']({
        TARGET: String(chara_name(cid)),
      });

      if (EraChara.get(cid).talent.charisma == 1) {
        y += 1;
      }
      if (EraChara.get(cid).talent.popular == 1) {
        y += 1;
      }
      if (EraChara.get(cid).talent.prostitute == 1) {
        y += 1;
      }
      if (EraChara.get(cid).talent.courtesan == 1) {
        y += 1;
      }
      if (EraChara.get(cid).talent.silver_tongue == 1) {
        y += 1;
      }
      if (has_regular_customer(cid) == 1) {
        y += 1;
      }
      if (EraChara.get(cid).talent.songstress == 1) {
        y += 1;
      }
      if (EraChara.get(cid).talent.dancer == 1) {
        y += 1;
      }
      await era.printAndWait(
        `话术+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      await era.printAndWait(`卖淫经验+${y * 10}`);
      // JUEL:cid[7] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[7] +）
      EraChara.get(cid).jewel.learning +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // EXP:cid[74] + = y * 10（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 10;

      if (
        EraChara.get(cid).abl.prostitution_addiction >= 4 &&
        EraChara.get(cid).abl.lust >= 3 &&
        EraChara.get(cid).talent.prostitute == 0
      ) {
        await marriage_faily_kojo['faily_marriage_day_8']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(180)),
        });
      }
      if (
        EraChara.get(cid).abl.prostitution_addiction >= 4 &&
        EraChara.get(cid).abl.lust >= 4 &&
        EraChara.get(cid).talent.prostitute == 0
      ) {
        // TALENT:cid[180]  = 1（变量语义：TALENT 族，cid[180]）
        EraChara.get(cid).talent.prostitute = 1;
      }

      if (
        EraChara.get(cid).abl.prostitution_addiction >= 4 &&
        EraChara.get(cid).abl.lust >= 4 &&
        EraChara.get(cid).talent.courtesan == 0
      ) {
        await marriage_faily_kojo['faily_marriage_day_9']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(181)),
        });
      }
      if (
        EraChara.get(cid).abl.prostitution_addiction >= 4 &&
        EraChara.get(cid).abl.lust >= 4 &&
        EraChara.get(cid).talent.courtesan == 0
      ) {
        // TALENT:cid[181]  = 1（变量语义：TALENT 族，cid[181]）
        EraChara.get(cid).talent.courtesan = 1;
      }

      if (
        EraChara.get(cid).abl.prostitution_addiction >= 5 &&
        EraChara.get(cid).abl.lust >= 4 &&
        EraChara.get(cid).talent.courtesan == 0
      ) {
        await marriage_faily_kojo['faily_marriage_day_10']({
          TARGET: String(chara_name(cid)),
          TALENT_NAME: String(talent_name(181)),
        });
      }
      if (
        EraChara.get(cid).abl.prostitution_addiction >= 4 &&
        EraChara.get(cid).abl.lust >= 4 &&
        EraChara.get(cid).talent.courtesan == 0
      ) {
        // TALENT:cid[181]  = 1（变量语义：TALENT 族，cid[181]）
        EraChara.get(cid).talent.courtesan = 1;
      }

      if (
        EraChara.get(cid).abl.prostitution_addiction >= 5 &&
        EraChara.get(cid).abl.lust >= 5 &&
        EraChara.get(cid).talent.virgin == 0 &&
        EraChara.get(cid).talent.male == 0
      ) {
        marriage_faily_kojo['faily_marriage_day_11']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        await marriage_faily_kojo['faily_marriage_day_12']({
          TARGET: String(chara_name(cid)),
        });

        if (
          EraChara.get(cid).talent.charisma == 0 &&
          EraChara.get(cid).abl.prostitution_addiction >= 6
        ) {
          await marriage_faily_kojo['faily_marriage_day_13']({
            TARGET: String(chara_name(cid)),
            TALENT_NAME: String(talent_name(113)),
          });
        }
        if (
          EraChara.get(cid).talent.charisma == 0 &&
          EraChara.get(cid).abl.prostitution_addiction >= 6
        ) {
          // TALENT:cid[113]  = 0（变量语义：TALENT 族，cid[113]）
          EraChara.get(cid).talent.charisma = 0;
        }
        if (
          EraChara.get(cid).talent.popular == 0 &&
          EraChara.get(cid).abl.prostitution_addiction >= 8
        ) {
          await marriage_faily_kojo['faily_marriage_day_14']({
            TARGET: String(chara_name(cid)),
            TALENT_NAME: String(talent_name(126)),
          });
        }
        if (
          EraChara.get(cid).talent.popular == 0 &&
          EraChara.get(cid).abl.prostitution_addiction >= 8
        ) {
          // TALENT:cid[126]  = 1（变量语义：TALENT 族，cid[126]）
          EraChara.get(cid).talent.popular = 1;
        }
        if (
          EraChara.get(cid).talent.songstress == 0 &&
          EraChara.get(cid).abl.prostitution_addiction == 10
        ) {
          await marriage_faily_kojo['faily_marriage_day_15']({
            TARGET: String(chara_name(cid)),
            TALENT_NAME: String(talent_name(185)),
          });
        }
        if (EraChara.get(cid).talent.songstress == 0) {
          // TALENT:cid[185]  = 1（变量语义：TALENT 族，cid[185]）
          EraChara.get(cid).talent.songstress = 1;
        }

        if (
          EraChara.get(cid).talent.dancer == 0 &&
          EraChara.get(cid).abl.prostitution_addiction == 10
        ) {
          marriage_faily_kojo['faily_marriage_day_16']({
            TARGET: String(chara_name(cid)),
          });
        }
        if (
          EraChara.get(cid).talent.dancer == 0 &&
          EraChara.get(cid).abl.prostitution_addiction == 10
        ) {
          await marriage_faily_kojo['faily_marriage_day_17']({
            TARGET: String(chara_name(cid)),
            TALENT_NAME: String(talent_name(186)),
          });
        }
        if (
          EraChara.get(cid).talent.dancer == 0 &&
          EraChara.get(cid).abl.prostitution_addiction == 10
        ) {
          // TALENT:cid[186]  = 1（变量语义：TALENT 族，cid[186]）
          EraChara.get(cid).talent.dancer = 1;
        }

        if (
          EraChara.get(cid).abl.prostitution_addiction <= 9 &&
          desire_points(cid) >=
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 1500 &&
          obedience_points(cid) >=
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 2000 &&
          submission_points(cid) >=
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 1000 &&
          EraChara.get(cid).exp.prostitution_exp >=
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 20
        ) {
          // JUEL:cid[4] - = (power(2,(ABL:cid[37])) * 1500)（变量语义：JUEL 族，cid[4] -）
          EraChara.get(cid).jewel.obedience += -(
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 1500
          );
          // JUEL:cid[5] - = (power(2,(ABL:cid[37])) * 2000)（变量语义：JUEL 族，cid[5] -）
          EraChara.get(cid).jewel.lust += -(
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 2000
          );
          // JUEL:cid[6] - = (power(2,(ABL:cid[37])) * 1000)（变量语义：JUEL 族，cid[6] -）
          EraChara.get(cid).jewel.submission += -(
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 1000
          );
          // EXP:cid[74] - = (power(2,(ABL:cid[37])) * 20)（变量语义：EXP 族，cid[74] -）
          EraChara.get(cid).exp.prostitution_exp += -(
            power(2, EraChara.get(cid).abl.prostitution_addiction) * 20
          );
          // ABL:cid[37] + = 1（变量语义：ABL 族，cid[37] +）
          EraChara.get(cid).abl.prostitution_addiction += 1;

          await marriage_faily_kojo['faily_marriage_day_18']({
            TARGET: String(chara_name(cid)),
          });
          era.print(
            `恭顺点数减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 1500}`,
          );
          era.print(
            `情欲点数减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 2000}`,
          );
          era.print(
            `情欲点数减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 1000}`,
          );
          await era.printAndWait(
            `卖淫经验减少${power(2, EraChara.get(cid).abl.prostitution_addiction) * 20}`,
          );
        }
        await era.printAndWait(
          `${chara_name(cid)} 在表演后被某个贵族看中了,陪贵族玩了一天的变态游戏,把获得的${y * EraChara.get(cid).abl.lust * EraChara.get(cid).abl.prostitution_addiction}pts全部献给了国库`,
        );
        const income =
          y *
          EraChara.get(cid).abl.lust *
          EraChara.get(cid).abl.prostitution_addiction;
        era_flag.money += income;
        // EX_FLAG[4444] + = y * ABL:cid[11] * ABL:cid[37]（变量语义：EX_FLAG 族，4444 +）
        era_exflag.legit_money += income;
      }
    }
  }

  return y;
}

// giant_marriage_day,cid
//
async function giant_marriage_day(cid, y = 1, rand = default_rand) {
  await marriage_giant_kojo['giant_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });
  y +=
    EraChara.get(cid).abl.lust +
    EraChara.get(cid).abl.obedience +
    EraChara.get(cid).abl.masochist_temper +
    Math.trunc(EraChara.get(cid).cflag.spousal_love / 5);
  if (cid === 0 && EraChara.get(cid).cflag.spousal_love < 55) {
    if (
      EraChara.get(cid).talent.vagina_seal ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_giant_kojo['giant_marriage_day_2']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_giant_kojo['giant_marriage_day_3']({ Y: String(y) });
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      // EXP[53] + = 1（变量语义：EXP 族，(cid)[53] +）
      EraChara.get(cid).exp.anal_dilation_exp += 1;
    } else {
      await marriage_giant_kojo['giant_marriage_day_4']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_giant_kojo['giant_marriage_day_5']({ Y: String(y) });
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      // EXP[52] + = 1（变量语义：EXP 族，(cid)[52] +）
      EraChara.get(cid).exp.vagina_dilation_exp += 1;
      // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
      EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
    }
  } else if (
    EraChara.get(cid).talent.lewd ||
    EraChara.get(cid).cflag.spousal_love > 50 ||
    (EraChara.get(cid).abl.lust >= 3 &&
      EraChara.get(cid).abl.masochist_temper >= 3)
  ) {
    await marriage_giant_kojo['giant_marriage_day_6']({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });
    if (rand(2) == 0) {
      if (
        EraChara.get(cid).talent.vagina_seal ||
        EraChara.get(cid).talent.male
      ) {
        if (EraChara.get(cid).talent.anal_maniac) {
          marriage_giant_kojo['giant_marriage_day_7']({
            TARGET: String(chara_name(cid)),
            MARRIAGE: String(marriage_name(cid)),
          });
        } else {
          marriage_giant_kojo['giant_marriage_day_8']({
            TARGET: String(chara_name(cid)),
            MARRIAGE: String(marriage_name(cid)),
          });
        }
        const roll_1 = rand(3);
        marriage_giant_kojo[`giant_marriage_day_pick1_${roll_1 + 1}`]({
          TARGET: String(chara_name(cid)),
        });
        const roll_2 = rand(4);
        marriage_giant_kojo[`giant_marriage_day_pick2_${roll_2 + 1}`]({
          TARGET: String(chara_name(cid)),
        });
        await marriage_giant_kojo['giant_marriage_day_9']({
          TARGET: String(chara_name(cid)),
          SHE: String(she(cid)),
        });
        const roll_3 = rand(2);
        marriage_giant_kojo[`giant_marriage_day_pick3_${roll_3 + 1}`]({});
        await era.printAndWait('');
        marriage_giant_kojo['giant_marriage_day_10']({ Y: String(y) });
        // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
        EraChara.get(cid).exp.anal_exp += y;
        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
        EraChara.get(cid).exp.oral_exp += y;
        // EXP[53] + = 1（变量语义：EXP 族，(cid)[53] +）
        EraChara.get(cid).exp.anal_dilation_exp += 1;

        era.print(
          `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
        EraChara.get(cid).jewel.submission +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
        EraChara.get(cid).jewel.lust +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
        EraChara.get(cid).jewel.obedience +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
        EraChara.get(cid).jewel.shame +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        era.print(
          `${clitoris_word(cid)},肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
        EraChara.get(cid).jewel.clitoris +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 50 + 10}`);
        // JUEL:cid[9] + = (ABL:cid[10] * y * 50 + 10 )（变量语义：JUEL 族，cid[9] +）
        EraChara.get(cid).jewel.pain +=
          EraChara.get(cid).abl.obedience * y * 50 + 10;
        era.print(`绝顶,异常,被虐经验+${Math.trunc(y / 2)}`);
        // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
        EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
        // EXP:cid[50] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[50] +）
        EraChara.get(cid).exp.abnormal_exp += Math.trunc(y / 2);
        // EXP:cid[30] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[30] +）
        EraChara.get(cid).exp.masochist_pleasure_exp += Math.trunc(y / 2);
      } else {
        marriage_giant_kojo['giant_marriage_day_11']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        const roll_4 = rand(3);
        marriage_giant_kojo[`giant_marriage_day_pick4_${roll_4 + 1}`]({
          TARGET: String(chara_name(cid)),
        });
        const roll_5 = rand(4);
        marriage_giant_kojo[`giant_marriage_day_pick5_${roll_5 + 1}`]({
          TARGET: String(chara_name(cid)),
        });
        await marriage_giant_kojo['giant_marriage_day_12']({
          TARGET: String(chara_name(cid)),
        });
        const roll_6 = rand(2);
        marriage_giant_kojo[`giant_marriage_day_pick6_${roll_6 + 1}`]({});
        marriage_giant_kojo['giant_marriage_day_13']({ Y: String(y) });
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
        EraChara.get(cid).exp.oral_exp += y;
        // EXP[52] + = y（变量语义：EXP 族，(cid)[52] +）
        EraChara.get(cid).exp.vagina_dilation_exp += y;
        // CFLAG[107] + = 1（变量语义：CFLAG 族，(cid)[107] +）
        EraChara.get(cid).cflag.monster_vaginal_ejaculation += 1;

        era.print(
          `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
        EraChara.get(cid).jewel.submission +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
        EraChara.get(cid).jewel.lust +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
        EraChara.get(cid).jewel.obedience +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
        EraChara.get(cid).jewel.shame +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        era.print(
          `${clitoris_word(cid)},私处点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
        EraChara.get(cid).jewel.clitoris +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
        EraChara.get(cid).jewel.vagina +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 50 + 10}`);
        // JUEL:cid[9] + = (ABL:cid[10] * y * 50 + 10 )（变量语义：JUEL 族，cid[9] +）
        EraChara.get(cid).jewel.pain +=
          EraChara.get(cid).abl.obedience * y * 50 + 10;
        era.print(`绝顶经验,异常,被虐经验+${Math.trunc(y / 2)}`);
        // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
        EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
        // EXP:cid[50] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[50] +）
        EraChara.get(cid).exp.abnormal_exp += Math.trunc(y / 2);
        // EXP:cid[30] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[30] +）
        EraChara.get(cid).exp.masochist_pleasure_exp += Math.trunc(y / 2);
      }
    } else {
      await marriage_giant_kojo['giant_marriage_day_14']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_giant_kojo['giant_marriage_day_15']({ Y: String(y) });
      // EXP[22] + = y（变量语义：EXP 族，(cid)[22] +）
      EraChara.get(cid).exp.oral_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      // EXP[10] + = y（变量语义：EXP 族，(cid)[10] +）
      EraChara.get(cid).exp.masturbation_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
      if (
        EraChara.get(cid).talent.vagina_seal ||
        EraChara.get(cid).talent.male
      ) {
        marriage_giant_kojo['giant_marriage_day_16']({});
        // EXP[52] + = 1（变量语义：EXP 族，(cid)[52] +）
        EraChara.get(cid).exp.vagina_dilation_exp += 1;
        era.print(
          `${clitoris_word(cid)},肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
        EraChara.get(cid).jewel.clitoris +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      } else {
        marriage_giant_kojo['giant_marriage_day_17']({});
        // EXP[52] + = 1（变量语义：EXP 族，(cid)[52] +）
        EraChara.get(cid).exp.vagina_dilation_exp += 1;
        era.print(
          `${clitoris_word(cid)},私处点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[0] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[0] +）
        EraChara.get(cid).jewel.clitoris +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
        EraChara.get(cid).jewel.vagina +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      }
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 50 + 10}`);
      // JUEL:cid[9] + = (ABL:cid[10] * y * 50 + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).abl.obedience * y * 50 + 10;
    }
    await era.printAndWait(
      `${chara_name(cid)} 对你的好感提升+100 侍奉快乐+${y * 10}`,
    );
    // CFLAG:cid[2] + = 100（变量语义：CFLAG 族，cid[2] +）
    EraChara.get(cid).cflag.affection += 100;
    // EXP:cid[21] + = y * 10（变量语义：EXP 族，cid[21] +）
    EraChara.get(cid).exp.service_pleasure_exp += y * 10;
  } else if (
    EraChara.get(cid).abl.obedience >= 2 ||
    EraChara.get(cid).cflag.spousal_love > 30
  ) {
    if (rand(2) == 0) {
      if (
        EraChara.get(cid).talent.vagina_seal ||
        EraChara.get(cid).talent.male == 1
      ) {
        await marriage_giant_kojo['giant_marriage_day_18']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        marriage_giant_kojo['giant_marriage_day_19']({ Y: String(y) });
        era.print(`肛门扩张经验+${Math.trunc(y / 2)}`);
        // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
        EraChara.get(cid).exp.anal_exp += y;
        // EXP[10] + = y（变量语义：EXP 族，(cid)[10] +）
        EraChara.get(cid).exp.masturbation_exp += y;
        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // EXP[53] + = Math.trunc(y / 2)（变量语义：EXP 族，(cid)[53] +）
        EraChara.get(cid).exp.anal_dilation_exp += Math.trunc(y / 2);
        era.print(
          `肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      } else {
        await marriage_giant_kojo['giant_marriage_day_20']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        marriage_giant_kojo['giant_marriage_day_21']({ Y: String(y) });
        era.print(`阴道扩张经验+${Math.trunc(y / 2)}`);
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
        // EXP[10] + = y（变量语义：EXP 族，(cid)[10] +）
        EraChara.get(cid).exp.masturbation_exp += y;
        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // EXP[52] + = Math.trunc(y / 2)（变量语义：EXP 族，(cid)[52] +）
        EraChara.get(cid).exp.vagina_dilation_exp += Math.trunc(y / 2);
        era.print(
          `私处点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
        EraChara.get(cid).jewel.vagina +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      }
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 20 + 10}`);
      // JUEL:cid[9] + = (ABL:cid[10] * y * 50 + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).abl.obedience * y * 50 + 10;
    } else {
      const roll_7 = rand(3);
      marriage_giant_kojo[`giant_marriage_day_pick7_${roll_7 + 1}`]({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      const roll_8 = rand(3);
      marriage_giant_kojo[`giant_marriage_day_pick8_${roll_8 + 1}`]({
        MARRIAGE: String(marriage_name(cid)),
      });
      if (
        EraChara.get(cid).talent.vagina_seal ||
        EraChara.get(cid).talent.male == 1
      ) {
        await marriage_giant_kojo['giant_marriage_day_22']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        marriage_giant_kojo['giant_marriage_day_23']({ Y: String(y) });
        era.print(`肛门扩张经验+${Math.trunc(y / 2)}`);
        // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
        EraChara.get(cid).exp.anal_exp += y;
        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // EXP[53] + = Math.trunc(y / 2)（变量语义：EXP 族，(cid)[53] +）
        EraChara.get(cid).exp.anal_dilation_exp += Math.trunc(y / 2);
        era.print(
          `肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      } else {
        await marriage_giant_kojo['giant_marriage_day_24']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });
        marriage_giant_kojo['giant_marriage_day_25']({ Y: String(y) });
        era.print(`阴道扩张经验+${Math.trunc(y / 2)}`);
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
        // EXP[5] + = y（变量语义：EXP 族，(cid)[5] +）
        EraChara.get(cid).exp.intercourse_exp += y;
        // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
        EraChara.get(cid).exp.semen_exp += y;
        // EXP[52] + = Math.trunc(y / 2)（变量语义：EXP 族，(cid)[52] +）
        EraChara.get(cid).exp.vagina_dilation_exp += Math.trunc(y / 2);
        // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
        EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
        era.print(
          `私处点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
        EraChara.get(cid).jewel.vagina +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      }
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 20 + 10}`);
      // JUEL:cid[9] + = (ABL:cid[10] * y * 50 + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).abl.obedience * y * 50 + 10;
      era.print(`绝顶,异常,被虐经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
      // EXP:cid[50] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += Math.trunc(y / 2);
      // EXP:cid[30] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += Math.trunc(y / 2);
    }
  } else {
    if (rand(2)) {
      await marriage_giant_kojo['giant_marriage_day_26']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(`自慰,口交,精液经验+${y * 5}`);
      // EXP[10] + = y * 5（变量语义：EXP 族，(cid)[10] +）
      EraChara.get(cid).exp.masturbation_exp += y * 5;
      // EXP[22] + = y * 5（变量语义：EXP 族，(cid)[22] +）
      EraChara.get(cid).exp.oral_exp += y * 5;
      // EXP[20] + = y * 5（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y * 5;
      era.print(
        `${clitoris_word(cid)},乳房点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[0] +）
      EraChara.get(cid).jewel.clitoris +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[14] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[14] +）
      EraChara.get(cid).jewel.breast +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    } else {
      await marriage_giant_kojo['giant_marriage_day_27']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      if (
        EraChara.get(cid).talent.male ||
        EraChara.get(cid).talent.vagina_seal
      ) {
        era.print(
          `肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        era.print(`肛门经验+${y * 5}`);
        marriage_giant_kojo['giant_marriage_day_28']({});
        // EXP[1] + = y*5（变量语义：EXP 族，(cid)[1] +）
        EraChara.get(cid).exp.anal_exp += y * 5;
        // EXP[53] + = 1（变量语义：EXP 族，(cid)[53] +）
        EraChara.get(cid).exp.anal_dilation_exp += 1;
      } else {
        era.print(
          `私处点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
        EraChara.get(cid).jewel.vagina +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        era.print(`私处经验+${y * 5}`);
        marriage_giant_kojo['giant_marriage_day_29']({});
        // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
        EraChara.get(cid).exp.vagina_exp += y;
        // EXP[52] + = 1（变量语义：EXP 族，(cid)[52] +）
        EraChara.get(cid).exp.vagina_dilation_exp += 1;
      }
    }
    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    era.print(`话术+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`);
    // JUEL:cid[7] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[7] +）
    EraChara.get(cid).jewel.learning +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 10 + 10}`);
    // JUEL:cid[9] + = (ABL:cid[10] * y * 10 + 10 )（变量语义：JUEL 族，cid[9] +）
    EraChara.get(cid).jewel.pain +=
      EraChara.get(cid).abl.obedience * y * 10 + 10;
    era.print(`绝顶经验+${Math.trunc(y / 2)}`);
    // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
    EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
  }
  // 换屏规则（ADR-0009）：结算数字的裸 print 是本段最后一批输出，回主
  // 菜单换屏前要经按键确认（waitAnyKey 只在有未读输出时才等）
  await era.waitAnyKey();

  return y;
}

// man_marriage_day,cid
//
async function man_marriage_day(cid, y = 1, rand = default_rand) {
  const partner_age = EraChara.get(cid).talent.father_complex
    ? '中年'
    : EraChara.get(cid).talent.shotacon
      ? '少年'
      : '';
  await marriage_man_kojo['man_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    PARTNER_AGE: String(partner_age),
    MARRIAGE: String(marriage_name(cid)),
  });

  if (cid === 0 && EraChara.get(cid).cflag.spousal_love < 55) {
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_man_kojo['man_marriage_day_2']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_man_kojo['man_marriage_day_3']({ Y: String(y) });
      // JUEL[2] + = y（变量语义：JUEL 族，(cid)[2] +）
      EraChara.get(cid).jewel.anus += y;
      // JUEL[4] + = y（变量语义：JUEL 族，(cid)[4] +）
      EraChara.get(cid).jewel.obedience += y;
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
    } else {
      await marriage_man_kojo['man_marriage_day_4']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      marriage_man_kojo['man_marriage_day_5']({ Y: String(y) });
      // JUEL[1] + = y（变量语义：JUEL 族，(cid)[1] +）
      EraChara.get(cid).jewel.vagina += y;
      // JUEL[4] + = y（变量语义：JUEL 族，(cid)[4] +）
      EraChara.get(cid).jewel.obedience += y;
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
      EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
    }
  } else if (
    EraChara.get(cid).talent.lewd == 1 ||
    EraChara.get(cid).cflag.spousal_love > 50
  ) {
    let description = '';
    if (EraChara.get(cid).abl.masochist_temper >= 3) {
      description += '全身都被绳子束缚着，';
      // 赋值 BONUS[1] + = y
    }

    description += chara_name(cid);

    if (EraChara.get(cid).abl.exhibitionism >= 3) {
      description += '在丈夫朋友的围观下，';
      // 赋值 BONUS[0] + = y
    }

    if (EraChara.get(cid).abl.sadist_temper >= 3) {
      description += '戴着道具';
    }

    description += `和${partner_age}`;

    if (EraChara.get(cid).cflag.spousal_love > 80) {
      description += '不停地变换着各种体位，';
    } else if (EraChara.get(cid).cflag.spousal_love > 65) {
      description += '热情地相拥着，';
    } else {
      description += '和睦地相拥着，';
    }

    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_man_kojo['man_marriage_day_6']({
        DESCRIPTION: String(description),
      });
      marriage_man_kojo['man_marriage_day_7']({ Y: String(y) });
      // JUEL[2] + = y（变量语义：JUEL 族，(cid)[2] +）
      EraChara.get(cid).jewel.anus += y;
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;

      era.print(
        `屈服,欲情,恭顺,耻情,苦痛点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;

      era.print(`话术+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`);
      // JUEL:cid[7] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[7] +）
      EraChara.get(cid).jewel.learning +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;

      await era.printAndWait(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    } else {
      await marriage_man_kojo['man_marriage_day_8']({
        DESCRIPTION: String(description),
      });
      era.print(`私处点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`);
      marriage_man_kojo['man_marriage_day_9']({ Y: String(y) });
      // JUEL[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，(cid)[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
      EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;

      era.print(
        `屈服,欲情,恭顺,耻情,苦痛点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;

      era.print(`话术+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`);
      // JUEL:cid[7] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[7] +）
      EraChara.get(cid).jewel.learning +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;

      await era.printAndWait(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    }

    if (
      EraChara.get(cid).talent.shotacon == 1 &&
      EraChara.get(cid).abl.lust >= 4
    ) {
      if (rand(5) == 0 && EraChara.get(cid).talent.scorns_chastity == 1) {
        await marriage_man_kojo['man_marriage_day_10']({
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
          TARGET: String(chara_name(cid)),
        });
        era.print(
          `屈服,欲情,恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        await era.printAndWait(`卖淫经验+${y * 5}`);
        // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
        EraChara.get(cid).jewel.submission +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
        EraChara.get(cid).jewel.lust +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
        EraChara.get(cid).jewel.obedience +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // EXP:cid[74] + = y * 5（变量语义：EXP 族，cid[74] +）
        EraChara.get(cid).exp.prostitution_exp += y * 5;
      }
      if (rand(5) <= 1) {
        await marriage_man_kojo['man_marriage_day_11']({
          TARGET: String(chara_name(cid)),
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
        });
        era.print(
          `欲情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
        EraChara.get(cid).jewel.lust +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        await era.printAndWait(`施虐,异常经验+${y * 3}`);
        // EXP:cid[33] + = y * 3（变量语义：EXP 族，cid[33] +）
        EraChara.get(cid).exp.sadist_pleasure_exp += y * 3;
        // EXP:cid[50] + = y * 3（变量语义：EXP 族，cid[50] +）
        EraChara.get(cid).exp.abnormal_exp += y * 3;
      }
    } else if (
      EraChara.get(cid).talent.father_complex == 1 &&
      EraChara.get(cid).abl.lust >= 4
    ) {
      if (rand(5) == 0 && EraChara.get(cid).talent.scorns_chastity == 1) {
        await marriage_man_kojo['man_marriage_day_12']({
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
          TARGET: String(chara_name(cid)),
        });
        era.print(
          `屈服,欲情,恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        await era.printAndWait(`卖淫经验+${y * 5}`);
        // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
        EraChara.get(cid).jewel.submission +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
        EraChara.get(cid).jewel.lust +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
        EraChara.get(cid).jewel.obedience +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // EXP:cid[74] + = y * 5（变量语义：EXP 族，cid[74] +）
        EraChara.get(cid).exp.prostitution_exp += y * 5;
      }
      if (rand(5) <= 1 || EraChara.get(cid).talent.masochist == 1) {
        await marriage_man_kojo['man_marriage_day_13']({
          TARGET: String(chara_name(cid)),
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
        });
        era.print(
          `苦痛,屈服点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
        );
        // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
        EraChara.get(cid).jewel.pain +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
        EraChara.get(cid).jewel.submission +=
          EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
        await era.printAndWait(`被虐,异常,绝顶经验+${y * 3}`);
        // EXP:cid[2] + = y * 3（变量语义：EXP 族，cid[2] +）
        EraChara.get(cid).exp.orgasm_exp += y * 3;
        // EXP:cid[30] + = y * 3（变量语义：EXP 族，cid[30] +）
        EraChara.get(cid).exp.masochist_pleasure_exp += y * 3;
        // EXP:cid[50] + = y * 3（变量语义：EXP 族，cid[50] +）
        EraChara.get(cid).exp.abnormal_exp += y * 3;
      }
    }
  } else if (
    EraChara.get(cid).abl.obedience >= 2 ||
    EraChara.get(cid).cflag.spousal_love > 30
  ) {
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_man_kojo['man_marriage_day_14']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `肛门点数+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`,
      );
      marriage_man_kojo['man_marriage_day_15']({ Y: String(y) });
      // JUEL[2] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，(cid)[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // EXP[1] + = y（变量语义：EXP 族，(cid)[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;

      era.print(
        `屈服,欲情,恭顺,耻情,苦痛点数+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;

      era.print(`话术+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`);
      // JUEL:cid[7] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[7] +）
      EraChara.get(cid).jewel.learning +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;

      await era.printAndWait(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    } else {
      await marriage_man_kojo['man_marriage_day_16']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `私处点数+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`,
      );
      marriage_man_kojo['man_marriage_day_17']({ Y: String(y) });
      // JUEL[1] + = (CFLAG:cid[602] * 20 * y + 10)（变量语义：JUEL 族，(cid)[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // EXP[0] + = y（变量语义：EXP 族，(cid)[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP[20] + = y（变量语义：EXP 族，(cid)[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      // CFLAG[107] + = y（变量语义：CFLAG 族，(cid)[107] +）
      EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;

      era.print(
        `屈服,欲情,恭顺,耻情,苦痛点数+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;

      era.print(`话术+${EraChara.get(cid).cflag.spousal_love * 20 * y + 10}`);
      // JUEL:cid[7] + = (CFLAG:cid[602] * 20 * y + 10 )（变量语义：JUEL 族，cid[7] +）
      EraChara.get(cid).jewel.learning +=
        EraChara.get(cid).cflag.spousal_love * 20 * y + 10;

      await era.printAndWait(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    }
  } else {
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_man_kojo['man_marriage_day_18']({
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      marriage_man_kojo['man_marriage_day_19']({ Y: String(y) });
      // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // EXP:cid[1] + = y（变量语义：EXP 族，cid[1] +）
      EraChara.get(cid).exp.anal_exp += y;
      // EXP:cid[20] + = y（变量语义：EXP 族，cid[20] +）
      EraChara.get(cid).exp.semen_exp += y;

      era.print(
        `屈服,欲情,恭顺,耻情,苦痛点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

      era.print(`话术+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`);
      // JUEL:cid[7] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[7] +）
      EraChara.get(cid).jewel.learning +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

      await era.printAndWait(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    } else {
      await marriage_man_kojo['man_marriage_day_20']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `私处点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      marriage_man_kojo['man_marriage_day_21']({ Y: String(y) });
      // JUEL:cid[1] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

      // EXP:cid[0] + = y（变量语义：EXP 族，cid[0] +）
      EraChara.get(cid).exp.vagina_exp += y;
      // EXP:cid[20] + = y（变量语义：EXP 族，cid[20] +）
      EraChara.get(cid).exp.semen_exp += y;
      // CFLAG:cid[107] + = y（变量语义：CFLAG 族，cid[107] +）
      EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;

      era.print(
        `屈服,欲情,恭顺,耻情,苦痛点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[9] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

      era.print(`话术+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`);
      // JUEL:cid[7] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[7] +）
      EraChara.get(cid).jewel.learning +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

      await era.printAndWait(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
    }
  }

  return y;
}

// girl_marriage_day,cid
//
async function girl_marriage_day(cid, y = 1, rand = default_rand) {
  const partner_age = EraChara.get(cid).talent.mother_complex
    ? '熟女'
    : EraChara.get(cid).talent.shotacon
      ? '幼女'
      : '';

  await marriage_girl_kojo['girl_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    PARTNER_AGE: String(partner_age),
    MARRIAGE: String(marriage_name(cid)),
  });

  if (EraChara.get(cid).talent.male || EraChara.get(cid).talent.futanari) {
    if (EraChara.get(cid).talent.penis_state == 2) {
      if (
        marriage_partner_status(cid) == 0 &&
        rand(10) == 0 &&
        era_flag.game_settings & SETTING_MASK.NTR
      ) {
        // CFLAG[603]  = 1（变量语义：CFLAG 族，(cid)[603]）
        EraChara.get(cid).cflag.spouse_status = 1;
      } else if (marriage_partner_status(cid) == 1 && rand(10) == 0) {
        // CFLAG[603]  = 2（变量语义：CFLAG 族，(cid)[603]）
        EraChara.get(cid).cflag.spouse_status = 2;
      } else if (marriage_partner_status(cid) == 1 && rand(9) == 0) {
        // CFLAG[603]  = 0（变量语义：CFLAG 族，(cid)[603]）
        EraChara.get(cid).cflag.spouse_status = 0;
      } else if (marriage_partner_status(cid) == 2 && rand(10) == 0) {
        // CFLAG[603]  = 3（变量语义：CFLAG 族，(cid)[603]）
        EraChara.get(cid).cflag.spouse_status = 3;
      } else if (marriage_partner_status(cid) == 2 && rand(9) == 0) {
        // CFLAG[603]  = 0（变量语义：CFLAG 族，(cid)[603]）
        EraChara.get(cid).cflag.spouse_status = 0;
      }

      if (
        marriage_partner_status(cid) == 2 ||
        marriage_partner_status(cid) == 3
      ) {
        await marriage_girl_kojo['girl_marriage_day_2']({
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
          TARGET: String(chara_name(cid)),
        });
      } else if (rand(2) == 0) {
        await marriage_girl_kojo['girl_marriage_day_3']({
          TARGET: String(chara_name(cid)),
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
        });
      } else {
        await marriage_girl_kojo['girl_marriage_day_4']({
          TARGET: String(chara_name(cid)),
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
        });
      }
    } else if (EraChara.get(cid).talent.penis_state == 1) {
      if (rand(2) == 0) {
        await marriage_girl_kojo['girl_marriage_day_5']({
          TARGET: String(chara_name(cid)),
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
        });
      } else {
        await marriage_girl_kojo['girl_marriage_day_6']({
          TARGET: String(chara_name(cid)),
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
        });
      }
    } else if (EraChara.get(cid).talent.penis_state == 4) {
      await marriage_girl_kojo['girl_marriage_day_7']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
    } else {
      if (rand(2) == 0) {
        await marriage_girl_kojo['girl_marriage_day_8']({
          TARGET: String(chara_name(cid)),
        });
      } else {
        await marriage_girl_kojo['girl_marriage_day_9']({
          TARGET: String(chara_name(cid)),
          PARTNER_AGE: String(partner_age),
          MARRIAGE: String(marriage_name(cid)),
        });
      }
    }
  } else if (EraChara.get(cid).abl.lesbian_addiction >= 1 || cid === 0) {
    if (rand(2) == 0) {
      await marriage_girl_kojo['girl_marriage_day_10']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
    } else {
      await marriage_girl_kojo['girl_marriage_day_11']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
    }
  } else if (EraChara.get(cid).abl.lesbian_temper >= 1) {
    await marriage_girl_kojo['girl_marriage_day_12']({
      TARGET: String(chara_name(cid)),
      PARTNER_AGE: String(partner_age),
      MARRIAGE: String(marriage_name(cid)),
    });
  } else {
    await marriage_girl_kojo['girl_marriage_day_13']({
      TARGET: String(chara_name(cid)),
      PARTNER_AGE: String(partner_age),
      MARRIAGE: String(marriage_name(cid)),
    });
    era.print(
      `苦痛,屈服点数+${EraChara.get(cid).cflag.spousal_love * 2 * y + 2}`,
    );
    // JUEL:cid[9] + = (CFLAG:cid[602] * 2 * y + 2 )（变量语义：JUEL 族，cid[9] +）
    EraChara.get(cid).jewel.pain +=
      EraChara.get(cid).cflag.spousal_love * 2 * y + 2;
    // JUEL:cid[6] + = (CFLAG:cid[602] * 2 * y + 2 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 2 * y + 2;
    await marriage_girl_kojo['girl_marriage_day_14']({ Y: String(y) });
    // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
    EraChara.get(cid).exp.orgasm_exp += y;
    // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
    EraChara.get(cid).exp.masochist_pleasure_exp += y;
    // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
    EraChara.get(cid).exp.abnormal_exp += y;
  }

  if (marriage_partner_status(cid) == 1) {
    await marriage_girl_kojo['girl_marriage_day_15']({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });
  } else if (marriage_partner_status(cid) == 2) {
    await marriage_girl_kojo['girl_marriage_day_16']({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });
  } else if (marriage_partner_status(cid) == 3) {
    await marriage_girl_kojo['girl_marriage_day_17']({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });
  }

  if (marriage_partner_status(cid) == 2 || marriage_partner_status(cid) == 3) {
    await marriage_girl_kojo['girl_marriage_day_18']({
      TARGET: String(chara_name(cid)),
    });
    if (rand(2) == 0 && EraChara.get(cid).talent.sadist == 0) {
      await marriage_girl_kojo['girl_marriage_day_19']({
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      await era.printAndWait(`卖淫经验+${y * 2}`);
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // EXP:cid[74] + = y * 2（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 2;
    } else {
      await marriage_girl_kojo['girl_marriage_day_20']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(`欲情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`);
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await era.printAndWait(`施虐,异常经验+${y * 2}`);
      // EXP:cid[33] + = y * 2（变量语义：EXP 族，cid[33] +）
      EraChara.get(cid).exp.sadist_pleasure_exp += y * 2;
      // EXP:cid[50] + = y * 2（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y * 2;
    }
  } else if (EraChara.get(cid).talent.male) {
    era.print(`阴茎点数+${y * 10}`);
    era.print(`欲情点数+${y * 10}`);
    marriage_girl_kojo['girl_marriage_day_21']({});
    // JUEL[0] + = y * 10（变量语义：JUEL 族，(cid)[0] +）
    EraChara.get(cid).jewel.clitoris += y * 10;
    // JUEL[5] + = y * 10（变量语义：JUEL 族，(cid)[5] +）
    EraChara.get(cid).jewel.lust += y * 10;
    // EXP[3] + = 1（变量语义：EXP 族，(cid)[3] +）
    EraChara.get(cid).exp.ejaculation_exp += 1;
  } else if (EraChara.get(cid).talent.futanari) {
    if (
      (EraChara.get(cid).talent.scorns_chastity == 1 ||
        EraChara.get(cid).talent.bisexual == 1 ||
        EraChara.get(cid).talent.exhibitionist == 1 ||
        EraChara.get(cid).abl.lust >= 3) &&
      rand(2) == 0
    ) {
      await marriage_girl_kojo['girl_marriage_day_22']({
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      await era.printAndWait(`卖淫经验+${y * 2}`);
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // EXP:cid[74] + = y * 2（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 2;
    } else if (
      EraChara.get(cid).talent.lewd == 1 ||
      EraChara.get(cid).talent.prostitute == 1 ||
      EraChara.get(cid).talent.courtesan == 1 ||
      has_regular_customer(cid) == 1 ||
      is_courting(cid) == 1
    ) {
      await marriage_girl_kojo['girl_marriage_day_23']({
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      await era.printAndWait(`卖淫经验+${y * 2}`);
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // EXP:cid[74] + = y * 2（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 2;
    }

    if (
      (EraChara.get(cid).talent.sadist == 1 ||
        EraChara.get(cid).talent.little_devil == 1) &&
      rand(10) <= 6
    ) {
      await marriage_girl_kojo['girl_marriage_day_24']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(`欲情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`);
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await era.printAndWait(`施虐,异常经验+${y * 3}`);
      // EXP:cid[33] + = y * 2（变量语义：EXP 族，cid[33] +）
      EraChara.get(cid).exp.sadist_pleasure_exp += y * 2;
      // EXP:cid[50] + = y * 2（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y * 2;
    } else if (EraChara.get(cid).talent.masochist == 1) {
      await marriage_girl_kojo['girl_marriage_day_25']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `苦痛,屈服点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await era.printAndWait(`被虐,异常,绝顶经验+${y * 3}`);
      // EXP:cid[2] + = y * 3（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y * 3;
      // EXP:cid[30] + = y * 3（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y * 3;
      // EXP:cid[50] + = y * 3（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y * 3;
    }
  } else {
    if (
      (EraChara.get(cid).talent.scorns_chastity == 1 ||
        EraChara.get(cid).talent.bisexual == 1 ||
        EraChara.get(cid).talent.exhibitionist == 1 ||
        EraChara.get(cid).abl.lust >= 3) &&
      rand(2) == 0
    ) {
      await marriage_girl_kojo['girl_marriage_day_26']({
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      await era.printAndWait(`卖淫经验+${y * 2}`);
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // EXP:cid[74] + = y * 2（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 2;
    } else if (
      EraChara.get(cid).talent.lewd == 1 ||
      EraChara.get(cid).talent.prostitute == 1 ||
      EraChara.get(cid).talent.courtesan == 1 ||
      has_regular_customer(cid) == 1 ||
      is_courting(cid) == 1
    ) {
      await marriage_girl_kojo['girl_marriage_day_27']({
        TARGET: String(chara_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      await era.printAndWait(`卖淫经验+${y * 2}`);
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // EXP:cid[74] + = y * 2（变量语义：EXP 族，cid[74] +）
      EraChara.get(cid).exp.prostitution_exp += y * 2;
    }

    if (
      (EraChara.get(cid).talent.sadist == 1 ||
        EraChara.get(cid).talent.little_devil == 1) &&
      rand(10) <= 6
    ) {
      await marriage_girl_kojo['girl_marriage_day_28']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(`欲情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`);
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await era.printAndWait(`施虐,异常经验+${y * 3}`);
      // EXP:cid[33] + = y * 2（变量语义：EXP 族，cid[33] +）
      EraChara.get(cid).exp.sadist_pleasure_exp += y * 2;
      // EXP:cid[50] + = y * 2（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y * 2;
    } else if (EraChara.get(cid).talent.masochist == 1) {
      await marriage_girl_kojo['girl_marriage_day_29']({
        TARGET: String(chara_name(cid)),
        PARTNER_AGE: String(partner_age),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `苦痛,屈服点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[9] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      await era.printAndWait(`被虐,异常,绝顶经验+${y * 3}`);
      // EXP:cid[2] + = y * 3（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y * 3;
      // EXP:cid[30] + = y * 3（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y * 3;
      // EXP:cid[50] + = y * 3（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y * 3;
    }
  }

  if (marriage_partner_status(cid) == 3 && rand(10)) {
    await marriage_girl_kojo['girl_marriage_day_30']({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });

    // CFLAG[603]  = 2（变量语义：CFLAG 族，(cid)[603]）
    EraChara.get(cid).cflag.spouse_status = 2;
  }

  return y;
}

// beast_marriage_day,cid
//
async function beast_marriage_day(cid, y = 1) {
  await marriage_beast_kojo['beast_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });

  if (EraChara.get(cid).talent.bitch == 1 || cid === 0) {
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_beast_kojo['beast_marriage_day_2']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(`肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`);
      // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
      await marriage_beast_kojo['beast_marriage_day_3']({ Y: String(y) });
      // EXP:cid[56] + = y（变量语义：EXP 族，cid[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;
    } else {
      await marriage_beast_kojo['beast_marriage_day_4']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 5 * y + 5 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      era.print(
        `私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 5 * y + 5}`,
      );

      // JUEL:cid[2] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 5 * y + 5)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 5 * y + 5;

      era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 50 + 10}`);
      // JUEL:cid[9] + = (ABL:cid[10] * y * 50 + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).abl.obedience * y * 50 + 10;

      era.print(`绝顶经验+${Math.trunc(y / 2)}`);
      // EXP:cid[2] + = Math.trunc(y / 2)（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += Math.trunc(y / 2);
      await marriage_beast_kojo['beast_marriage_day_5']({ Y: String(y) });
      // EXP:cid[56] + = y（变量语义：EXP 族，cid[56] +）
      EraChara.get(cid).exp.bestiality_exp += y;
      // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y;
      // EXP:cid[30] + = y（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y;

      // CFLAG:cid[107] + = y（变量语义：CFLAG 族，cid[107] +）
      EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
    }
  } else if (
    EraChara.get(cid).abl.bestiality_addiction >= 1 ||
    EraChara.get(cid).cflag.spousal_love > 40
  ) {
    if (
      EraChara.get(cid).talent.vagina_seal == 1 ||
      (EraChara.get(cid).cflag.special_costume_type == 79 &&
        EraChara.get(cid).cflag.clothing_state & 64 &&
        era_flag.clothing_system) ||
      EraChara.get(cid).talent.male == 1
    ) {
      await marriage_beast_kojo['beast_marriage_day_6']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      era.print(
        `肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 100 + 10}`);
      // JUEL:cid[9] + = (ABL:cid[10] * y * 100 + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).abl.obedience * y * 100 + 10;
      marriage_beast_kojo['beast_marriage_day_7']({ Y: String(y) });
      // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y;
      await marriage_beast_kojo['beast_marriage_day_8']({ Y: String(y) });
      // EXP:cid[56] + = y * 2（变量语义：EXP 族，cid[56] +）
      EraChara.get(cid).exp.bestiality_exp += y * 2;
      // EXP:cid[50] + = y * 2（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y * 2;
      // EXP:cid[30] + = y * 2（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y * 2;
    } else {
      await marriage_beast_kojo['beast_marriage_day_9']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });
      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      era.print(
        `私处,肛门点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );

      // JUEL:cid[2] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[2] +）
      EraChara.get(cid).jewel.anus +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[1] + = (CFLAG:cid[602] * 10 * y + 10)（变量语义：JUEL 族，cid[1] +）
      EraChara.get(cid).jewel.vagina +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;

      era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 100 + 10}`);
      // JUEL:cid[9] + = (ABL:cid[10] * y * 100 + 10 )（变量语义：JUEL 族，cid[9] +）
      EraChara.get(cid).jewel.pain +=
        EraChara.get(cid).abl.obedience * y * 100 + 10;

      marriage_beast_kojo['beast_marriage_day_10']({ Y: String(y) });
      // EXP:cid[2] + = y（变量语义：EXP 族，cid[2] +）
      EraChara.get(cid).exp.orgasm_exp += y;
      await marriage_beast_kojo['beast_marriage_day_11']({ Y: String(y) });
      // EXP:cid[56] + = y * 2（变量语义：EXP 族，cid[56] +）
      EraChara.get(cid).exp.bestiality_exp += y * 2;
      // EXP:cid[50] + = y * 2（变量语义：EXP 族，cid[50] +）
      EraChara.get(cid).exp.abnormal_exp += y * 2;
      // EXP:cid[30] + = y * 2（变量语义：EXP 族，cid[30] +）
      EraChara.get(cid).exp.masochist_pleasure_exp += y * 2;
    }
  } else {
    await marriage_beast_kojo['beast_marriage_day_12']({
      MARRIAGE: String(marriage_name(cid)),
      TARGET: String(chara_name(cid)),
    });
    await era.printAndWait(
      `屈服,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[10] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[10] +）
    EraChara.get(cid).jewel.fear +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  }

  return y;
}

// brain_marriage_day,cid
//
async function brain_marriage_day(cid, y = 1, rand = default_rand) {
  let fantasy;
  if (EraChara.get(cid).talent.lewd || EraChara.get(cid).talent.in_love) {
    fantasy = chara_name(0);
  } else if (EraChara.get(cid).cflag.lover) {
    fantasy = LOVER_NAMES.get(EraChara.get(cid).cflag.lover) || '恋人';
  } else if (
    EraChara.get(cid).talent.pre_hero_life == 21 ||
    EraChara.get(cid).talent.married_woman
  ) {
    fantasy = '在故乡等待的伴侣';
  } else if (EraChara.get(cid).abl.bestiality_addiction >= 1) {
    fantasy = '魔兽';
  } else {
    fantasy = '性幻想对象';
  }
  y =
    (EraChara.get(cid).abl.lust || 0) +
    (EraChara.get(cid).abl.exhibitionism || 0) +
    (EraChara.get(cid).abl.masturbation_addiction || 0);
  await marriage_brain_kojo['brain_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });
  if (EraChara.get(cid).talent.incontinence_fetish == 1 || rand(20) == 0) {
    await marriage_brain_kojo['brain_marriage_day_2']({
      MARRIAGE: String(marriage_name(cid)),
      TARGET: String(chara_name(cid)),
    });
    if (EraChara.get(cid).talent.incontinence_fetish == 0) {
      await marriage_brain_kojo['brain_marriage_day_3']({
        TARGET: String(chara_name(cid)),
        TALENT_NAME: String(talent_name(57)),
      });
      // TALENT:cid[57]  = 1（变量语义：TALENT 族，cid[57]）
      EraChara.get(cid).talent.incontinence_fetish = 1;
    }
    await marriage_brain_kojo['brain_marriage_day_4']({ Y: String(y) });
    // EXP:cid[31] + = y（变量语义：EXP 族，cid[31] +）
    EraChara.get(cid).exp.urination_exp += y;
    // EXP:cid[50] + = y（变量语义：EXP 族，cid[50] +）
    EraChara.get(cid).exp.abnormal_exp += y;
    await era.printAndWait(
      `屈服,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[10] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[10] +）
    EraChara.get(cid).jewel.fear +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  } else {
    await marriage_brain_kojo['brain_marriage_day_5']({
      MARRIAGE: String(marriage_name(cid)),
      TARGET: String(chara_name(cid)),
    });
    const roll_1 = rand(4);
    marriage_brain_kojo[`brain_marriage_day_pick1_${roll_1 + 1}`]({
      TARGET: String(chara_name(cid)),
      FANTASY: String(fantasy),
    });
    await marriage_brain_kojo['brain_marriage_day_6']({});
    await era.printAndWait(
      `调教自慰经验+${EraChara.get(cid).cflag.spousal_love * y}`,
    );
    // EXP:cid[65] + = 1（变量语义：EXP 族，cid[65] +）
    EraChara.get(cid).exp.training_faint_exp += 1;
    // EXP:cid[11] + = y * CFLAG:cid[602]（变量语义：EXP 族，cid[11] +）
    EraChara.get(cid).exp.trained_masturbation_exp +=
      y * EraChara.get(cid).cflag.spousal_love;
    await era.printAndWait(
      `${clitoris_word(cid)},欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
    );
    // JUEL:cid[0] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[0] +）
    EraChara.get(cid).jewel.clitoris +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
    // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
  }

  return y;
}

// horse_marriage_day,cid
//
async function horse_marriage_day(cid, y = 1, rand = default_rand) {
  await marriage_horse_kojo['horse_marriage_day_1']({
    TARGET: String(chara_name(cid)),
    MARRIAGE: String(marriage_name(cid)),
  });

  if (EraChara.get(cid).talent.bitch == 1 || cid === 0) {
    if (rand(2) == 0) {
      if (
        EraChara.get(cid).talent.vagina_seal == 1 ||
        (EraChara.get(cid).cflag.special_costume_type == 79 &&
          EraChara.get(cid).cflag.clothing_state & 64 &&
          era_flag.clothing_system) ||
        EraChara.get(cid).talent.male == 1
      ) {
        await marriage_horse_kojo['horse_marriage_day_2']({
          TARGET: String(chara_name(cid)),
          MARRIAGE: String(marriage_name(cid)),
        });

        era.print(
          `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 15 * y + 10}`,
        );
        // JUEL:cid[6] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[6] +）
        EraChara.get(cid).jewel.submission +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        // JUEL:cid[5] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[5] +）
        EraChara.get(cid).jewel.lust +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        // JUEL:cid[4] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[4] +）
        EraChara.get(cid).jewel.obedience +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        // JUEL:cid[8] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[8] +）
        EraChara.get(cid).jewel.shame +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        era.print(
          `肛门点数+${EraChara.get(cid).cflag.spousal_love * 15 * y + 10}`,
        );
        // JUEL:cid[2] + = (CFLAG:cid[602] * 15 * y + 10)（变量语义：JUEL 族，cid[2] +）
        EraChara.get(cid).jewel.anus +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 200 + 10}`);
        // JUEL:cid[9] + = (ABL:cid[10] * y * 200 + 10 )（变量语义：JUEL 族，cid[9] +）
        EraChara.get(cid).jewel.pain +=
          EraChara.get(cid).abl.obedience * y * 200 + 10;
        era.print(`绝顶经验+${y * 10}`);
        // EXP:cid[2] + = y * 10（变量语义：EXP 族，cid[2] +）
        EraChara.get(cid).exp.orgasm_exp += y * 10;
        era.print(`兽奸,异常,被虐经验+${y * 10}`);
        // EXP:cid[56] + = y * 10（变量语义：EXP 族，cid[56] +）
        EraChara.get(cid).exp.bestiality_exp += y * 10;
        // EXP:cid[50] + = y * 10（变量语义：EXP 族，cid[50] +）
        EraChara.get(cid).exp.abnormal_exp += y * 10;
        // EXP:cid[30] + = y * 10（变量语义：EXP 族，cid[30] +）
        EraChara.get(cid).exp.masochist_pleasure_exp += y * 10;

        era.print(`肛门经验+${y * 10}`);
        await era.printAndWait(`肛门扩张经验+${y * 10}`);
        // EXP:cid[1] + = y * 10（变量语义：EXP 族，cid[1] +）
        EraChara.get(cid).exp.anal_exp += y * 10;
        // EXP:cid[53] + = y * 10（变量语义：EXP 族，cid[53] +）
        EraChara.get(cid).exp.anal_dilation_exp += y * 10;
      } else {
        era.print(
          `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 15 * y + 10}`,
        );
        // JUEL:cid[6] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[6] +）
        EraChara.get(cid).jewel.submission +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        // JUEL:cid[5] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[5] +）
        EraChara.get(cid).jewel.lust +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        // JUEL:cid[4] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[4] +）
        EraChara.get(cid).jewel.obedience +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        // JUEL:cid[8] + = (CFLAG:cid[602] * 15 * y + 10 )（变量语义：JUEL 族，cid[8] +）
        EraChara.get(cid).jewel.shame +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;
        era.print(
          `私处点数+${EraChara.get(cid).cflag.spousal_love * 15 * y + 10}`,
        );

        // JUEL:cid[1] + = (CFLAG:cid[602] * 15 * y + 10)（变量语义：JUEL 族，cid[1] +）
        EraChara.get(cid).jewel.vagina +=
          EraChara.get(cid).cflag.spousal_love * 15 * y + 10;

        era.print(`苦痛点数+${EraChara.get(cid).abl.obedience * y * 200 + 10}`);
        // JUEL:cid[9] + = (ABL:cid[10] * y * 20 + 10 )（变量语义：JUEL 族，cid[9] +）
        EraChara.get(cid).jewel.pain +=
          EraChara.get(cid).abl.obedience * y * 20 + 10;

        era.print(`绝顶经验+${y * 10}`);
        // EXP:cid[2] + = y * 10（变量语义：EXP 族，cid[2] +）
        EraChara.get(cid).exp.orgasm_exp += y * 10;
        era.print(`兽奸,异常,被虐经验+${y * 10}`);
        // EXP:cid[56] + = y * 10（变量语义：EXP 族，cid[56] +）
        EraChara.get(cid).exp.bestiality_exp += y * 10;
        // EXP:cid[50] + = y * 10（变量语义：EXP 族，cid[50] +）
        EraChara.get(cid).exp.abnormal_exp += y * 10;
        // EXP:cid[30] + = y * 10（变量语义：EXP 族，cid[30] +）
        EraChara.get(cid).exp.masochist_pleasure_exp += y * 10;
        era.print(`私处经验+${y * 10}`);
        await era.printAndWait(`阴道扩张经验+${y * 10}`);
        // EXP:cid[0] + = y * 10（变量语义：EXP 族，cid[0] +）
        EraChara.get(cid).exp.vagina_exp += y * 10;
        // EXP:cid[52] + = y * 10（变量语义：EXP 族，cid[52] +）
        EraChara.get(cid).exp.vagina_dilation_exp += y * 10;

        // CFLAG:cid[107] + = y（变量语义：CFLAG 族，cid[107] +）
        EraChara.get(cid).cflag.monster_vaginal_ejaculation += y;
      }
    } else {
      await marriage_horse_kojo['horse_marriage_day_3']({
        TARGET: String(chara_name(cid)),
        MARRIAGE: String(marriage_name(cid)),
      });

      era.print(
        `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 10 * y + 10}`,
      );
      // JUEL:cid[6] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[6] +）
      EraChara.get(cid).jewel.submission +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[5] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[5] +）
      EraChara.get(cid).jewel.lust +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[4] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[4] +）
      EraChara.get(cid).jewel.obedience +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      // JUEL:cid[8] + = (CFLAG:cid[602] * 10 * y + 10 )（变量语义：JUEL 族，cid[8] +）
      EraChara.get(cid).jewel.shame +=
        EraChara.get(cid).cflag.spousal_love * 10 * y + 10;
      era.print(`口交经验+${y * 5}`);
      era.print(`精液经验+${y * 5}`);
      // EXP:cid[22] + = y * 5（变量语义：EXP 族，cid[22] +）
      EraChara.get(cid).exp.oral_exp += y * 5;
      // EXP:cid[20] + = y * 5（变量语义：EXP 族，cid[20] +）
      EraChara.get(cid).exp.semen_exp += y * 5;
      await era.printAndWait(`兽奸经验+${y * 5}`);
      // EXP:cid[56] + = y * 5（变量语义：EXP 族，cid[56] +）
      EraChara.get(cid).exp.bestiality_exp += y * 5;
    }
  } else if (
    EraChara.get(cid).abl.bestiality_addiction >= 1 ||
    EraChara.get(cid).cflag.spousal_love > 40
  ) {
    await marriage_horse_kojo['horse_marriage_day_4']({
      TARGET: String(chara_name(cid)),
      MARRIAGE: String(marriage_name(cid)),
    });

    era.print(
      `屈服,欲情,恭顺,耻情点数+${EraChara.get(cid).cflag.spousal_love * 8 * y + 8}`,
    );
    // JUEL:cid[6] + = (CFLAG:cid[602] * 8 * y + 8 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
    // JUEL:cid[5] + = (CFLAG:cid[602] * 8 * y + 8 )（变量语义：JUEL 族，cid[5] +）
    EraChara.get(cid).jewel.lust +=
      EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
    // JUEL:cid[4] + = (CFLAG:cid[602] * 8 * y + 8 )（变量语义：JUEL 族，cid[4] +）
    EraChara.get(cid).jewel.obedience +=
      EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
    // JUEL:cid[8] + = (CFLAG:cid[602] * 8 * y + 8 )（变量语义：JUEL 族，cid[8] +）
    EraChara.get(cid).jewel.shame +=
      EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
    era.print(`口交经验+${y * 5}`);
    era.print(`精液经验+${y * 5}`);
    // EXP:cid[22] + = y * 5（变量语义：EXP 族，cid[22] +）
    EraChara.get(cid).exp.oral_exp += y * 5;
    // EXP:cid[20] + = y * 5（变量语义：EXP 族，cid[20] +）
    EraChara.get(cid).exp.semen_exp += y * 5;
    await era.printAndWait(`兽奸经验+${y * 5}`);
    // EXP:cid[56] + = y * 5（变量语义：EXP 族，cid[56] +）
    EraChara.get(cid).exp.bestiality_exp += y * 5;
  } else {
    await marriage_horse_kojo['horse_marriage_day_5']({
      TARGET: String(chara_name(cid)),
    });
    await era.printAndWait(
      `屈服,恐怖点数+${EraChara.get(cid).cflag.spousal_love * 8 * y + 8}`,
    );
    // JUEL:cid[6] + = (CFLAG:cid[602] * 8 * y + 8 )（变量语义：JUEL 族，cid[6] +）
    EraChara.get(cid).jewel.submission +=
      EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
    // JUEL:cid[10] + = (CFLAG:cid[602] * 8 * y + 8 )（变量语义：JUEL 族，cid[10] +）
    EraChara.get(cid).jewel.fear +=
      EraChara.get(cid).cflag.spousal_love * 8 * y + 8;
  }

  return y;
}

module.exports = {
  marriage_day,
  marriage_day_dog,
  marriage_day_you,
  marriage_day_lovers,
  marriage_day_slave,
  orc_marriage_day,
  slime_marriage_day,
  insect_marriage_day,
  ivy_marriage_day,
  syokusyu_marriage_day,
  faily_marriage_day,
  giant_marriage_day,
  man_marriage_day,
  girl_marriage_day,
  beast_marriage_day,
  brain_marriage_day,
  horse_marriage_day,
};
