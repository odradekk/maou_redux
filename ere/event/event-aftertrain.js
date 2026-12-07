/**
 * @file 调教后自主行为检查。
 *
 * 移植说明（有意偏离）：
 *   - **CHARADEAD_CHECK 的 `BASE:0 = -1` 落到 0**：引擎自动钳制 base
 *     （小于 0 时重置为 0，大于 maxbase 时重置为 maxbase——
 *     `dev-guides/09-static.md:203`），ere 侧写不进 -1。**后果不是「等价」**：
 *     魔王死亡且有继任者时，旧魔王的身体留在场上，角色信息展示
 *     对 `BASE:0 < 0` 显示 ★死亡★，ere 只能落到「体力 0」那一档的
 *     ★濒死★。后续判死全部走 `< 1`，所以除显示档位外的行为不受影响。
 *     写入仍写 -1，钳制是引擎的行为。
 *   - TEMP / TEMPMAOU 是从未被赋值的死变量：`IF !TEMP || ...` 恒走第一支，
 *     ELSEIF 的叙事不可达，不构造。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_item = require('#/era-utils/era-item');
const { begin, STATE } = require('#/system/flow/game-state');
const era_flag = require('#/era-utils/era-flag');
const era_exflag = require('#/era-utils/era-exflag');
// maou_kouho 的真身（ere/event/event-nextday.js）——另一处调用点正是
// 本文件的 charadead_check，ere 侧此前只有 EVENTEND 的魔王倒下分支
// 引用它
const { maou_kouho } = require('#/event/event-nextday');
const { self_kojo } = require('#/kojo/kojo-system');
const { self_call } = require('#/kojo/kojo-text');
const { chara_callname } = require('#/utils/callname-utils');
const { palam_settled } = require('#/data/palam-level-const');

/**
 * leftover_q 是跨函数全局。AFTERTRAIN 自慰检查写，SELF_KOJO（K2 等）读
 * （调教后自慰口上里 Q == 1 助手 / Q == 2 野狗）。
 */
let leftover_q = 0;
/**
 * leftover_s 是跨函数全局。AFTERTRAIN 性交检查写次数，SELF_KOJO 的
 * 调教后性交支读 `s`。
 */
let leftover_s = 0;
/**
 * leftover_masturbation_count 是跨函数全局。AFTERTRAIN 自慰检查写自慰次数，
 * SELF_KOJO 的调教后自慰支读（口上里的「N 回分量的精液」等）。
 */
let leftover_masturbation_count = 0;
/**
 * leftover_sale 在出售链是卖出价。SELL_CHARA 写完再调 SELF_KOJO。
 */
let leftover_sale = 0;

/**
 * SELF_KOJO 读的妄想对象（AFTERTRAIN 自慰检查的妄想对象：0 主人 / 1 助手 / 2 野狗）。
 * @returns {number}
 */
function peek_aftertrain_q() {
  return leftover_q;
}

/**
 * SELF_KOJO 读的性交次数。
 * @returns {number}
 */
function peek_aftertrain_s() {
  return leftover_s;
}

/**
 * SELF_KOJO 读的自慰次数。
 * @returns {number}
 */
function peek_masturbation_count() {
  return leftover_masturbation_count;
}

/**
 * SELF_KOJO 出售支读的卖出价。
 * @returns {number}
 */
function peek_sale_price() {
  return leftover_sale;
}

/**
 * 写入出售口上要读的卖出价。
 * @param {number} v
 */
function remember_sale_price(v) {
  leftover_sale = v;
}

/**
 * AFTERTRAIN 性交检查未跑时，测试写入性交回数。
 * @param {number} v
 */
function remember_aftertrain_s(v) {
  leftover_s = v;
}

/**
 * 获取角色称呼（callname:${id}:-1）
 * @param {number} cid
 * @returns {string}
 */
function chara_name(cid) {
  return chara_callname(cid);
}

/** GETCHARA(n) 的等价物：在场返回角色号（= cid，#21 扁平化），不在场 -1 */
function get_chara(no) {
  return era.getAddedCharacters().includes(no) ? no : -1;
}

/**
 * charadead_check：调教后死亡检查。
 *
 * 返回值：0 = 存活（或濒死自动结束）；1 = 目标已死（调用方跳过 SELF_CHECK，
 * 死亡删除分支接管）。尾行还有一个第二返回值，它是死变量、没有读者，
 * ere 侧只回数值结果。
 *
 * TEMP / TEMPMAOU 是从未被赋值的死变量：`!TEMP || ...` 恒走第一支
 * （目标名 + 「死掉了……」），ELSEIF 的「身体死掉了/苏醒了」叙事
 * 不可达，不构造。
 *
 * BASE:0 = -1 的写：引擎自动把 base 钳到 0~maxbase（`dev-guides/09-static.md:203`
 * ——小于 0 重置为 0），写入落盘即 0。**这不是等价替换**：角色信息展示
 * 对 `BASE:0 < 0` 显示 ★死亡★，ere 只剩 ★濒死★（文件头「移植说明」有
 * 完整说明）。判死全部走 `< 1`，除显示档位外的行为不受影响；写入仍写
 * -1。
 *
 * @returns {Promise<number|string>} 0/1；魔王倒下且无继任时返回 STATE.TITLE
 *   （回标题的转场目标）
 */
async function charadead_check() {
  const target = era_flag.target;
  // 菲娅线推进（EX_FLAG:2807 落在 160-169 段且调教对象是菲娅 → 170）
  const route = era_exflag.route_35;
  if (route >= 160 && route < 170 && target === get_chara(35)) {
    era_exflag.route_35 = 170;
  }

  // 生きてるなら問題ナシ（BASE:0 = 目标的体力）
  if ((EraChara.get(target).base.get(0) || 0) > 0) {
    return 0;
  }

  // 瀕死時に調教を自動終了（FLAG:35 = 濒死自动结束开关，
  // event-comend.js 同一变量）：体力钳到 1 后按存活返回
  if (era_flag.auto_end_train_when_dying) {
    if ((EraChara.get(target).base.get(0) || 0) < 1) {
      EraChara.get(target).base.set(0, 1);
    }
    return 0;
  }

  // mowangsiwang（TARGET == 0 = 魔王自己倒下）
  if (target === 0) {
    if (!era_exflag.next_maou) {
      // 无继任（EX_FLAG:3 = 0）：GAMEOVER + INPUT + 回标题。转场是返回值
      // （#852，原先是 era.quit() 抛异常）——之后的死亡口上/死亡旗整段
      // 不可达，转场目标由 EVENTEND 处理器原样上抛
      era.drawLine({ content: 'GAMEOVER' });
      await era.input();
      return begin(STATE.TITLE);
    } else {
      // 继任候补的确定（净效果 = 最后一个持 EX_TALENT:3 的角色，
      // event-nextday.js 的 JSDoc 有证明）
      maou_kouho();
      era.drawLine({ content: 'GAMEOVER' });
      era.drawLine();
      await era.waitAnyKey(); // PRINTW
      era.drawLine();
      await era.waitAnyKey();
      era.drawLine();
      await era.waitAnyKey();
      era.drawLine({ content: '@@@@@@@@' });
      await era.waitAnyKey();
      const successor = era_exflag.next_maou;
      const successor_name = chara_name(successor);
      // 四分支叙事（称呼读 callname:${id}:-1，#5 决议）
      if (
        successor !== get_chara(17) &&
        (successor === era_flag.player || successor === era_flag.assi)
      ) {
        // 分支一：候补是调教者或助手（旁观的旧身体）
        era.print('你猛的醒了过来、看见了倒在了自己身旁的原本属于自己的身体');
        await era.waitAnyKey();
        era.print('你似乎明白了什么……');
        await era.waitAnyKey();
        era.print(`从一旁的巨大镜子中映出的是${successor_name}的身影……`);
        await era.waitAnyKey();
        era.print(`「果然…${self_call(successor)}……死了呢」`);
        await era.waitAnyKey();
      } else if (
        successor !== get_chara(17) &&
        successor !== era_flag.player &&
        successor !== era_flag.assi
      ) {
        // 分支二：候补另有其人（似曾相识的房间）
        era.print('你猛的醒了过来、看着这似曾相识的房间……');
        await era.waitAnyKey();
        era.print('你似乎明白了什么……');
        await era.waitAnyKey();
        era.print(`从一旁的镜子中映出的是${successor_name}的身影……`);
        await era.waitAnyKey();
        era.print(`「果然…${self_call(successor)}……死了呢」`);
        await era.waitAnyKey();
      } else if (
        successor === get_chara(17) &&
        (successor === era_flag.player || successor === era_flag.assi)
      ) {
        // 分支三：候补是 17 号且在身旁
        era.print(`${successor_name}看着倒在眼前的东西……`);
        await era.waitAnyKey();
        era.print('心中有些怅然若失……');
        await era.waitAnyKey();
        era.print(
          `但很快、${successor_name}似乎感受到了什么似的、眼中闪过了一丝光芒`,
        );
        await era.waitAnyKey();
        era.print(`==============${successor_name}成为魔王了==============`);
        await era.waitAnyKey();
      } else if (
        successor === get_chara(17) &&
        (successor !== era_flag.player || successor !== era_flag.assi)
      ) {
        // 分支四：候补是 17 号且不在身旁（|| 写法——17 号已在前
        // 一支被 (==PLAYER || ==ASSI) 挡过，这里的 OR 与 AND 同效）
        era.print(`${successor_name}突然像丢了魂似的瘫坐在地上……`);
        await era.waitAnyKey();
        era.print(
          `但很快、${successor_name}似乎感受到了什么似的、眼中闪过了一丝光芒`,
        );
        await era.waitAnyKey();
        era.print(`==============${successor_name}成为魔王了==============`);
        await era.waitAnyKey();
      }
    }
  }

  // 死亡時口上（TFLAG:13 = 999 的事件码；EVENTEND 尚在调教期，
  // tflag 表开着——self_check 的同款调法）
  era_tflag.set(13, 999);
  await self_kojo();
  era.drawLine();
  era.println(); // PRINTL（空行）
  // TEMP 恒 0 → 恒走第一支（ELSEIF 不可达，见 JSDoc）
  era.print(`${chara_name(target)}死掉了……`);
  era.println(); // 空行：GAMEOVER 横幅与后文隔开
  era.drawLine();
  // BASE:0 = -1（引擎把 base 钳到 0，★死亡★ 显示不出来——见文件头
  // 「移植说明」的这处偏离；写入仍保留 -1 的意图）
  EraChara.get(target).base.set(0, -1);

  // FLAG:1000–1099 = 预设 1–100 的苏生标记（-2 = 已死）。苏生会重新
  // 创建预设角色，无法恢复后代本人，因此只登记该范围内的固定角色 ID。
  if (target >= 1 && target <= 100) {
    era_flag.set(target + 999, -2);
  }

  // キャラの殺害回数に加算
  era_flag.kill_count += 1;

  // 殺した人数が3人以上で、【威圧感】が付く（TALENT:93）
  if (era_flag.kill_count >= 3 && !EraChara.get(0).talent.get(93)) {
    era.print(`${chara_name(0)}掌握了【${era.get('talentname:93') ?? ''}】。`);
    await era.waitAnyKey(); // 等待确认
    EraChara.get(0).talent.set(93, 1);
  }

  return 1; // RETURN 1, TEMP（TEMP 无读者，见 JSDoc）
}

/**
 * aftertrain_sex_check：调教后通常性交检查
 * @returns {Promise<number>} 执行回数或 0
 */
async function aftertrain_sex_check() {
  leftover_s = 0;
  const target = era_flag.target;
  if (target < 0) return 0;
  if (EraChara.get(target).talent.get(135)) return 0; // 未成熟
  if (
    !EraChara.get(target).talent.get(85) &&
    !EraChara.get(target).talent.get(76)
  )
    return 0; // 爱慕 / 淫乱
  if ((EraChara.get(target).exp.get(5) || 0) < 30) return 0; // 性交经验 >= 30
  if (
    EraChara.get(target).talent.get(0) ||
    EraChara.get(target).talent.get(122)
  )
    return 0; // 处女 / 男性

  // 贞操带 / 贞操封印
  if (
    (EraChara.get(target).cflag.get(42) || 0) === 79 &&
    (EraChara.get(target).cflag.get(40) || 0) & 64
  ) {
    return 0;
  }
  if (EraChara.get(target).cflag.get(273)) return 0;

  // 主人为男性或扶她
  if (!EraChara.get(0).talent.get(122) && !EraChara.get(0).talent.get(121))
    return 0;
  if ((EraChara.get(target).base.get(0) || 0) < 500) return 0; // 濒死

  let s = 0;
  const abl2 = EraChara.get(target).abl.get(2) || 0; // V感觉
  if (abl2 === 4) s += 1;
  else if (abl2 === 5) s += 2;
  else if (abl2 >= 6) s += 3;

  const abl30 = EraChara.get(target).abl.get(30) || 0; // 性交中毒
  if (abl30 > 0) s += Math.floor(abl30 / 2) + 1;

  if (s <= 0) return 0;

  const abl11 = EraChara.get(target).abl.get(11) || 0; // 欲望
  const abl16 = EraChara.get(target).abl.get(16) || 0; // 侍奉精神
  const palam5 = palam_settled(target, 5); // 欲情（结算后的值）
  const palamlv3 = 3000;
  const palamlv4 = 10000;

  if (abl11 >= 5 && abl16 >= 5 && palam5 >= palamlv4) s += 2;
  if (abl11 === 4 && abl16 >= 4 && palam5 >= palamlv4) s += 1;
  // ABL:5 的分支已删：那一格没有名字条目，也没有升格途径（ablup5 不接入
  // 分发，它自己的上限也停在 5），`>= 6` 恒不成立，从未加过分（ADR-0008）。
  if (abl11 >= 4 && abl2 >= 3 && palam5 >= palamlv3) s += 1;

  if (EraChara.get(target).talent.get(85)) s += 1; // 爱慕
  if (EraChara.get(target).talent.get(76)) s += 1; // 淫乱
  if (EraChara.get(target).talent.get(75)) s += 2; // 性爱狂

  if (EraChara.get(target).talent.get(70))
    s += 1; // 接受快感
  else if (EraChara.get(target).talent.get(71)) s -= 2; // 否定快感

  if (s <= 0) return 0;

  const target_name = chara_name(target);
  const master_name = chara_name(0);

  era.drawLine();
  era.print(`${master_name}和${target_name}抑制不住无法冷却的兴奋，`);
  era.print(`回到床上做了${s}次…`);
  // 上一行已结束当前行；空源码行不产生输出，这里不补空行（#597；
  // ere 的 print 自成一行）

  // 口上事件码 TFLAG:13 = 4 后调 SELF_KOJO（在私处经验播报之前）
  leftover_s = s;
  era_tflag.set(13, 4);
  await self_kojo();
  era.print(`V经验＋${s}`);
  era.print(`性交经验＋${s}`);
  era.print(`快V点数＋${s * 200}`);
  era.print(`恭顺点数＋${s * 100}`);
  era.print(`欲情点数＋${s * 250}`);
  await era.waitAnyKey();

  EraChara.get(target).exp.set(0, EraChara.get(target).exp.get(0) + s);
  EraChara.get(target).exp.set(5, EraChara.get(target).exp.get(5) + s);
  EraChara.get(target).jewel.add(1, s * 200);
  EraChara.get(target).jewel.add(4, s * 100);
  EraChara.get(target).jewel.add(5, s * 250);

  const abl10 = EraChara.get(target).abl.get(10) || 0; // 顺从
  if (abl10 + abl2 + abl16 >= 13) {
    era.print(`${target_name}在依依不舍地拉着${master_name}的袖子，`);
    await era.waitAnyKey();
    era.print(`但${master_name}抖开了那只手，离开房间。`);
    await era.waitAnyKey();
  }

  return 1;
}

/**
 * aftertrain_analsex_check：调教后肛门性交检查
 * @returns {Promise<number>}
 */
async function aftertrain_analsex_check() {
  const target = era_flag.target;
  if (target < 0) return 0;
  if (
    !EraChara.get(target).talent.get(85) &&
    !EraChara.get(target).talent.get(76)
  )
    return 0;
  if ((EraChara.get(target).exp.get(5) || 0) < 30) return 0;
  if (!EraChara.get(0).talent.get(122) && !EraChara.get(0).talent.get(121))
    return 0;
  if ((EraChara.get(target).base.get(0) || 0) < 500) return 0;

  let s = 0;
  const abl3 = EraChara.get(target).abl.get(3) || 0; // A感觉
  if (abl3 === 4) s += 1;
  else if (abl3 === 5) s += 2;
  else if (abl3 >= 6) s += 3;

  const abl30 = EraChara.get(target).abl.get(30) || 0;
  if (abl30 > 0) s += Math.floor(abl30 / 2) + 1;

  if (s <= 0) return 0;

  const abl11 = EraChara.get(target).abl.get(11) || 0;
  const abl16 = EraChara.get(target).abl.get(16) || 0;
  const palam5 = palam_settled(target, 5); // 欲情（结算后的值）
  const palamlv3 = 3000;
  const palamlv4 = 10000;

  if (abl11 >= 5 && abl16 >= 5 && palam5 >= palamlv4) s += 2;
  if (abl11 === 4 && abl16 >= 4 && palam5 >= palamlv4) s += 1;
  // ABL:5 的分支已删：那一格没有名字条目，也没有升格途径（ablup5 不接入
  // 分发，它自己的上限也停在 5），`>= 6` 恒不成立，从未加过分（ADR-0008）。
  if (
    abl11 >= 4 &&
    (EraChara.get(target).abl.get(2) || 0) >= 3 &&
    palam5 >= palamlv3
  )
    s += 1;

  if (EraChara.get(target).talent.get(85)) s += 1;
  if (EraChara.get(target).talent.get(76)) s += 1;
  if (EraChara.get(target).talent.get(75)) s += 2;

  if (EraChara.get(target).talent.get(70)) s += 1;
  else if (EraChara.get(target).talent.get(71)) s -= 2;

  if (s <= 0) return 0;

  const target_name = chara_name(target);
  const master_name = chara_name(0);

  era.drawLine();
  era.print(`${master_name}和${target_name}抑制不住无法冷却的兴奋，`);
  era.print(`回到床上做了${s}次…`);
  // （空源码行不产生输出）：上一行的 PRINTFORML
  // 已结束那一行，这里不补空行（#597，与
  // 通常性交检查同源）

  era.print(`A经验＋${s}`);
  era.print(`性交经验＋${s}`);
  era.print(`快A点数＋${s * 200}`);
  era.print(`恭顺点数＋${s * 100}`);
  era.print(`欲情点数＋${s * 250}`);
  await era.waitAnyKey();

  EraChara.get(target).exp.set(1, EraChara.get(target).exp.get(1) + s);
  EraChara.get(target).exp.set(5, EraChara.get(target).exp.get(5) + s);
  EraChara.get(target).jewel.add(2, s * 200);
  EraChara.get(target).jewel.add(4, s * 100);
  EraChara.get(target).jewel.add(5, s * 250);

  const abl10 = EraChara.get(target).abl.get(10) || 0;
  if (abl10 + abl3 + abl16 >= 13) {
    era.print(`${target_name}在依依不舍地拉着${master_name}的袖子，`);
    await era.waitAnyKey();
    era.print(`但${master_name}抖开了那只手，离开房间…`);
    await era.waitAnyKey();
  }

  return 1;
}

/**
 * aftertrain_lesbiansex_check：百合中毒百合检查
 * @param {number} sex_result 之前的性交返回值 S
 * @returns {Promise<number>}
 */
async function aftertrain_lesbiansex_check(sex_result = 0) {
  const target = era_flag.target;
  const assi = era_flag.assi;
  if (target < 0 || assi < 0) return 0;
  if (
    EraChara.get(target).talent.get(122) ||
    EraChara.get(assi).talent.get(122)
  )
    return 0;

  const abl22 = EraChara.get(target).abl.get(22) || 0; // 百合气质
  const abl0 = EraChara.get(target).abl.get(0) || 0; // C感觉
  const abl10 = EraChara.get(target).abl.get(10) || 0; // 顺从
  const abl11 = EraChara.get(target).abl.get(11) || 0; // 欲望
  if (abl22 < 2 || abl0 < 3 || abl10 < 2 || abl11 < 2) return 0;

  const target_les_addict = EraChara.get(target).abl.get(33) || 0;
  const assi_les_addict = EraChara.get(assi).abl.get(33) || 0;
  if (target_les_addict === 0 && assi_les_addict === 0) return 0;

  if ((EraChara.get(target).base.get(0) || 0) < 500) return 0;

  let n = 0;
  if (target_les_addict === 1) n += 1;
  else if (target_les_addict === 2) n += 2;
  else if (target_les_addict === 3) n += 3;
  else if (target_les_addict === 4) n += 5;
  else if (target_les_addict === 5) n += 7;
  else if (target_les_addict >= 6) n += 9;

  if (assi_les_addict === 1) n += 1;
  else if (assi_les_addict === 2) n += 2;
  else if (assi_les_addict === 3) n += 5;
  else if (assi_les_addict === 4) n += 8;
  else if (assi_les_addict === 5) n += 13;
  else if (assi_les_addict >= 6) n += 18;

  if (n <= 0) return 0;

  const palam5 = palam_settled(target, 5); // 欲情（结算后的值）
  const palamlv3 = 3000;
  if (abl22 >= 5 && palam5 >= palamlv3) n += 1;
  if ((EraChara.get(assi).abl.get(22) || 0) >= 3 && palam5 >= palamlv3) n += 1;
  // ABL:5 的分支已删：那一格没有名字条目，也没有升格途径（ablup5 不接入
  // 分发，它自己的上限也停在 5），`>= 6` 恒不成立，从未加过分（ADR-0008）。
  if (
    abl11 >= 4 &&
    (EraChara.get(target).abl.get(2) || 0) >= 3 &&
    palam5 >= palamlv3
  )
    n += 1;

  // 相性
  const relation = EraChara.get(target).relation_to(assi) || 0;
  if (relation > 0) {
    n = Math.floor((n * relation) / 100);
  }

  if (EraChara.get(target).talent.get(24)) n -= 1; // 保守的
  if (EraChara.get(assi).talent.get(24)) n -= 1;
  if (EraChara.get(target).talent.get(27)) n -= 1; // 戒备森严
  if (EraChara.get(assi).talent.get(27)) n -= 1;

  if (EraChara.get(target).talent.get(81)) n += 2; // 双性恋
  if (EraChara.get(assi).talent.get(81)) n += 2;
  if (EraChara.get(target).talent.get(76)) n += 1; // 淫乱
  if (EraChara.get(assi).talent.get(76)) n += 1;

  if (EraChara.get(target).talent.get(70)) n += 1;
  else if (EraChara.get(target).talent.get(71)) n -= 2;

  if (EraChara.get(assi).talent.get(70)) n += 1;
  else if (EraChara.get(assi).talent.get(71)) n -= 2;

  if (n <= 0) return 0;

  const target_name = chara_name(target);
  const assi_name = chara_name(assi);
  const master_name = chara_name(0);

  if (sex_result === 1) {
    era.drawLine();
    era.print(`${master_name}出去之后，`);
  } else {
    era.print('调教结束之后，');
  }
  era.print(`${target_name}和${assi_name}好像又百合PLAY了${n}回。`);
  await era.waitAnyKey();

  // TFLAG:13 = 2; CALL SELF_KOJO
  era_tflag.set(13, 2);
  await self_kojo();

  const exp2_add = Math.floor((n * 100 * abl10) / 500);
  era.print(`百合经验＋${n * 20}`);
  if (exp2_add > 0) {
    era.print(`绝顶经验＋${exp2_add}`);
  }
  era.print(`快C点数＋${n * 100 * abl10}`);
  era.print(`欲情点数＋${n * 200}`);

  EraChara.get(target).exp.set(40, EraChara.get(target).exp.get(40) + n * 20);
  EraChara.get(target).exp.set(2, EraChara.get(target).exp.get(2) + exp2_add);
  EraChara.get(target).jewel.add(0, n * 100 * abl10);
  EraChara.get(target).jewel.add(5, n * 200);

  const abl12 = EraChara.get(target).abl.get(12) || 0; // 技巧
  const abl16 = EraChara.get(target).abl.get(16) || 0; // 侍奉精神
  if (EraChara.get(assi).talent.get(121)) {
    // 助手是扶她
    era.print(`精液经验＋${n}`);
    era.print(`屈服点数＋${n * 100 * (abl12 + abl16)}`);
    era.print(`习得点数＋${n * 100 * (abl12 + abl16)}`);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + n);
    EraChara.get(target).jewel.add(6, n * 100 * (abl12 + abl16));
    EraChara.get(target).jewel.add(7, n * 100 * (abl12 + abl16));
  } else {
    era.print(`屈服点数＋${n * 50 * (abl12 + abl16)}`);
    era.print(`习得点数＋${n * 50 * (abl12 + abl16)}`);
    EraChara.get(target).jewel.add(6, n * 50 * (abl12 + abl16));
    EraChara.get(target).jewel.add(7, n * 50 * (abl12 + abl16));
  }

  if (EraChara.get(assi).talent.get(83)) {
    // 助手抖S
    era.print(`苦痛快乐经验＋${n}`);
    const abl21 = EraChara.get(target).abl.get(21) || 0;
    if (n * 100 * abl21 > 0) {
      era.print(`苦痛点数＋${n * 100 * abl21}`);
    }
    EraChara.get(target).jewel.add(9, n * 100 * abl21);
    EraChara.get(target).exp.set(30, EraChara.get(target).exp.get(30) + n);
  }

  if (EraChara.get(target).talent.get(121)) {
    // 目标是扶她
    era.print(`射精经验＋${n}`);
    era.print(`耻情点数＋${n * 100}`);
    EraChara.get(target).exp.set(3, EraChara.get(target).exp.get(3) + n);
    EraChara.get(target).jewel.add(8, n * 100);
  }

  if (
    EraChara.get(target).talent.get(121) &&
    EraChara.get(assi).talent.get(121) &&
    abl16 >= 3 &&
    (EraChara.get(target).abl.get(32) || 0) >= 3
  ) {
    era.print(`${assi_name}和${target_name}`);
    if (era_flag.time === 0) {
      era.print('从早到晚都在吮吸着彼此的阴茎。');
    } else {
      era.print('整晚都在吮吸着彼此的阴茎。');
    }
    await era.waitAnyKey();

    era.print(`射精经验＋${n}`);
    era.print(`精液经验＋${n}`);
    era.print(`侍奉快乐经验＋${n}`);
    era.print(`口交经验＋${n}`);
    era.print(`欲情点数＋${n * 100}`);
    era.print(`屈服点数＋${n * 100}`);
    era.print(`耻情点数＋${n * 100}`);

    EraChara.get(target).exp.set(3, EraChara.get(target).exp.get(3) + n);
    EraChara.get(target).exp.set(20, EraChara.get(target).exp.get(20) + n);
    EraChara.get(target).exp.set(21, EraChara.get(target).exp.get(21) + n);
    EraChara.get(target).exp.set(22, EraChara.get(target).exp.get(22) + n);
    EraChara.get(target).jewel.add(5, n * 100);
    EraChara.get(target).jewel.add(6, n * 100);
    EraChara.get(target).jewel.add(8, n * 100);
  }

  return 1;
}

/**
 * aftertrain_masturbation_check：自慰检查
 * @param {number} sex_result S
 * @param {number} les_result N
 * @param {(n: number) => number} [rand]
 * @returns {Promise<number>}
 */
async function aftertrain_masturbation_check(
  sex_result = 0,
  les_result = 0,
  rand = (n) => Math.floor(Math.random() * n),
) {
  const target = era_flag.target;
  const assi = era_flag.assi;
  if (target < 0) return 0;
  if (
    (EraChara.get(target).abl.get(0) || 0) < 3 ||
    (EraChara.get(target).abl.get(11) || 0) < 2
  )
    return 0;
  if (EraChara.get(target).talent.get(150)) return 0; // 从不自慰
  if ((EraChara.get(target).base.get(0) || 0) < 500) return 0;

  let a = 0;
  leftover_q = 0;
  const abl31 = EraChara.get(target).abl.get(31) || 0; // 自慰中毒
  if (abl31 === 1) a += 1;
  else if (abl31 === 2) a += 2;
  else if (abl31 === 3) a += 4;
  else if (abl31 === 4) a += 6;
  else if (abl31 === 5) a += 9;
  else if (abl31 >= 6) a += 14;

  const abl11 = EraChara.get(target).abl.get(11) || 0;
  const palam5 = palam_settled(target, 5); // 欲情（结算后的值）
  const palamlv3 = 3000;
  const palamlv4 = 10000;

  if (EraChara.get(target).talent.get(60) && abl11 >= 3 && palam5 >= palamlv3)
    a += 1;
  if (assi >= 0) {
    if (EraChara.get(assi).talent.get(118) && abl11 >= 4 && palam5 >= palamlv3)
      a += 1;
  }

  const abl17 = EraChara.get(target).abl.get(17) || 0;
  if (abl11 >= 5 && abl17 >= 4 && palam5 >= palamlv4) a += 1;
  if (abl11 >= 4 && abl17 >= 3 && palam5 >= palamlv4) a += 1;

  if (a <= 0) return 0;
  if (EraChara.get(target).talent.get(74)) a = Math.floor(a * 1.5);
  if (assi >= 0 && EraChara.get(assi).talent.get(118)) a = Math.floor(a * 1.2);

  if (EraChara.get(target).talent.get(17)) a += 1;
  if (EraChara.get(target).talent.get(33)) a += 1;

  if (EraChara.get(target).talent.get(15)) a -= 1;
  if (EraChara.get(target).talent.get(20)) a -= 1;
  if (EraChara.get(target).talent.get(32)) a -= 1;

  if (EraChara.get(target).talent.get(70)) a += 1;
  else if (EraChara.get(target).talent.get(71)) a -= 2;

  if (EraChara.get(target).talent.get(76)) a += 1;
  if (a <= 0) return 0;

  const target_name = chara_name(target);
  const assi_name = assi >= 0 ? chara_name(assi) : '';
  const master_name = chara_name(0);

  era.drawLine();
  let prefix = '调教结束之后，';
  if (les_result === 1) prefix = `${assi_name}出去之后，`;
  else if (sex_result === 1) prefix = `${master_name}出去之后，`;

  let q = 0;
  const abl22 = EraChara.get(target).abl.get(22) || 0;
  const abl39 = EraChara.get(target).abl.get(39) || 0;

  if (
    !EraChara.get(target).talent.get(85) &&
    les_result === 1 &&
    abl22 > rand(5)
  ) {
    era.print(
      `${target_name}在${prefix}好像一边想着${assi_name}，一边自慰了${a}次。`,
    );
    q = 1;
  } else if (
    !EraChara.get(target).talent.get(85) &&
    abl39 > rand(5) &&
    (era_item.stray_dog.count || 0) > 0
  ) {
    era.print(
      `${target_name}在${prefix}好像一边妄想着与野狗交配，一边自慰了${a}次。`,
    );
    q = 2;
  } else {
    era.print(
      `${target_name}在${prefix}好像一边想着${master_name}，一边自慰了${a}次。`,
    );
    q = 0;
  }

  leftover_masturbation_count = a;
  // TFLAG:13 = 1; CALL SELF_KOJO
  leftover_q = q;
  era_tflag.set(13, 1);
  await self_kojo(undefined, q);
  era.print(`自慰经验＋${a}`);
  EraChara.get(target).exp.set(10, EraChara.get(target).exp.get(10) + a);

  if (EraChara.get(target).talent.get(122)) {
    era.print(`阴茎点数＋${a * 500}`);
  } else {
    era.print(`快C点数＋${a * 500}`);
  }
  era.print(`恭顺点数＋${a * 100}`);
  era.print(`欲情点数＋${a * 250}`);
  await era.waitAnyKey();

  EraChara.get(target).jewel.add(0, a * 500);
  EraChara.get(target).jewel.add(4, a * 100);
  EraChara.get(target).jewel.add(5, a * 250);

  const abl10 = EraChara.get(target).abl.get(10) || 0;
  const abl21 = EraChara.get(target).abl.get(21) || 0;
  if (abl10 + abl17 + abl21 >= 10 && era_flag.time === 0) {
    era.print(`在那之后${target_name}来报告了。`);
    era.print(`耻情点数＋${a * 200}`);
    EraChara.get(target).jewel.add(8, a * 200);
  }

  if ((abl10 >= 5 || abl11 >= 5) && q === 0) {
    era.print(`无论自慰了多少次，也无法填满对${master_name}的欲望。`);
    await era.waitAnyKey();
  } else if (
    (abl11 >= 5 || (EraChara.get(target).abl.get(33) || 0) >= 3) &&
    q === 1
  ) {
    era.print(`无论自慰了多少次，也无法填满对${assi_name}的欲望。`);
    await era.waitAnyKey();
  } else if ((abl11 >= 5 || abl39 >= 3) && q === 2) {
    era.print('无论自慰了多少次，也无法填满对兽交的欲望。');
    await era.waitAnyKey();
  }

  return 1;
}

/**
 * aftertrain_beastsex_check：兽奸检查
 * @returns {Promise<number>}
 */
async function aftertrain_beastsex_check() {
  const target = era_flag.target;
  if (target < 0) return 0;
  if (EraChara.get(target).talent.get(135)) return 0; // 未成熟
  if ((EraChara.get(target).exp.get(56) || 0) < 50) return 0; // 兽奸经验 >= 50
  if (
    EraChara.get(target).talent.get(0) ||
    EraChara.get(target).talent.get(122)
  )
    return 0; // 处女 / 男性

  if (
    (EraChara.get(target).cflag.get(42) || 0) === 79 &&
    (EraChara.get(target).cflag.get(40) || 0) & 64
  ) {
    return 0;
  }
  if (EraChara.get(target).cflag.get(273)) return 0;
  if ((era_item.stray_dog.count || 0) === 0) return 0;
  if ((EraChara.get(target).base.get(0) || 0) < 500) return 0;

  let b = 0;
  const abl39 = EraChara.get(target).abl.get(39) || 0; // 兽奸中毒
  if (abl39 === 0) b -= 2;
  else if (abl39 === 1) b -= 1;
  else if (abl39 === 2) b += 0;
  else if (abl39 === 3) b += 1;
  else if (abl39 === 4) b += 2;
  else if (abl39 === 5) b += 3;
  else if (abl39 >= 6) b += 4;

  const abl11 = EraChara.get(target).abl.get(11) || 0;
  const abl17 = EraChara.get(target).abl.get(17) || 0;
  const palam5 = palam_settled(target, 5); // 欲情（结算后的值）
  const palamlv3 = 3000;
  const palamlv4 = 10000;

  if (EraChara.get(target).talent.get(124) && abl11 >= 3 && palam5 >= palamlv3)
    b += 1;
  if (abl11 >= 5 && abl17 >= 4 && palam5 >= palamlv4) b += 1;
  if (abl11 >= 4 && abl17 >= 3 && palam5 >= palamlv4) b += 1;

  if (EraChara.get(target).talent.get(136)) b += 2; // 牝犬

  if (b <= 0) return 0;

  if (EraChara.get(target).talent.get(17)) b += 1;
  if (EraChara.get(target).talent.get(33)) b += 1;
  if (EraChara.get(target).talent.get(124)) b += 1;

  if (EraChara.get(target).talent.get(15)) b -= 1;
  if (EraChara.get(target).talent.get(20)) b -= 1;
  if (EraChara.get(target).talent.get(32)) b -= 1;
  if (
    EraChara.get(target).talent.get(62) &&
    !EraChara.get(target).talent.get(64)
  )
    b -= 2;

  if (EraChara.get(target).talent.get(70)) b += 1;
  else if (EraChara.get(target).talent.get(71)) b -= 2;

  if (EraChara.get(target).talent.get(76)) b += 1;

  if (EraChara.get(target).talent.get(136)) b = Math.floor(b * 1.5);

  if (b <= 0) return 0;

  const target_name = chara_name(target);

  era.drawLine();
  era.print(`之后，${target_name}悄悄地去了饲养狗的狗舍，进行了${b}次交配。`);

  era.print(`兽奸经验＋${b}`);
  era.print(`绝顶经验＋${b}`);
  era.print(`性交经验＋${b}`);
  EraChara.get(target).exp.set(56, EraChara.get(target).exp.get(56) + b);
  EraChara.get(target).exp.set(0, EraChara.get(target).exp.get(0) + b);
  EraChara.get(target).exp.set(5, EraChara.get(target).exp.get(5) + b);

  era.print(`快V点数＋${b * 200}`);
  era.print(`屈服点数＋${b * 300}`);
  era.print(`耻情点数＋${b * 200}`);
  await era.waitAnyKey();

  EraChara.get(target).jewel.add(1, b * 200);
  EraChara.get(target).jewel.add(6, b * 300);
  EraChara.get(target).jewel.add(8, b * 200);

  const abl10 = EraChara.get(target).abl.get(10) || 0;
  const abl21 = EraChara.get(target).abl.get(21) || 0;
  if (abl10 + abl17 + abl21 >= 12 && era_flag.time === 0) {
    const tail = EraChara.get(target).talent.get(124) ? '摇着尾巴，' : '';
    era.print(`在那之后${target_name}${tail}来报告了。`);
    era.print(`耻情点数＋${b * 200}`);
    // 二次累加与显示同按兽奸回数 B（#270：曾用自慰回数残留，显示与实得不符）
    EraChara.get(target).jewel.add(8, b * 200);
  }

  return 1;
}

/**
 * self_check：调教后行为检查
 * @param {(n: number) => number} [rand]
 * @returns {Promise<number>}
 */
async function self_check(rand) {
  // 逆レイプ関連のもの
  if (EraChara.get(0).cflag.get(61)) {
    EraChara.get(0).cflag.set(61, 0);
  }

  const target = era_flag.target;
  if (target < 0) return 0;

  // 失神中に調教終了したらスルー
  if ((era_tflag.get(899) || 0) >= 1) {
    return 0;
  }

  // 調教後の性交渉チェック
  let s = 0;
  const abl2 = EraChara.get(target).abl.get(2) || 0; // V感觉
  const abl3 = EraChara.get(target).abl.get(3) || 0; // A感觉
  const is_male = EraChara.get(target).talent.get(122);
  const is_virgin = EraChara.get(target).talent.get(0);

  if (is_male || (!is_male && abl2 < abl3) || (is_virgin && abl3 >= 3)) {
    s = await aftertrain_analsex_check();
  } else {
    s = await aftertrain_sex_check();
  }

  // 百合中毒によるレズチェック
  const n = await aftertrain_lesbiansex_check(s);

  // 自慰中毒による自慰チェック
  await aftertrain_masturbation_check(s, n, rand);

  // 兽奸中毒による兽奸チェック
  await aftertrain_beastsex_check();

  return 0;
}

module.exports = {
  charadead_check,
  aftertrain_analsex_check,
  aftertrain_beastsex_check,
  aftertrain_lesbiansex_check,
  aftertrain_masturbation_check,
  aftertrain_sex_check,
  peek_aftertrain_q,
  peek_aftertrain_s,
  peek_masturbation_count,
  peek_sale_price,
  remember_aftertrain_s,
  remember_sale_price,
  self_check,
};
