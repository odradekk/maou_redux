/**
 * @file 处刑事件公共结算（issue #348）。
 *
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const era_tstr = require('#/era-utils/era-tstr');
const era_videoarchive = require('#/era-utils/era-videoarchive');
const { equip_get } = require('#/system/equip/equip-lookup');
const { video_maturo } = require('#/system/stronghold/sell-video');
const { remove_character } = require('#/system/chara-removal');
const era_exflag = require('#/era-utils/era-exflag');
const { chara_callname } = require('#/utils/callname-utils');

function talent(cid, id) {
  return EraChara.get(cid).talent.get(id);
}

function she(cid) {
  return talent(cid, 122) ? '他' : '她';
}

function apply_prestige(cid) {
  // TALENT:220 = 精英；EX_TALENT:1 = 扣威望的特殊角色。
  if (!talent(cid, 220) && !EraChara.get(cid).ex_talent.get(1)) {
    era_exflag.prestige += 2;
    era.print('威望值增加');
  } else {
    era_exflag.prestige -= 10;
    era.print('威望值减少');
  }
}

/**
 * SUISEI_STR（录像书架）的写入槽位（issue #561 第 1 条）：书架按**槽位**
 * 寻址（书架本体在 system/stronghold/sell-video.js 的 video_maturo），
 * 原写法里槽位是该角色在角色数组里的下标——处刑入口的 `A = COUNT`
 * 取自 `REPEAT CHARANUM`，既不是
 * ere 的角色 ID，也不是「逐角色末路记录」。
 *
 * ere 里用 `era.getAddedCharacters()` 的下标代位（引擎与夹具都按角色号升序
 * 返回，见 test/helpers/era-fixture.js 的「角色列表的顺序语义」段）。这是
 * **代位而非同构**：旧实现的下标是数组的插入序（ADDNUM 序，后加入的排在
 * 后面），ere 是**角色号升序**——两者在「插入序 ≠ 角色号序」（例如先有
 * 31 号、之后才加入 1 号）时给出的槽位不同，影响的只是书架内的相对顺序
 * 与覆写落点，不越界也不丢条目。除名造成的下标前移两边同构。
 *
 * 这同时保证槽位恒落在 [0, CHARANUM) 内：写 `videoarchive:<角色 ID>` 会让
 * 后代（ID ≥ FIRST_CHILD_ID）落到 20000 格的书架之外，书架里看不到。
 * @param {number} cid 角色 ID
 * @returns {number} 书架槽位
 */
function archive_slot_of(cid) {
  return era.getAddedCharacters().indexOf(cid);
}

function archive_fate(cid, fate) {
  const title = `${fate}${chara_callname(cid)}`;
  // TSTR:30 = VIDEO_MATURO 的一次性标题；SUISEI_STR 是录像书架，槽位取角色
  // 在已加入列表中的位置（archive_slot_of 的注释）。
  era_tstr.set(30, title);
  era_videoarchive.set(archive_slot_of(cid), title);
  video_maturo(cid);
}

function release_equipment(cid) {
  // 装备槽位（卸下时把存储编号交还装备库，槽位清 -1）：武装 = CFLAG:550、
  // 装饰 = CFLAG:551、装饰2 = CFLAG:552
  for (const slot of [550, 551, 552]) {
    equip_get({ 存储编号: EraChara.get(cid).cflag.get(slot) });
    EraChara.get(cid).cflag.set(slot, -1);
  }
}

async function dispose_character(
  cid,
  {
    equipment = true,
    experience_message,
    medal = false,
    message = true,
    reset_names = true,
  } = {},
) {
  if (equipment) release_equipment(cid);

  // 等级在除名之前读——引擎删除被删者整行数据表（remove_character 的
  // 协议注释），机械除名步骤统一由 chara-removal 模块持有
  const level = EraChara.get(cid).cflag.get(9);
  remove_character(cid, { reset_names });

  era_flag.executed_hero_count += 1;
  const experience = (level + 1) * 50;
  EraChara.get(0).exp.set(80, EraChara.get(0).exp.get(80) + experience);
  if (medal) {
    EraChara.get(0).exp.set(81, EraChara.get(0).exp.get(81) + 1);
    era.println(); // 空行：勋章播报与前一行隔开
    era.print('得到了用勇者力量形成的勋章');
    era.print('勋章经验+1');
  }
  if (message) {
    await era.printAndWait(
      experience_message?.(experience) ||
        `《封印吸取了勇者的力量，你获得了${experience}点的经验值！》`,
    );
  }
  return 0;
}

module.exports = {
  apply_prestige,
  archive_fate,
  archive_slot_of,
  dispose_character,
  release_equipment,
  she,
};
