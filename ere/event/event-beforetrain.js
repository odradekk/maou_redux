/**
 * @file 调教开始前事件处理与叙述消息（pritrain_message 一族）。
 *
 * 初调教叙述的正文已搬进 `.kojo`（#899）：只收纯展示分支的台词，
 * 调教回数累加、省略设定早退、素质分档的条件判断与助手分档留在本文件，
 * 篇目只按 `branch` / 布尔开关选文本。第 N 次调教那一整段有计数写入
 * （`s` 与妊娠前缀）的分支按工单口径留 JS。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_flag = require('#/era-utils/era-flag');
const { chara_name } = require('#/utils/callname-utils');
const { clothtype_text } = require('#/utils/clothtype-utils');
const { she } = require('#/utils/chara-utils');
const { wearing_cloth_all } = require('#/system/train/cloth');
const { CLOTH_BIT } = require('#/data/chara-const');
const first_train_kojo = require('#/kojo/event-beforetrain/first-train.kojo');

/**
 * 篇目字典的文本替换键：取值与迁移前模板串里的插值逐字同源。
 * @param {number} target 目标角色号
 * @returns {{TARGET: string, MASTER: string}}
 */
function kojo_dict(target) {
  return {
    TARGET: chara_name(target),
    MASTER: chara_name(0),
  };
}

/**
 * 初调教素质分档：两个叙述函数共用同一条 else-if 优先级链，结果作为篇目的
 * `branch` 键。命中顺序就是迁移前 noclothes / clothed 里两条链的顺序。
 * @param {number} target 目标角色号
 * @returns {string} 分档 slug
 */
function talent_branch(target) {
  const talent = (n) => EraChara.get(target).talent.get(n);
  if (talent(22)) return 'cold'; // 感情淡薄
  if (talent(132) && talent(135)) return 'childish-immature'; // 幼稚 + 未成熟
  if (talent(12)) return 'strong'; // 坚强
  if (talent(11)) return 'rebel'; // 反抗心
  if (talent(21)) return 'proud'; // 自尊心高
  if (talent(132)) return 'childish'; // 幼稚
  if (talent(20)) return 'composed'; // 自制心
  if (talent(10)) return 'timid'; // 胆怯
  if (talent(15)) return 'humble'; // 自尊心低 / 傲气
  if (talent(17)) return 'pessimistic'; // 悲观
  if (talent(13)) return 'frank'; // 坦率
  if (talent(14)) return 'honest'; // 老实
  if (talent(16)) return 'arrogant'; // 自大
  return 'plain';
}

/**
 * pritrain_message_noclothes：初调教时・着衣设定关闭
 * @param {number} target
 */
function pritrain_message_noclothes(target) {
  first_train_kojo.noclothes({
    ...kojo_dict(target),
    branch: talent_branch(target),
  });
}

/**
 * pritrain_message_clothed：初调教时・上衣着用时
 * @param {number} target
 */
function pritrain_message_clothed(target) {
  first_train_kojo.clothed({
    ...kojo_dict(target),
    CLOTH: clothtype_text(target),
    branch: talent_branch(target),
  });
}

/**
 * pritrain_message：调教开始时的消息。
 */
async function pritrain_message() {
  const target = era_flag.target;
  const assi = era_flag.assi;
  const target_name = chara_name(target);
  const master_name = chara_name(0);

  // 調教経験を加算
  EraChara.get(target).cflag.set(10, EraChara.get(target).cflag.get(10) + 1);
  const train_count = EraChara.get(target).cflag.get(10) || 1;
  // 避免角色錯亂的暫存紀錄
  era_flag.master_backup = 0;
  era_flag.target_backup = target;
  if (assi) {
    era_flag.assi_backup = assi;
  }
  // 調教テキスト省略設定の場合 (FLAG:6 & 1)
  if ((era_flag.train_text_omitted || 0) & 1) {
    era.print(`${target_name}的第${train_count}次调教开始了。`);
    await era.waitAnyKey();
    return 0;
  }

  era.drawLine();

  // 着衣OFFのとき全裸に
  if ((era_flag.clothing_system || 0) === 0) {
    EraChara.get(target).cflag.set(40, 0);
  }

  // 初調教時
  if (train_count === 1) {
    first_train_kojo.opening({ ...kojo_dict(target), SHE: she(target) });
    era.print(''); // 空行：开场句已收尾，此行补空行

    if ((era_flag.clothing_system || 0) !== 0) {
      pritrain_message_clothed(target);
    } else {
      pritrain_message_noclothes(target);
    }

    if (EraChara.get(target).talent.get(23)) {
      // 容易好奇/好奇心
      era.print(''); // 空行：好奇分支的对比句之前补空行
      first_train_kojo.curiosity(kojo_dict(target));
    }

    if (assi > 0) {
      first_train_kojo.assi({
        ...kojo_dict(target),
        ASSI: chara_name(assi),
        sadistic: Boolean(EraChara.get(assi).talent.get(83)), // 抖S
        sincere: Boolean(EraChara.get(assi).talent.get(13)), // 坦率
        rebuff: Boolean(EraChara.get(target).talent.get(11)), // 目标反抗心
      });
    }

    await era.waitAnyKey();
    return 1;
  }

  // 第 N 次调教开始
  era.print(`${target_name}的第${train_count}次调教开始了。`);

  let s = 0;
  const cloth_name = clothtype_text(target);

  // 崩坏している場合
  if (EraChara.get(target).talent.get(9)) {
    await era.waitAnyKey();
    era.print(`${target_name}${cloth_name}，面露痴笑，精神恍惚。`);
    era.print(`仔细观察就会发觉${target_name}的眼神已经完全失去了生气………`);
  } else if (
    (EraChara.get(target).talent.get(13) ||
      EraChara.get(target).talent.get(14) ||
      EraChara.get(target).talent.get(88)) &&
    (EraChara.get(target).abl.get(10) || 0) >= 4 &&
    (EraChara.get(target).abl.get(16) || 0) >= 3 &&
    (EraChara.get(target).mark.get(3) || 0) === 0
  ) {
    // 坦率/老实/奴隶 + 顺从>=4 + 侍奉精神>=3 + 无反抗刻印 → 土下座
    await era.waitAnyKey();
    era.print(
      `${target_name}${cloth_name}，土下座地跪在地上，恭敬地为${master_name}带来调教前的问候。`,
    );
    if (EraChara.get(0).talent.get(83)) {
      era.print(
        `${master_name}把脚踩在${target_name}的后脑上，将其动人的脸在地板上摩擦。`,
      );
      if ((EraChara.get(target).abl.get(21) || 0) >= 3) {
        era.print(`被这样卑贱地对待${target_name}的胯间似乎开始潮湿了……`);
      }
    }
    s = 1;
  } else if (
    (EraChara.get(target).talent.get(13) ||
      EraChara.get(target).talent.get(14)) &&
    (EraChara.get(target).abl.get(10) || 0) >= 3 &&
    (EraChara.get(target).mark.get(3) || 0) <= 1
  ) {
    // 坦率/老实 + 顺从>=3 + 反抗刻印<=1 → 问候
    await era.waitAnyKey();
    era.print(
      `${target_name}${cloth_name}，悄悄地看了${master_name}一眼，然后低下了头，带来调教前的问候。`,
    );
    s = 1;
  } else {
    // 其他
    await era.waitAnyKey();
    era.print(`${cloth_name}的${target_name}被带来了。`);
    s = 1;
  }

  // ズーコ着ぐるみ (CFLAG:42 == 11 && CFLAG:40 & 64)
  const cflag40 = EraChara.get(target).cflag.get(40) || 0;
  if (
    (EraChara.get(target).cflag.get(42) || 0) === 11 &&
    cflag40 & CLOTH_BIT.SPECIAL
  ) {
    if (cflag40 === CLOTH_BIT.SPECIAL) {
      era.print('貌似，里面是真空的……');
    }
    await era.waitAnyKey();
    return 0;
  }

  // 妊娠中
  const day = era_flag.day_count;
  const cflag110 = EraChara.get(target).cflag.get(110) || 0;
  if (EraChara.get(target).talent.get(153) && cflag110 <= day + 10) {
    const prefix = s === 0 ? `${cloth_name}的` : '';
    if (EraChara.get(target).talent.get(100)) {
      era.print(
        `${prefix}${target_name}\t现在正挺着与娇小的身材不相称的大肚子。`,
      );
    } else {
      era.print(`${prefix}${target_name}\t现在正挺着个大肚子。`);
    }
    era.print('（请避免过激的调教）');
  } else if (EraChara.get(target).talent.get(153) && cflag110 <= day + 20) {
    era.print(
      `${target_name}腹中的胎儿已进入了稳定期，展露出孕妇特有的圆润曲线。`,
    );
  } else if (EraChara.get(target).talent.get(153) && cflag110 <= day + 30) {
    era.print(`${target_name}的肚子非常引人注目。`);
  }

  // 检查衣服全穿着时的状态 B
  const old_cflag40 = EraChara.get(target).cflag.get(40) || 0;
  wearing_cloth_all(target);
  const b_worn = EraChara.get(target).cflag.get(40) || 0;
  EraChara.get(target).cflag.set(40, old_cflag40);
  // 胸部真空在衣服内晃动
  if (old_cflag40 & CLOTH_BIT.UPPER) {
    if (
      (old_cflag40 & CLOTH_BIT.BRA) === 0 &&
      b_worn & CLOTH_BIT.BRA &&
      !EraChara.get(target).talent.get(109) &&
      !EraChara.get(target).talent.get(116)
    ) {
      const breast_mod =
        EraChara.get(target).talent.get(110) ||
        EraChara.get(target).talent.get(114)
          ? '明显地'
          : '稍稍地';
      era.print(
        `没有束缚的乳房在衣服内${breast_mod}摇曳着。${master_name}的眼睛正愉快地吃着雪糕。`,
      );
    }
  }

  // 乳房穿孔
  const cflag7 = EraChara.get(target).cflag.get(7) || 0;
  if (cflag7 & 1 && (old_cflag40 & CLOTH_BIT.BRA) === 0) {
    if ((old_cflag40 & CLOTH_BIT.UPPER) === 1) {
      era.print(`隔着衣服，${target_name}乳头及上面的乳环浮现了出来。`);
    } else {
      era.print(`随着${target_name}身体的运动，两个乳环也随之起舞。`);
    }
  }

  // 无内裤穿下装且露出癖<3
  if (
    (old_cflag40 & CLOTH_BIT.PANTY) === 0 &&
    (old_cflag40 & CLOTH_BIT.SKIRT || old_cflag40 & CLOTH_BIT.TROUSERS)
  ) {
    if (
      b_worn & CLOTH_BIT.PANTY &&
      !EraChara.get(target).talent.get(135) &&
      (EraChara.get(target).abl.get(17) || 0) < 3
    ) {
      era.print(
        `${target_name}对没有穿裤子的下体非常在意，频繁地注意着自己的胯股间……`,
      );
    }
  }

  // 无内裤穿裙子且露出癖>=3
  if ((old_cflag40 & CLOTH_BIT.PANTY) === 0 && old_cflag40 & CLOTH_BIT.SKIRT) {
    if (
      b_worn & CLOTH_BIT.PANTY &&
      (EraChara.get(target).abl.get(17) || 0) >= 3
    ) {
      era.print(`${target_name}卷起裙子的下摆，把没穿内裤的私处呈现了出来。`);
    }
  }

  // 源条件的运算符优先级按「&& 与 || 同优先级、左结合」读作
  // `((CFLAG:7 & 4) || (CFLAG:7 & 8)) && 无内裤 && 非裤装`——注入位两分支同吃
  // 后两项合取（#517）。
  // 下半身穿孔无内裤非裤装
  if (
    (cflag7 & 4 || cflag7 & 8) &&
    (old_cflag40 & CLOTH_BIT.PANTY) === 0 &&
    (old_cflag40 & CLOTH_BIT.TROUSERS) === 0
  ) {
    const loc =
      (old_cflag40 & CLOTH_BIT.SKIRT) === 1 ? '从裙子里看到的' : '裸露着的';
    let organ = '';
    if (
      EraChara.get(target).talent.get(122) ||
      EraChara.get(target).talent.get(121)
    ) {
      organ = '阴茎';
    } else {
      let parts = '';
      if (cflag7 & 4) {
        parts += '两边';
      }
      if (cflag7 & 4 && cflag7 & 8) {
        parts += '和';
      }
      if (cflag7 & 8) {
        parts += '阴蒂';
      }
      organ = `阴唇${parts}`;
    }
    era.print(`${loc}${organ}穿了环，映射出金属的光芒……`);
  }

  await era.waitAnyKey();

  // 助手
  if (assi > 0) {
    const assi_name = chara_name(assi);
    const player_name = chara_name(era_flag.player);
    era.print('');
    if (
      EraChara.get(assi).talent.get(76) &&
      (EraChara.get(assi).abl.get(20) || 0) >= 3
    ) {
      // 淫乱 + 抖S气质>=3
      era.print(
        `${player_name}的助手${assi_name}用舌头轻舔嘴唇，津津有味地看着${target_name}，好像在考虑如何凌辱${target_name}。`,
      );
      await era.waitAnyKey();
    } else if (
      EraChara.get(assi).talent.get(85) &&
      (EraChara.get(assi).abl.get(20) || 0) >= 3
    ) {
      // 爱慕 + 抖S气质>=3
      era.print(
        `助手${assi_name}抱着${player_name}的手臂，微笑地看着即将被调教的${target_name}。一边在${player_name}耳边轻轻地说着什么，一边指着${target_name}呵呵地笑着。`,
      );
      await era.waitAnyKey();
    } else {
      era.print(`${player_name}的身边站着助手${assi_name}。`);
      await era.waitAnyKey();
    }
  }

  return 1;
}

module.exports = {
  pritrain_message,
  pritrain_message_clothed,
  pritrain_message_noclothes,
};
