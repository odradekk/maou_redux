/* eslint-disable no-irregular-whitespace, no-dupe-else-if */
/**
 * @file 貴公子口上 K14：EVENTTRAIN 主体 + 二回目以降 + 调教结束 +
 *       指令口上 + 兽奸/死斗场/NTR/处刑/博物馆/流放/肉便器/迎击奖惩等非调教
 *       入口（issue #245；「口上存在标志」一档随 #859 删除）。
 *
 * == 角色设定 ==
 *
 * 男角色口上（ショタっ子～若者くらい，育ちがよく礼儀正しい；愛だと忠実な
 * 僕となり執事っぽくなる）。素質 174（貴公子）→ GET_KOJO_NUM = 114 →
 * 分发 key 14。K14 是「可男可女」的口上：全篇按 TALENT:122（男）与
 * CFLAG:70 性転換済（已变性）双分档，另有 TALENT:314 == 9（魔族）组合档。
 *
 * == 已性转（CFLAG:70）的跨域读 ==
 *
 * 性転換済（male→female 改造完成标志）由据点改造流程写入
 * （CFLAG:T:70 = 1），属主 stronghold（ownership/cflag-ownership.yml
 * "70-71"）。本文件全篇在「性転換済み」分支里**只读**它（与 TALENT:122 == 0
 * 一起判「原本是男人、现已变为女性的身体」），走
 * `chara(target).stronghold.已性转` 门面（tools/facade-names.js #245 补名）。
 *
 * == 整句日文残留（两处） ==
 *
 * 一处（愛+魔族化・性転換済み・調教前から魔族分档的过场白）与另一处
 * （DUNGEON_VICTORY_K14 臆病・悲観分档台词）两句是汉化未译的整句日文残留
 * （全库 PRINT 行仅此两处超过 7 个假名的整句）。词级整句译作简体对白
 * （tools/lang-table.js #245 收录）：WORD_MAP 的整句映射把
 * 日文原句对上 JS 译文，玩家可见文本由此统一为简体。
 *
 * == 空模板骨架（与 K9 DOG_KOJO_9 相同的判定，#251 先例） ==
 *
 * kojo_message_com_14、dog_kojo_14、
 * colosseum_kojo_14、ntr_koujo_k14 与处刑
 * 六函数（EXUCUTION/MUSEUM/BANISHMENT/PUBLIC_EXUCUTION/GROTESQUE）
 * 全部是**未填写的模板骨架**——保留完整的分支状态机（各
 * SELECTCOM 与 CFLAG 计数器写入齐全），但 PRINTFORMW 均为空参数（
 * `PRINTFORMW ` 后无任何正文，合计 942 处）。这不是转换漏译——本文件
 * 角色（貴公子/K14）就是只填了开头/结束/部分特殊指令口上、其余指令留空的
 * 模板残片；未填写的 PRINTFORMW 一律保留为 `await era.printAndWait('')`
 * （与 K9 相同，逐行核对确认，不补写台词）。
 *
 * benki_koujo_k14 只有 FLAG:62 == 9（野外露出配信）的
 * 常識改変两档填了台词，其余档位留空。
 *
 * self_kojo_k14 TFLAG:13 分派各支的 PRINTFORMW 亦全空
 * （调教后自慰/百合PLAY/朝口交/调教后性交/夜袭/卖却/妊娠发觉/生产/育儿室/
 * 亲离/死亡/寿命 十二支保留状态机骨架）。
 *
 * == 未实现的功能段（相关分支不接入） ==
 *
 * - 简易助手口上（CFLAG:202 段）未实现：EVENTTRAIN 里无助手与有助手
 *   都落 k14_kojo2（二回目以降）。
 * - KOJO_MESSAGE_COM_14 无助手跳过的检查，助手调教时照常出声。
 * - EVENTTRAIN 状态机没有崩坏（TALENT:9）分档，也没有「淫乱且魔族化」
 *   的组合档：这两类角色走链上其余分档。
 *
 * 分片进度（issue #245 分片合入）：
 *   S1（95a2ef6）：EVENTTRAIN/EVENTEND/K14_KOJO2/存在标志一对
 *      （其中存在标志一对已随 #859 删除，见文件头）。
 *   S2（c6255cb）：KOJO_MESSAGE_COM_14 全篇（空模板骨架，525
 *     处空 PRINTFORMW；含穿环 SELECTCOM 87 的 piercing_state 读、P
 *     声明补写）。
 *   S3（本片）：DOG_KOJO_14/KOJO_MESSAGE_PALAMCNG_14
 *     （P1-P4/A 局部声明补写）/KOJO_MESSAGE_MARKCNG_14
 *     /SELF_KOJO_K14/DUNGEON_RYOUZYOKU_K14
 *     与 _AFTER_K14/BENKI_KOUJO_K14（填了
 *     常识改写与野外露出配信档，%SELF_CALL(A)% 转 self_call(a)）/
 *     DUNGEON_VICTORY_K14（含臆病档整句日文归一）/
 *     DUNGEON_ATTACK_K14/COLOSSEUM_KOJO_14。
 *     COM 检查的 DOG/COLOSSEUM CALL 由注释改真实调用。
 *   S4（本片）：NTR_KOUJO_K14（P 参数分档，CFLAG:650-657 旗
 *     标）+ 处刑系五入口（EXUCUTION/MUSEUM/BANISHMENT/PUBLIC_EXUCUTION/
 *     GROTESQUE，处分方式编号/500/510/520/530 分档空模板）+
 *     ENTERENEMY_KOUJO_K14（台词已填）+ GOHOUBI_REQUEST
 *     （按 CFLAG:A:504 要求奖赏分档，台词已填，%SAVESTR:A% →
 *     chara_callname(a)）+ GOHOUBI_AFTER/OSIOKI
 *     （读 TFLAG:18，choice 参数传入不使用）+ GOBI
 *     （语尾 PRINTFORM，ARG:0 分档 + 随机三选）。
 *   S5（本片）：全家族注册（key 14）+ main-loop require 接入 +
 *     gen-facade strict-list 补 kojo-k14-nobleman.js。
 *
 * 这张工单无 SELL_MATURO_K0 调用（SELF_KOJO 卖却分支为空模板，无 CALL 行）。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const era_flag = require('#/era-utils/era-flag');
const { heart, self_call, self_call_first } = require('#/kojo/kojo-text');
const { gobi_text } = require('#/data/gobi-koujo-const');
const { game } = require('#/facade/game');
const { chara_callname, chara_name } = require('#/utils/callname-utils');
const { piercing_state } = require('#/system/train/piercing-state');
const { PALAMLV } = require('#/data/palam-level-const');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo } = require('#/kojo/kojo-factory');

/**
 * EVENTTRAIN NORMAL 档：调教开始时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:174 != 1 跳过；此后按 CFLAG:201
 * 状态机推进：
 *   - 初调教（201 == 0）：男魔族（TALENT:122 && 魔族 314==9）/
 *     魔族+已性转（314==9 && CFLAG:70 && !122）/ 通常男（122）/ 已性转
 *     （CFLAG:70 && !122）四档，置 201=1；前两档另置 370=1（魔族スイッチ１），
 *     已性转档 RETURN 1（性転換済み的初调教有完整过场）。
 *   - 魔族化（201<5 && 370==0 && 魔族 && 无爱无淫乱）：仅一次，
 *     置 370=2。
 *   - NTR 再捕获（201>=1 && CFLAG:650==1）：爱/淫乱与それ以外
 *     两档，清 650=0。
 *   - 屈服刻印 Lv1/2/3：各一次，201 推进 2/3/4。
 *   - 淫乱（201<5 && 76 && !85）：201=5。
 *   - 爱（201<6 && 85）：男/已性转两档，201=6。
 *   - 爱+魔族化（314==9 && 201<8 && 85 && !76）：370==1（調教前
 *     から魔族）/370==2（調教後に魔族）/それ以外（陥落後に魔族）三档 ×
 *     男/已性转两分档，201=8。
 *   - 无崩坏（TALENT:9）分档：崩坏角色走链上其余分档（见文件头）。
 *   - 无助手（ASSI < 0）与其余（有助手，简易助手段未实现）都调
 *     k14_kojo2。
 *
 * 已性转判定统一走 `chara(target).stronghold.已性转`（CFLAG:70，见文件头）。
 */
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_callname(target); // %SAVESTR:TARGET%
  const master_name = chara_name(0); // %NAME:MASTER%（MASTER 恒角色 0）
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%
  const scf = () => self_call_first(target); // %SELF_CALL_FIRST(TARGET)%

  if ((era_flag.kojo_switch || 0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).cflag.get(201) == 0) {
    era.drawLine();

    // 男魔族
    if (
      EraChara.get(target).talent.get(122) &&
      EraChara.get(target).talent.get(314) == 9
    ) {
      await era.printAndWait(`经过多次改造后，${target_name}转生成为魔族了。`);
      await era.printAndWait(
        `${master_name}前来看看情况，就看到${target_name}一脸焦虑地烦恼着发生在自己身上的事。`,
      );
      await era.printAndWait(
        `（这种不可言喻的感觉…，啊！！这…这难道就是…暗之魔力…吗！！？）`,
      );
      await era.printAndWait(
        `「啊…魔、魔王大人…，嗯唔…！？魔…魔王…！！！不…！${sc()}是不会对你…！？啊…这…这绝对不可能…，我竟然会对你…！」`,
      );
      await era.printAndWait(
        `成为魔族了的${target_name}，想要发泄对于转生成魔族的怨恨。`,
      );
      await era.printAndWait(
        `但对于魔族之王的你的忠诚已经深刻于心，从心底感觉到无法违抗………`,
      );
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
      // 魔族スイッチ１
      EraChara.get(target).cflag.set(370, 1);
    } else if (
      EraChara.get(target).talent.get(314) == 9 &&
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 魔族（已性转）
      await era.printAndWait(
        `${target_name}经过多次改造的过程中变成了女性，之后更是转生成为了魔族。`,
      );
      await era.printAndWait(
        `${master_name}前来看看情况，就看到${target_name}一脸焦虑地烦恼着发生在自己身上的事。`,
      );
      await era.printAndWait(
        `（像这样畅快的感觉…而且总感觉…，身体里面…好像有一种奇怪的冲动…${heart(1)}）`,
      );
      await era.printAndWait(
        `「难道是受到了魔王植入的魔力所影响的么…？还是说…」`,
      );
      await era.printAndWait(
        `「啊…魔、魔王大人…，嗯唔…！？魔…魔王…！！！不…！${sc()}是不会对你…！？啊…这…这绝对不可能…，我竟然会对你…！」`,
      );
      await era.printAndWait(
        `成为魔族了的${target_name}，想要发泄对于自己完全发生转变的怨恨。`,
      );
      await era.printAndWait(
        `但对于魔族之王的你的忠诚所带来的愉快感，更胜过想要抵抗的想法………`,
      );
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
      // 魔族スイッチ１
      EraChara.get(target).cflag.set(370, 1);
    } else if (EraChara.get(target).talent.get(122)) {
      // 通常（男）
      await era.printAndWait(
        `「可…可恶啊！！！你这个肮脏的魔王！！我郑重告诉你！${sc()}是绝对不会屈服于你的…！！」`,
      );
      await era.printAndWait(`怒目圆睁的眼睛中，隐约可以窥见他内心的恐惧……`);
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み（已变性为女性）
      await era.printAndWait(
        `在${master_name}的戏弄下、${target_name}被改造成了女性的肉体了。`,
      );
      await era.printAndWait(
        `「你这个可恶的魔王…！！赶快把${sc()}的身体变回原来的样子啊！」`,
      );
      await era.printAndWait(
        `${master_name}来到了房间，${target_name}就瞪了过来并大声抗议了起来。`,
      );
      await era.printAndWait(
        `「${sc()}可是个男人啊！才不是一个女人啊！！喂…！！你这家伙有在听我说话吗！？」`,
      );
      await era.printAndWait(
        `这么呼喊着的${target_name}，被${master_name}按倒在了床上。`,
      );
      await era.printAndWait(
        `「啊…喂！！你…你这家伙…！想要对${sc()}做什么…！赶快放开你的手啊…！你这个肮脏的家伙…！」`,
      );
      await era.printAndWait(
        `他、不，她的身心将因被刻上迄今为止从未体会过的快感而顺从吧……`,
      );
      // CFLAG:201  = 1（变量语义：CFLAG 族，201）
      EraChara.get(target).cflag.set(201, 1);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(370) == 0 &&
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    // 魔族化（1 回のみ）初回調教後魔族化、陥落前
    await era.printAndWait(
      `经过多次改造后完全成为魔族的${target_name}对自己的模样感到绝望…`,
    );
    await era.printAndWait(`注意到来到房间了的你，不知所措地看着你。`);
    await era.printAndWait(
      `「可恶的…魔王…！！赶快把${sc()}的身体…，彻彻底底的变回去…！」`,
    );
    await era.printAndWait(
      `成为魔族的${sc()}，已经开始从本能上感觉到无法违抗身为魔族之王的你了………`,
    );
    // 魔族スイッチ２
    EraChara.get(target).cflag.set(370, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) >= 1 &&
    EraChara.get(target).cflag.get(650) == 1
  ) {
    // NTR 再捕获
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      // 愛・淫乱
      era.drawLine();
      await era.printAndWait(
        `「还…还真是抱歉呢…，因为${sc()}我…好像有点太容易就败给诱惑了呢…」`,
      );
      // NTR スイッチ解除
      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await era.printAndWait(`「嗛…怎么又是你啊…！」`);
      // NTR スイッチ解除
      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) == 1
  ) {
    // 屈服刻印Lv1
    era.drawLine();
    await era.printAndWait(
      `「可恶的…魔王…！${sc()}是绝对不会输给你的…也不会顺从你的！！」`,
    );
    // CFLAG:201  = 2（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) == 2
  ) {
    // 屈服刻印Lv2
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      await era.printAndWait(`「呃…，今天也要继续做那种事情啊…！？」`);
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(
        `「啊…，这种快乐而且微妙的感觉…真的是好棒啊…，但…但是…」`,
      );
    }
    // CFLAG:201  = 3（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv3
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      await era.printAndWait(`「抱歉了…大家…，因为${sc()}已经…已经快要…」`);
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(
        `「像这种舒适的快感…，${sc()}感觉到…好像已经、已经完全的要沦陷成为真正的女人了啊…」`,
      );
    }
    // CFLAG:201  = 4（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 淫乱
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      // 通常
      await era.printAndWait(
        `「啊~，魔王大人~，${sc()}啊…，一直都在这里等待着您的到来呢~」`,
      );
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(
        `「啊~，魔王大人~，${sc()}啊…，一直都在这里等待着您的到来呢~」`,
      );
    }
    // CFLAG:201  = 5（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) == 1
  ) {
    // 愛
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      // 通常
      await era.printAndWait(
        `「魔…魔王大人…，${sc()}…，已经绝对不会再反抗您了。所…所以…」`,
      );
      await era.printAndWait(
        `「${sc()}、想要尽可能的帮上魔王大人的忙…想要在呆我所尊敬的魔王大人身边、支持着您…可以吗…！？」`,
      );
      await era.printAndWait(
        `你听了${target_name}的愿望之后、向他传达了既然如此今后就好好侍奉的意思…`,
      );
      await era.printAndWait(`「好的…，那么就如魔王大人所愿。。。」`);
      await era.printAndWait(
        `套弄抚摸着${target_name}已经勃起了的阴茎、你脸上浮现了扭曲的笑容…`,
      );
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(
        `「魔…魔王大人…，${sc()}…，已经绝对不会再反抗您了。所…所以…」`,
      );
      await era.printAndWait(
        `「${sc()}、想要尽自己全部的能力帮助魔王大人…，所以…我为了尊敬的魔王大人、不管是什么事情我都愿意去做！」`,
      );
      await era.printAndWait(
        `「就连这副身体…也请随便使用吧…、啊…！但是…像${sc()}这样原来是男人的女人…真的能接受么…？」`,
      );
      await era.printAndWait(
        `你听了${target_name}的愿望之后、向他传达了既然如此今后就好好侍奉的意思…`,
      );
      await era.printAndWait(`「好的…如魔王大人所愿${heart(1)}」`);
      if (EraChara.get(target).talent.get(0) == 1) {
        await era.printAndWait(
          `「${target_name}的『第一次』、因为想被魔王大人夺走…所以有在好好的为您保存着呢哦…${heart(1)}」`,
        );
      }
      await era.printAndWait(
        `爱抚着满心欢喜的${target_name}的雌性身体、你脸上浮现了扭曲的笑容…`,
      );
    }
    // CFLAG:201  = 6（变量语义：CFLAG 族，201）
    EraChara.get(target).cflag.set(201, 6);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    // 愛+魔族化
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      // 男
      if (EraChara.get(target).cflag.get(370) == 1) {
        // 調教前から魔族
        await era.printAndWait(
          `「啊啊…魔王大人…，之所以把${sc()}转化成了魔族的原因、其实就是为了这个对吧…」`,
        );
        await era.printAndWait(
          `你进入房间的时候、${target_name}正带着温柔的表情跪在地上迎接你的到来。`,
        );
        await era.printAndWait(
          `「伟大的魔王大人啊…，${sc()}我…，已经完全的接受了身为魔族的一切了哦…，并且…会永远…与您相伴到最后的…」`,
        );
        await era.printAndWait(
          `「所以说不管是什么样的命令…${target_name}全部都会、按照魔王大人所愿去做的…」`,
        );
        if (EraChara.get(target).talent.get(77) == 1) {
          await era.printAndWait(
            `「${target_name}已经开发完全的菊穴、也请魔王大人毫不客气的使用吧…${heart(1)}」`,
          );
        }
        await era.printAndWait(
          `不久前还叫嚣着要讨灭你的男冒险者、现在完全转生成了誓死效忠你的魔族了。`,
        );
        await era.printAndWait(
          `你抱紧了${target_name}的身体、脸上浮现扭曲的笑容…`,
        );
        // CFLAG:201  = 8（变量语义：CFLAG 族，201）
        EraChara.get(target).cflag.set(201, 8);
        return 1;
      } else if (EraChara.get(target).cflag.get(370) == 2) {
        // 調教後に魔族
        await era.printAndWait(
          `「嗯…？啊…！魔…魔王大人…！！${scf()}、${sc()}…」`,
        );
        await era.printAndWait(
          `你进入房间的时候、${target_name}虽然还有点迷茫、但还是跪在地上迎接你的到来。`,
        );
        await era.printAndWait(
          `「嗯…，伟大的魔王大人啊…${sc()}从现在开始再也不会迷茫了…因为我已经完全的接受了身为魔族的一切了、所以我愿时刻陪伴在您左右」`,
        );
        await era.printAndWait(
          `「所以…就对${scf()}、对${sc()}…，更加的…更加多的来疼爱我吧…！」`,
        );
        if (EraChara.get(target).talent.get(77) == 1) {
          await era.printAndWait(
            `「所以也请魔王大人来更多的使用、${target_name}那已经开发完全的菊穴…！」`,
          );
        }
        await era.printAndWait(
          `你、轻轻地抱住了几乎要哭出来的${target_name}。`,
        );
        await era.printAndWait(
          `从调教的结果来看、${target_name}似乎对你产生了爱慕之情…`,
        );
        // CFLAG:201  = 8（变量语义：CFLAG 族，201）
        EraChara.get(target).cflag.set(201, 8);
        return 1;
      } else {
        // 陥落後に魔族
        await era.printAndWait(
          `「哦…魔王大人…，能将${sc()}彻底改造成了魔族、这还真的是万分感激呢…」`,
        );
        await era.printAndWait(
          `你进入房间的时候、${target_name}正带着温柔的表情跪在地上迎接你的到来。`,
        );
        await era.printAndWait(
          `「那么这样一来…，${sc()}也就和您一样都是魔族了啊…♪」`,
        );
        await era.printAndWait(
          `${target_name}端详了自己已经成为魔族的身体、再次跪了下来。`,
        );
        await era.printAndWait(
          `「那么…，从今往后…！${target_name}！！将会作为您身边的奴仆来随时听从着魔王大人号令！！」`,
        );
        if (EraChara.get(target).talent.get(77) == 1) {
          await era.printAndWait(
            `「${target_name}开发完全的菊穴、也请魔王大人随意使用吧${heart(1)}」`,
          );
        }
        // CFLAG:201  = 8（变量语义：CFLAG 族，201）
        EraChara.get(target).cflag.set(201, 8);
        return 1;
      }
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      if (EraChara.get(target).cflag.get(370) == 1) {
        // 調教前から魔族
        await era.printAndWait(
          `「啊啊…魔王大人…，之所以把${sc()}转化成了魔族的原因、其实就是为了这个对吧…」`,
        );
        await era.printAndWait(
          `你进入房间的时候、${target_name}正带着温柔的表情跪在地上迎接你的到来。`,
        );
        await era.printAndWait(
          `「伟大的魔王大人啊…，${sc()}我…，已经完全的接受了身为魔族的一切了哦…，并且…会永远…与您相伴到最后的…」`,
        );
        await era.printAndWait(`「按照魔王大人所愿去做的…」`);
        if (EraChara.get(target).talent.get(0) == 1) {
          await era.printAndWait(
            `「${target_name}的『第一次』、可是为了献给魔王大人…才一直留到现在的哦…${heart(1)}」`,
          );
        }
        await era.printAndWait(
          `没有人会想到，眼前这位带着恍惚表情跪下的女性，直到不久前还是那个举刀想要讨伐你的男性勇者吧。`,
        );
        await era.printAndWait(
          `你抱紧了${target_name}的身体、脸上浮现扭曲的笑容…`,
        );
        // CFLAG:201  = 8（变量语义：CFLAG 族，201）
        EraChara.get(target).cflag.set(201, 8);
        return 1;
      } else if (EraChara.get(target).cflag.get(370) == 2) {
        // 調教後に魔族
        await era.printAndWait(
          `「嗯…？啊…！魔…魔王大人…！！${scf()}、${sc()}…」`,
        );
        await era.printAndWait(
          `你进入房间的时候、${target_name}虽然还有点迷茫、但还是跪在地上迎接你的到来。`,
        );
        await era.printAndWait(
          `「嗯…，伟大的魔王大人啊…${sc()}从现在开始再也不会迷茫了…因为我已经完全的接受了身为魔族的一切了、所以我愿时刻陪伴在您左右」`,
        );
        await era.printAndWait(
          `「所以…就对${scf()}、对${sc()}…，更加的…更加多的来疼爱我吧…！」`,
        );
        if (EraChara.get(target).talent.get(0) == 1) {
          await era.printAndWait(
            `「${target_name}的『第一次』、如果不是魔王大人的话…那可是绝对不允许的哦…！！」`,
          );
        }
        await era.printAndWait(
          `你、轻轻地抱住了几乎要哭出来的${target_name}。`,
        );
        await era.printAndWait(
          `从调教的结果来看、${target_name}似乎对你产生了爱慕之情…`,
        );
        // CFLAG:201  = 8（变量语义：CFLAG 族，201）
        EraChara.get(target).cflag.set(201, 8);
        return 1;
      } else {
        // 陥落後に魔族
        await era.printAndWait(
          `「哦…魔王大人…，能将${sc()}彻底改造成了魔族、这还真的是万分感激呢…」`,
        );
        await era.printAndWait(
          `你进入房间的时候、${target_name}正带着温柔的表情跪在地上迎接你的到来。`,
        );
        await era.printAndWait(
          `「那么这样一来…，${sc()}也就和您一样都是魔族了啊…♪」`,
        );
        await era.printAndWait(
          `${target_name}端详了自己已经成为魔族的身体、再次跪了下来。`,
        );
        await era.printAndWait(
          `「那么…，从今往后…！${target_name}！！将会作为您身边的奴仆来随时听从着魔王大人号令！！」`,
        );
        if (EraChara.get(target).talent.get(0) == 1) {
          await era.printAndWait(
            `「${target_name}的『第一次』、留了那么久，就是为了让魔王大人来取走的啊…${heart(1)}」`,
          );
        }
        // CFLAG:201  = 8（变量语义：CFLAG 族，201）
        EraChara.get(target).cflag.set(201, 8);
        return 1;
      }
    }
  } else if (era_flag.assi < 0) {
    // 助手がいない場合は二回目以降へ
    await k14_kojo2(); // CALL K14_KOJO2
  } else {
    // 口上のある助手が居ない場合は、通常の二回目以降の口上へ飛ぶ
    await k14_kojo2(); // CALL K14_KOJO2
  }
}

/**
 * k14_kojo2：调教开始口上的二回目以降。
 *
 * 分档（各带 FLAG:7 == 2 门槛）：反抗刻印Lv3（MARK:3==3）→ 屈服刻印
 * Lv0/1/2/3（MARK:2 按档，Lv2/3 各含男/已性转两分档）→ 淫乱（TALENT:76，
 * RAND:3 三选一随机台词）→ 爱（TALENT:85，RAND:3 三选一随机台词）。
 *
 * @param {(n: number) => number} [rand] RAND:N 的随机源（缺省均匀随机）
 * @returns {Promise<number>} 0（TRYCALLFORM 不读返回值）
 */
async function k14_kojo2(rand) {
  const rand_n = rand ?? ((n) => Math.floor(Math.random() * n));
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if (EraChara.get(target).mark.get(3) == 3 && era_flag.kojo_switch == 2) {
    // 反発刻印Lv3
    era.drawLine();
    await era.printAndWait(`「去死一死吧！！你这个又脏又可恶的魔王！！」`);
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv0
    era.drawLine();
    await era.printAndWait(`「不…不要在过来了！！快住手啊！！！」`);
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv1
    era.drawLine();
    await era.printAndWait(
      `「可恶的…魔王…！${sc()}是绝对不会输给你的…也不会顺从你的！！」`,
    );
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv2
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      await era.printAndWait(`「呃…，今天也要继续做那种事情啊…！？」`);
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(
        `「咕呜…！我…我是不可能就这么轻易的输给快感的…！但…但是…」`,
      );
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv3＋愛/淫乱無し
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      await era.printAndWait(`「我明白了…，那么你想干什么就随你喜欢好了…」`);
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(
        `「既然…我已经没有办法再次变回男人的话…，那么…！魔…魔王大人…！就请您再给${sc()}、传授更多的快乐吧…」`,
      );
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 淫乱（ランダムで口上が変化する）
    era.drawLine();
    if (rand_n(3) == 0) {
      await era.printAndWait(
        `「啊~，魔王大人~，${sc()}啊…，一直都在这里等待着您的到来呢~」`,
      );
    } else if (rand_n(2) == 0) {
      await era.printAndWait(
        `「那么…魔王大人？今天的话…您打算对我做什么事情呢~？」`,
      );
    } else {
      await era.printAndWait(`「嗯…，我已经等您好久了呢~♪」`);
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 愛（ランダムで口上が変化する）
    era.drawLine();
    if (rand_n(3) == 0) {
      await era.printAndWait(`「啊…！魔…魔王大人…！！您来了啊！！好开心呢…」`);
    } else if (rand_n(2) == 0) {
      await era.printAndWait(`「就按照魔王大人想做的…，来进行调教吧…」`);
    } else {
      await era.printAndWait(
        `「如果是魔王大人的话…，不管是对我做什么都是可以的哦…」`,
      );
    }
    return 1;
  }
  return 0;
}

/**
 * EVENTEND NORMAL 档：调教结束时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:174 != 1 跳过、角色死亡
 * （BASE:0 <= 0）跳过；此后按反抗刻印Lv3/屈服刻印Lv1以下/屈服刻印Lv2/
 * 屈服刻印Lv3（各无爱）/淫乱/爱 分档，淫乱与爱各按体力（BASE:0）高低
 * （>=500 / <=500）再分两支，魔族（314==9）与男/已性转再细分。
 */
async function handle_end() {
  const target = era_flag.target;
  const sc = () => self_call(target); // %SELF_CALL(TARGET)%

  if ((era_flag.kojo_switch || 0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).base.get(0) <= 0) {
    // キャラ死亡時は口上をスキップ
    return 0;
  }

  if (
    EraChara.get(target).mark.get(3) == 3 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 反発刻印Lv3+愛なし
    era.drawLine();
    await era.printAndWait(`「嘁…！给我去死啊…！！！」`);
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv1以下+愛なし
    era.drawLine();
    await era.printAndWait(`「哼…，总算是结束了呢…」`);
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv2+愛なし
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      await era.printAndWait(`「哈啊…嗯…，结…结束了么…？」`);
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(
        `「哈…呀啊…，这…这种快乐…、总觉得…要上瘾了啊…，咿嗯…！？${sc()}…！到底在说什么呢…！！」`,
      );
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv3+愛なし
    era.drawLine();
    if (EraChara.get(target).talent.get(122)) {
      await era.printAndWait(`「请…请放过我吧…！！」`);
    } else if (
      EraChara.get(target).cflag.get(70) &&
      EraChara.get(target).talent.get(122) == 0
    ) {
      // 性転換済み
      await era.printAndWait(`「呼啊…啊哈哈…，这种感觉…真的…，好棒呢…哈啊…」`);
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    // 淫乱(体力500以上)
    era.drawLine();
    if (EraChara.get(target).talent.get(314) == 9) {
      // 魔族
      await era.printAndWait(
        `「哈…！？只是这样就结束了么…！？喂…，魔王大人啊，不带你这个样子的吧…？」`,
      );
    } else {
      await era.printAndWait(
        `「哈…！？只是这样就结束了么…！？喂…，魔王大人啊，不带你这个样子的吧…？」`,
      );
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    // 淫乱(体力500未満)
    era.drawLine();
    if (EraChara.get(target).talent.get(314) == 9) {
      // 魔族
      await era.printAndWait(
        `「啊呜…哈啊…嗯…，${sc()}…，感觉…真的是太满足了呢~」`,
      );
    } else {
      await era.printAndWait(
        `「啊呜…哈啊…嗯…，${sc()}…，感觉…真的是太满足了呢~」`,
      );
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    // 愛(体力500以上)
    era.drawLine();
    if (
      EraChara.get(target).talent.get(314) == 9 &&
      EraChara.get(target).talent.get(122) == 1
    ) {
      // 魔族（男）
      await era.printAndWait(`「已经结束了么…？啊…我明白了…」`);
    } else if (EraChara.get(target).talent.get(122) == 1) {
      await era.printAndWait(`「已经结束了么…？啊…我明白了…」`);
    } else if (EraChara.get(target).talent.get(314) == 9) {
      // 魔族（已性转）
      await era.printAndWait(
        `「已经结束了么…？明明还想要更多的再亲爱一会的说…」`,
      );
    } else {
      await era.printAndWait(
        `「这就要结束了么…？可是…还想要被您更多的疼爱的说呢…」`,
      );
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    // 愛(体力500未満)
    era.drawLine();
    if (
      EraChara.get(target).talent.get(314) == 9 &&
      EraChara.get(target).talent.get(122) == 1
    ) {
      // 魔族（男）
      await era.printAndWait(
        `「啊…，今天真的是辛苦您了…，还真的是非常感谢呢~」`,
      );
    } else if (EraChara.get(target).talent.get(122) == 1) {
      await era.printAndWait(
        `「啊…，今天真的是辛苦您了…，还真的是非常感谢呢~」`,
      );
    } else if (EraChara.get(target).talent.get(314) == 9) {
      // 魔族（已性转）
      await era.printAndWait(
        `「啊…嗯哼~，像这个样子来疼爱我…还真的是感谢了呢~！那么…明天也要继续来才行哦…！${heart(1)}」`,
      );
    } else {
      await era.printAndWait(
        `「啊…嗯…，今天还真的是十分感谢了啊…，可是我真的已经很累了哦…所以要休息一下了…，不过在我休息好之后，就继续的在一起相亲相爱吧~」`,
      );
    }
    return 1;
  }
  return 0;
}

/**
 * kojo_message_com_14：调教中「指令口上」入口。
 *
 * 空模板骨架（见文件头「空模板骨架」）：全篇 PRINTFORMW 均为空参数（525
 * 处，含二回目以降与检查分支），保留完整的分支状态机与 CFLAG 计数器写入
 * 集合（301-400 计数器、7 穿环位域、223 首次耻情Lv2 读档）。检查与 K10
 * 同构：口塞（TEQUIP:45 && SELECTCOM!=45）→ 失神（TFLAG:899）→ 兽奸
 * （TEQUIP:89，CALL DOG_KOJO_14——DOG 为本地函数，S3 实现后改真实调用）
 * → 死斗场（TEQUIP:55，CALL COLOSSEUM_KOJO_14——同上，S3 实现）。
 *
 * 本函数经 kojo_message_com_family 分发（key 14），S5 合入接入；分片期间
 * 直接导出供测试驱动。
 *
 * 无助手跳过的检查，助手调教时照常出声（见文件头「未实现的功能段」）。
 * 局部变量 P = 润滑 PALAM:3 + 增量 delta:3；穿环（SELECTCOM 87）处的 P
 * 是 piercing_state.p（跨指令存活的单字母变量，com87 写入）。
 *
 * @param {((n: number) => number) | undefined} [rand]
 */
async function kojo_message_com_14(rand) {
  const rand_n = rand ?? ((n) => Math.floor(Math.random() * n));
  const target = era_flag.target;

  if (EraChara.get(target).tequip.get(45) && era_flag.selectcom != 45) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  if (EraChara.get(target).tequip.get(89)) {
    await dog_kojo_14(rand_n); // CALL DOG_KOJO_14
    return 0;
  }

  if (EraChara.get(target).tequip.get(55)) {
    await colosseum_kojo_14(rand_n); // CALL COLOSSEUM_KOJO_14
    return 0;
  }

  if (era_flag.selectcom == 0) {
    if (EraChara.get(target).cflag.get(301) == 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:301  = 1（变量语义：CFLAG 族，301）
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 1) {
    if (EraChara.get(target).cflag.get(302) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 2) {
    if (EraChara.get(target).cflag.get(303) == 0) {
      await era.printAndWait('');
      // CFLAG:TARGET:303  = 1（变量语义：CFLAG 族，TARGET:303）
      EraChara.get(target).cflag.set(303, 1);
      return 0;
    } else {
      // 赋值 P = PALAM:3 + UP:3
      const P =
        EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);

      if (
        EraChara.get(target).talent.get(76) == 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:303  = 7（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:303  = 6（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        P >= PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:303  = 5（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        P < PALAMLV[2] &&
        (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:303  = 4（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 4);
      } else if (
        P >= PALAMLV[2] &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:303  = 3（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 3);
      } else if (
        EraChara.get(target).cflag.get(223) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:303  = 2（变量语义：CFLAG 族，303）
        EraChara.get(target).cflag.set(303, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 3) {
    if (EraChara.get(target).cflag.get(304) == 0) {
      await era.printAndWait('');
      // CFLAG:TARGET:304  = 1（变量语义：CFLAG 族，TARGET:304）
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:304  = 9（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:304  = 8（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:304  = 7（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:304  = 6（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:304  = 5（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(31) < 3 &&
        (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:304  = 4（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(31) >= 1 &&
        (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:304  = 3（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 3);
      } else if (
        EraChara.get(target).cflag.get(304) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:304  = 2（变量语义：CFLAG 族，304）
        EraChara.get(target).cflag.set(304, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 5) {
    if (EraChara.get(target).cflag.get(306) == 0) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:306  = 1（变量语义：CFLAG 族，TARGET:306）
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 6) {
    if (EraChara.get(target).cflag.get(307) == 0 && game.train.初吻与自我口上) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        era_flag.assiplay == 0 &&
        EraChara.get(target).tequip.get(89) == 0 &&
        EraChara.get(target).tequip.get(90) == 0
      ) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        era_flag.assiplay == 0 &&
        EraChara.get(target).tequip.get(89) == 0 &&
        EraChara.get(target).tequip.get(90) == 0
      ) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 2（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 7) {
    if (EraChara.get(target).cflag.get(308) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:308  = 1（变量语义：CFLAG 族，TARGET:308）
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 8) {
    if (EraChara.get(target).cflag.get(309) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).talent.get(85) == 1
      ) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:309  = 1（变量语义：CFLAG 族，TARGET:309）
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:309  = 5（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:309  = 4（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:309  = 3（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:309  = 2（变量语义：CFLAG 族，309）
        EraChara.get(target).cflag.set(309, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 9) {
    if (EraChara.get(target).cflag.get(310) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 2（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 10) {
    if (EraChara.get(target).cflag.get(311) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).talent.get(85) == 1
      ) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:311  = 1（变量语义：CFLAG 族，TARGET:311）
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:311  = 5（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:311  = 4（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:311  = 3（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:311  = 2（变量语义：CFLAG 族，311）
        EraChara.get(target).cflag.set(311, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 11 && EraChara.get(target).tequip.get(11)) {
    if (EraChara.get(target).cflag.get(312) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:312  = 1（变量语义：CFLAG 族，312）
      EraChara.get(target).cflag.set(312, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(312) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:312  = 5（变量语义：CFLAG 族，312）
        EraChara.get(target).cflag.set(312, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(312) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:312  = 4（变量语义：CFLAG 族，312）
        EraChara.get(target).cflag.set(312, 4);
      } else if (
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(312) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:312  = 3（变量语义：CFLAG 族，312）
        EraChara.get(target).cflag.set(312, 3);
      } else if (
        EraChara.get(target).cflag.get(312) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:312  = 2（变量语义：CFLAG 族，312）
        EraChara.get(target).cflag.set(312, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 11 &&
    EraChara.get(target).tequip.get(11) == 0
  ) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:372  = 3（变量语义：CFLAG 族，372）
      EraChara.get(target).cflag.set(372, 3);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:372  = 2（变量语义：CFLAG 族，372）
      EraChara.get(target).cflag.set(372, 2);
    } else if (
      EraChara.get(target).cflag.get(372) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:372  = 1（变量语义：CFLAG 族，372）
      EraChara.get(target).cflag.set(372, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 12) {
    if (EraChara.get(target).cflag.get(313) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:313  = 1（变量语义：CFLAG 族，313）
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:313  = 5（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:313  = 4（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:313  = 3（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:313  = 2（变量语义：CFLAG 族，313）
        EraChara.get(target).cflag.set(313, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 13 && EraChara.get(target).tequip.get(13)) {
    if (EraChara.get(target).cflag.get(314) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:314  = 1（变量语义：CFLAG 族，TARGET:314）
      EraChara.get(target).cflag.set(314, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:314  = 6（变量语义：CFLAG 族，314）
        EraChara.get(target).cflag.set(314, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(314) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:314  = 6（变量语义：CFLAG 族，314）
        EraChara.get(target).cflag.set(314, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:314  = 5（变量语义：CFLAG 族，314）
        EraChara.get(target).cflag.set(314, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(314) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:314  = 4（变量语义：CFLAG 族，314）
        EraChara.get(target).cflag.set(314, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:314  = 3（变量语义：CFLAG 族，314）
        EraChara.get(target).cflag.set(314, 3);
      } else if (
        EraChara.get(target).cflag.get(314) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:314  = 2（变量语义：CFLAG 族，314）
        EraChara.get(target).cflag.set(314, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 13 &&
    EraChara.get(target).tequip.get(13) == 0
  ) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:374  = 4（变量语义：CFLAG 族，374）
      EraChara.get(target).cflag.set(374, 4);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:374  = 3（变量语义：CFLAG 族，374）
      EraChara.get(target).cflag.set(374, 3);
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:374  = 2（变量语义：CFLAG 族，374）
      EraChara.get(target).cflag.set(374, 2);
    } else if (
      EraChara.get(target).cflag.get(374) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:374  = 1（变量语义：CFLAG 族，374）
      EraChara.get(target).cflag.set(374, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 17 && EraChara.get(target).tequip.get(17)) {
    if (EraChara.get(target).cflag.get(318) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:318  = 1（变量语义：CFLAG 族，318）
      EraChara.get(target).cflag.set(318, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(318) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:318  = 4（变量语义：CFLAG 族，318）
        EraChara.get(target).cflag.set(318, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(318) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:318  = 3（变量语义：CFLAG 族，318）
        EraChara.get(target).cflag.set(318, 3);
      } else if (
        EraChara.get(target).cflag.get(318) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:318  = 2（变量语义：CFLAG 族，318）
        EraChara.get(target).cflag.set(318, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 17 &&
    EraChara.get(target).tequip.get(17) == 0
  ) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(378) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:378  = 3（变量语义：CFLAG 族，378）
      EraChara.get(target).cflag.set(378, 3);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(378) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:378  = 2（变量语义：CFLAG 族，378）
      EraChara.get(target).cflag.set(378, 2);
    } else if (
      EraChara.get(target).cflag.get(378) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:378  = 1（变量语义：CFLAG 族，378）
      EraChara.get(target).cflag.set(378, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 19 && EraChara.get(target).tequip.get(19)) {
    if (EraChara.get(target).cflag.get(320) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:320  = 1（变量语义：CFLAG 族，TARGET:320）
      EraChara.get(target).cflag.set(320, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:320  = 7（变量语义：CFLAG 族，320）
        EraChara.get(target).cflag.set(320, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(320) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:320  = 6（变量语义：CFLAG 族，320）
        EraChara.get(target).cflag.set(320, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:320  = 5（变量语义：CFLAG 族，320）
        EraChara.get(target).cflag.set(320, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(320) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:320  = 4（变量语义：CFLAG 族，320）
        EraChara.get(target).cflag.set(320, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:320  = 3（变量语义：CFLAG 族，320）
        EraChara.get(target).cflag.set(320, 3);
      } else if (
        EraChara.get(target).cflag.get(320) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:320  = 2（变量语义：CFLAG 族，320）
        EraChara.get(target).cflag.set(320, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 19 &&
    EraChara.get(target).tequip.get(19) == 0
  ) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:379  = 4（变量语义：CFLAG 族，379）
      EraChara.get(target).cflag.set(379, 4);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:379  = 3（变量语义：CFLAG 族，379）
      EraChara.get(target).cflag.set(379, 3);
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:379  = 2（变量语义：CFLAG 族，379）
      EraChara.get(target).cflag.set(379, 2);
    } else if (
      EraChara.get(target).cflag.get(379) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:379  = 1（变量语义：CFLAG 族，379）
      EraChara.get(target).cflag.set(379, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 20) {
    if (EraChara.get(target).cflag.get(321) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          EraChara.get(target).abl.get(10) >= 5
        ) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:321  = 1（变量语义：CFLAG 族，321）
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:321  = 6（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:321  = 5（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:321  = 4（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:321  = 3（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:321  = 2（变量语义：CFLAG 族，321）
        EraChara.get(target).cflag.set(321, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 21) {
    if (EraChara.get(target).cflag.get(322) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');

        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 22) {
    if (EraChara.get(target).cflag.get(323) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:323  = 1（变量语义：CFLAG 族，323）
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:323  = 6（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:323  = 5（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:323  = 4（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:323  = 3（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:323  = 2（变量语义：CFLAG 族，323）
        EraChara.get(target).cflag.set(323, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 23) {
    if (EraChara.get(target).cflag.get(324) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:324  = 1（变量语义：CFLAG 族，324）
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:324  = 6（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:324  = 5（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:324  = 4（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:324  = 3（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:324  = 2（变量语义：CFLAG 族，324）
        EraChara.get(target).cflag.set(324, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 26) {
    if (EraChara.get(target).cflag.get(327) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:327  = 1（变量语义：CFLAG 族，TARGET:327）
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:327  = 7（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:327  = 6（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:327  = 5（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:327  = 4（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:327  = 3（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:327  = 2（变量语义：CFLAG 族，327）
        EraChara.get(target).cflag.set(327, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 27) {
    if (EraChara.get(target).cflag.get(328) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:328  = 1（变量语义：CFLAG 族，TARGET:328）
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 5（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 2（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 28) {
    if (EraChara.get(target).cflag.get(329) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:329  = 1（变量语义：CFLAG 族，TARGET:329）
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:329  = 7（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:329  = 6（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:329  = 5（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:329  = 4（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:329  = 3（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:329  = 2（变量语义：CFLAG 族，329）
        EraChara.get(target).cflag.set(329, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 29) {
    if (EraChara.get(target).cflag.get(330) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:330  = 1（变量语义：CFLAG 族，TARGET:330）
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:330  = 7（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(330) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:330  = 6（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:330  = 5（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(330) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:330  = 4（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(330) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:330  = 3（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 3);
      } else if (
        EraChara.get(target).cflag.get(330) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:330  = 2（变量语义：CFLAG 族，330）
        EraChara.get(target).cflag.set(330, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 30) {
    if (EraChara.get(target).cflag.get(331) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:331  = 1（变量语义：CFLAG 族，TARGET:331）
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 6（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 5（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 31) {
    if (EraChara.get(target).cflag.get(332) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 6（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 2（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 32) {
    if (EraChara.get(target).cflag.get(333) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:333  = 1（变量语义：CFLAG 族，TARGET:333）
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:333  = 6（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:333  = 5（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:333  = 4（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:333  = 3（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:333  = 2（变量语义：CFLAG 族，333）
        EraChara.get(target).cflag.set(333, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 33) {
    if (EraChara.get(target).cflag.get(334) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:334  = 1（变量语义：CFLAG 族，TARGET:334）
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:334  = 6（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:334  = 5（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).talent.get(0) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        await era.printAndWait('');
        // CFLAG:334  = 4（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        await era.printAndWait('');
        // CFLAG:334  = 3（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:334  = 2（变量语义：CFLAG 族，334）
        EraChara.get(target).cflag.set(334, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 34) {
    if (EraChara.get(target).cflag.get(335) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.printAndWait('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.print('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.printAndWait('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 4（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:335  = 2（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 35) {
    if (EraChara.get(target).cflag.get(336) == 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:336  = 1（变量语义：CFLAG 族，TARGET:336）
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:336  = 5（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(336) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:336  = 4（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(336) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:336  = 3（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 3);
      } else if (
        EraChara.get(target).cflag.get(336) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:336  = 2（变量语义：CFLAG 族，336）
        EraChara.get(target).cflag.set(336, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 36) {
    if (EraChara.get(target).cflag.get(337) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:337  = 1（变量语义：CFLAG 族，TARGET:337）
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:337  = 7（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(337) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:337  = 6（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:337  = 5（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(337) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:337  = 4（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(337) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:337  = 3（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 3);
      } else if (
        EraChara.get(target).cflag.get(337) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:337  = 2（变量语义：CFLAG 族，337）
        EraChara.get(target).cflag.set(337, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 37) {
    if (EraChara.get(target).cflag.get(338) == 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:338  = 1（变量语义：CFLAG 族，TARGET:338）
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 5（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 2（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 40) {
    if (EraChara.get(target).cflag.get(341) == 0) {
      await era.printAndWait('');
      // CFLAG:TARGET:341  = 1（变量语义：CFLAG 族，TARGET:341）
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:341  = 5（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(341) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:341  = 4（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 4);
        return 0;
      } else if (
        EraChara.get(target).mark.get(0) == 3 &&
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(341) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:341  = 3（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 3);
        return 0;
      } else if (
        EraChara.get(target).cflag.get(341) <= 1 &&
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:341  = 2（变量语义：CFLAG 族，TARGET:341）
        EraChara.get(target).cflag.set(341, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 41) {
    if (EraChara.get(target).cflag.get(342) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:342  = 1（变量语义：CFLAG 族，TARGET:342）
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 9（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 8（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(342) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 7（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(342) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 6（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 5（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(342) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 4（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(342) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 3（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:342  = 2（变量语义：CFLAG 族，TARGET:342）
        EraChara.get(target).cflag.set(342, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 42) {
    if (EraChara.get(target).cflag.get(343) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:343  = 1（变量语义：CFLAG 族，TARGET:343）
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 9（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 8（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(343) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 7（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(343) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 6（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 5（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(343) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 4（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(343) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 3（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 3);
      } else if (
        EraChara.get(target).cflag.get(343) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:343  = 2（变量语义：CFLAG 族，TARGET:343）
        EraChara.get(target).cflag.set(343, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 43 && EraChara.get(target).tequip.get(43)) {
    if (EraChara.get(target).cflag.get(344) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 3);
      } else if (
        EraChara.get(target).cflag.get(344) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 43 &&
    EraChara.get(target).tequip.get(43) == 0
  ) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:380  = 3（变量语义：CFLAG 族，380）
      EraChara.get(target).cflag.set(380, 3);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:380  = 2（变量语义：CFLAG 族，380）
      EraChara.get(target).cflag.set(380, 2);
    } else if (
      EraChara.get(target).cflag.get(380) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:380  = 1（变量语义：CFLAG 族，380）
      EraChara.get(target).cflag.set(380, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 44 && EraChara.get(target).tequip.get(44)) {
    if (EraChara.get(target).cflag.get(345) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:345  = 1（变量语义：CFLAG 族，TARGET:345）
      EraChara.get(target).cflag.set(345, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(345) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 9（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(345) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 8（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(345) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 7（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(345) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 6（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(345) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 5（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(345) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 4（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(345) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 3（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 3);
      } else if (
        EraChara.get(target).cflag.get(345) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:345  = 2（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 44 &&
    EraChara.get(target).tequip.get(44) == 0
  ) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:385  = 2（变量语义：CFLAG 族，385）
      EraChara.get(target).cflag.set(385, 2);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:385  = 2（变量语义：CFLAG 族，385）
      EraChara.get(target).cflag.set(385, 2);
    } else if (
      EraChara.get(target).cflag.get(385) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:385  = 1（变量语义：CFLAG 族，385）
      EraChara.get(target).cflag.set(385, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 45 && EraChara.get(target).tequip.get(45)) {
    if (EraChara.get(target).cflag.get(346) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:346  = 1（变量语义：CFLAG 族，TARGET:346）
      EraChara.get(target).cflag.set(346, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(346) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 9（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(346) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 8（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(346) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 7（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(346) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 6（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(346) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 5（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(346) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 4（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(346) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 3（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 3);
      } else if (
        EraChara.get(target).cflag.get(346) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:346  = 2（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 45 &&
    EraChara.get(target).tequip.get(45) == 0
  ) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:386  = 3（变量语义：CFLAG 族，386）
      EraChara.get(target).cflag.set(386, 3);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:386  = 2（变量语义：CFLAG 族，386）
      EraChara.get(target).cflag.set(386, 2);
    } else if (
      EraChara.get(target).cflag.get(386) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:386  = 1（变量语义：CFLAG 族，386）
      EraChara.get(target).cflag.set(386, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 46 && EraChara.get(target).tequip.get(46)) {
    if (EraChara.get(target).cflag.get(347) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:347  = 1（变量语义：CFLAG 族，TARGET:347）
      EraChara.get(target).cflag.set(347, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:347  = 7（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(347) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:347  = 6（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:347  = 5（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(347) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:347  = 4（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(347) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:347  = 3（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 3);
      } else if (
        EraChara.get(target).cflag.get(347) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:347  = 2（变量语义：CFLAG 族，347）
        EraChara.get(target).cflag.set(347, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 55) {
    if (EraChara.get(target).cflag.get(356) == 0) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:356  = 1（变量语义：CFLAG 族，356）
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).param.get(5) >= PALAMLV[3] &&
        (EraChara.get(target).cflag.get(356) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:356  = 4（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(356) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:356  = 3（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 3);
      } else if (
        EraChara.get(target).cflag.get(356) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:356  = 2（变量语义：CFLAG 族，356）
        EraChara.get(target).cflag.set(356, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 56) {
    if (EraChara.get(target).cflag.get(357) == 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 4（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 3（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 2（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 4（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 3（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 2（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 123) {
    if (EraChara.get(target).cflag.get(360) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:360  = 1（变量语义：CFLAG 族，TARGET:360）
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(360) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:360  = 5（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(360) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:360  = 4（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(360) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:360  = 3（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 3);
      } else if (
        EraChara.get(target).cflag.get(360) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:360  = 2（变量语义：CFLAG 族，360）
        EraChara.get(target).cflag.set(360, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 114) {
    if (EraChara.get(target).cflag.get(361) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:361  = 1（变量语义：CFLAG 族，TARGET:361）
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(361) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:361  = 5（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(361) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:361  = 4（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(361) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:361  = 3（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 3);
      } else if (
        EraChara.get(target).cflag.get(361) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:361  = 2（变量语义：CFLAG 族，361）
        EraChara.get(target).cflag.set(361, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 126) {
    if (EraChara.get(target).cflag.get(362) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:362  = 1（变量语义：CFLAG 族，TARGET:362）
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(362) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:362  = 5（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(362) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:362  = 4（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(362) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:362  = 3（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 3);
      } else if (
        EraChara.get(target).cflag.get(362) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:362  = 2（变量语义：CFLAG 族，362）
        EraChara.get(target).cflag.set(362, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 127) {
    if (EraChara.get(target).cflag.get(363) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:363  = 1（变量语义：CFLAG 族，TARGET:363）
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:363  = 5（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:363  = 4（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch == 2)
      ) {
        // CFLAG:363  = 3（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:363  = 2（变量语义：CFLAG 族，363）
        EraChara.get(target).cflag.set(363, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 69) {
    if (EraChara.get(target).cflag.get(364) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:364  = 1（变量语义：CFLAG 族，TARGET:364）
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(364) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:364  = 5（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(364) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:364  = 4（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(364) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:364  = 3（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 3);
      } else if (
        EraChara.get(target).cflag.get(364) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:364  = 2（变量语义：CFLAG 族，364）
        EraChara.get(target).cflag.set(364, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 124) {
    if (EraChara.get(target).cflag.get(365) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:365  = 1（变量语义：CFLAG 族，TARGET:365）
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:365  = 5（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(363) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:365  = 4（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(363) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:365  = 3（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 3);
      } else if (
        EraChara.get(target).cflag.get(363) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:365  = 2（变量语义：CFLAG 族，365）
        EraChara.get(target).cflag.set(365, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 80) {
    if (EraChara.get(target).cflag.get(381) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:381  = 1（变量语义：CFLAG 族，TARGET:381）
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(381) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:381  = 5（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(381) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:381  = 4（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(381) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:381  = 3（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 3);
      } else if (
        EraChara.get(target).cflag.get(381) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:381  = 2（变量语义：CFLAG 族，381）
        EraChara.get(target).cflag.set(381, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 87) {
    const P = piercing_state.p; // 跨 CALL TRAIN_MESSAGE_B 存活的全局单字母变量 P（com87() 写入，见 piercing-state.js，K7/K10 已有先例）

    if (EraChara.get(target).cflag.get(348) == 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await era.printAndWait('');

          if (P == 1) {
            await era.printAndWait('');
          } else if (P == 2) {
            await era.printAndWait('');
          } else if (P == 4) {
            await era.printAndWait('');
          } else if (P == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P == 16) {
            await era.printAndWait('');
          } else if (P == 32) {
            await era.printAndWait('');
          } else if (P == 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      } else if (EraChara.get(target).talent.get(85) == 1) {
        if (EraChara.get(target).cflag.get(7) & P) {
          await era.printAndWait('');

          if (P == 1) {
            await era.printAndWait('');
          } else if (P == 2) {
            await era.printAndWait('');
          } else if (P == 4) {
            await era.printAndWait('');
          } else if (P == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P == 16) {
            await era.printAndWait('');
          } else if (P == 32) {
            await era.printAndWait('');
          } else if (P == 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & P) {
          await era.printAndWait('');

          if (P == 1) {
            await era.printAndWait('');
          } else if (P == 2) {
            await era.printAndWait('');
          } else if (P == 4) {
            await era.printAndWait('');
          } else if (P == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P == 16) {
            await era.printAndWait('');
          } else if (P == 32) {
            await era.printAndWait('');
          } else if (P == 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:TARGET:348  = 1（变量语义：CFLAG 族，TARGET:348）
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P == 1) {
            await era.printAndWait('');
          } else if (P == 2) {
            await era.printAndWait('');
          } else if (P == 4) {
            await era.printAndWait('');
          } else if (P == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P == 16) {
            await era.printAndWait('');
          } else if (P == 32) {
            await era.printAndWait('');
          } else if (P == 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
        // CFLAG:348  = 4（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch == 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P == 1) {
            await era.printAndWait('');
          } else if (P == 2) {
            await era.printAndWait('');
          } else if (P == 4) {
            await era.printAndWait('');
          } else if (P == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P == 16) {
            await era.printAndWait('');
          } else if (P == 32) {
            await era.printAndWait('');
          } else if (P == 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
        // CFLAG:348  = 3（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        if (EraChara.get(target).cflag.get(7) & P) {
          if (P == 1) {
            await era.printAndWait('');
          } else if (P == 2) {
            await era.printAndWait('');
          } else if (P == 4) {
            await era.printAndWait('');
          } else if (P == 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              await era.printAndWait('');
            } else {
              await era.printAndWait('');
            }
          } else if (P == 16) {
            await era.printAndWait('');
          } else if (P == 32) {
            await era.printAndWait('');
          } else if (P == 64) {
            await era.printAndWait('');
          }
        } else {
          await era.printAndWait('');
        }
        // CFLAG:348  = 2（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }
}

/**
 * dog_kojo_14：兽奸专用口上（KOJO_MESSAGE_COM_14 的
 * TEQUIP:89 检查 CALL 的本地函数，不进 family）。
 *
 * 空模板骨架：SELECTCOM 0-10 等分支保留完整状态机与 CFLAG 计数器写入，
 * PRINTFORMW 全空（155 处）。
 */
async function dog_kojo_14(rand) {
  const rand_n = rand ?? ((n) => Math.floor(Math.random() * n));
  const target = era_flag.target;

  if (era_flag.selectcom == 0) {
    if (EraChara.get(target).cflag.get(301) == 0) {
      if (EraChara.get(target).mark.get(2) >= 2) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:301  = 1（变量语义：CFLAG 族，301）
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 7（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 1) {
    if (EraChara.get(target).cflag.get(302) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 6（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 5) {
    if (EraChara.get(target).cflag.get(306) == 0) {
      if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:306  = 1（变量语义：CFLAG 族，TARGET:306）
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 6（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 6) {
    if (EraChara.get(target).cflag.get(307) == 0 && game.train.初吻与自我口上) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else if (EraChara.get(target).cflag.get(307) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 6（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 2（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 9) {
    if (EraChara.get(target).cflag.get(310) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 6（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 2（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 21) {
    if (EraChara.get(target).cflag.get(322) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 7（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');

        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 27) {
    if (EraChara.get(target).cflag.get(328) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:328  = 1（变量语义：CFLAG 族，TARGET:328）
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 7（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 6（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 5（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 2（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 30) {
    if (EraChara.get(target).cflag.get(331) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:331  = 1（变量语义：CFLAG 族，TARGET:331）
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 7（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 6（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 5（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 31) {
    if (EraChara.get(target).cflag.get(332) == 0) {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 7（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 6（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(332) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 2（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 34) {
    if (EraChara.get(target).cflag.get(335) == 0) {
      if (EraChara.get(target).talent.get(0) == 1) {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      } else {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 6 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 7（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 7);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 5 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.printAndWait('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(335) <= 4 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.print('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 5);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(335) <= 3 || era_flag.kojo_switch == 2)
      ) {
        if (rand_n(4) == 0) {
          await era.printAndWait('');
        } else if (rand_n(3) == 0) {
          await era.printAndWait('');
        } else if (rand_n(2) == 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:335  = 4（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) == 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:335  = 2（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 37) {
    if (EraChara.get(target).cflag.get(338) == 0) {
      if (EraChara.get(target).abl.get(16) >= 3) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:338  = 1（变量语义：CFLAG 族，TARGET:338）
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 6（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 5（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.print('');
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 2（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom == 43 && EraChara.get(target).tequip.get(43)) {
    if (EraChara.get(target).cflag.get(344) == 0) {
      if (EraChara.get(target).talent.get(136) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
      // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 9 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 10（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 10);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 8);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 7);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 5);
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 3);
      } else if (
        EraChara.get(target).cflag.get(344) <= 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 2);
      }
      return 0;
    }
  } else if (
    era_flag.selectcom == 43 &&
    EraChara.get(target).tequip.get(43) == 0
  ) {
    if (
      EraChara.get(target).talent.get(136) == 1 &&
      (EraChara.get(target).cflag.get(338) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 4（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 4);
    } else if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(338) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 3（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 3);
    } else if (
      EraChara.get(target).talent.get(85) == 1 &&
      (EraChara.get(target).cflag.get(338) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 2（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 2);
    } else if (
      EraChara.get(target).cflag.get(444) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 1（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 1);
    }
    return 0;
  }

  if (era_flag.selectcom == 56) {
    if (EraChara.get(target).cflag.get(357) == 0) {
      if (EraChara.get(target).tequip.get(53)) {
        if (EraChara.get(target).talent.get(136) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(76) == 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) == 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53)) {
        if (
          EraChara.get(target).talent.get(136) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 4 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 5（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 4（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) == 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch == 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 3（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch == 2
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 2（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 2);
        }
      }
      return 0;
    }
  }

  return 0;
}

/**
 * kojo_message_palamcng_14：参数变动口上（CFLAG:221-230
 * 首次超 Lv2/绝顶/处女丧失 事件口上）。本地 P/A 变量由复核补声明（见
 * 文件头 review 清单）。空模板（1 处填空除外），保留计数器写入。
 */
async function kojo_message_palamcng_14(rand) {
  void rand;
  const target = era_flag.target;

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(899)) {
    return 0;
  }

  // 赋值 P = PALAM:3 + UP:3
  const P1 =
    EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);
  if (P1 > PALAMLV[2] && EraChara.get(target).cflag.get(221) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      if (era_flag.selectcom == 50) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (era_flag.selectcom == 50) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    // CFLAG:TARGET:221  = 1（变量语义：CFLAG 族，TARGET:221）
    EraChara.get(target).cflag.set(221, 1);
  }

  // 赋值 P1 = PALAM:5 + UP:5
  const P2 =
    EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (P2 > PALAMLV[2] && EraChara.get(target).cflag.get(222) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      if (era_flag.selectcom == 51) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (era_flag.selectcom == 51) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    // CFLAG:222  = 1（变量语义：CFLAG 族，222）
    EraChara.get(target).cflag.set(222, 1);
  }

  // 赋值 P2 = PALAM:8 + UP:8
  const P3 =
    EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8);
  if (P3 > PALAMLV[2] && EraChara.get(target).cflag.get(223) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:223  = 1（变量语义：CFLAG 族，223）
    EraChara.get(target).cflag.set(223, 1);
  }

  // 赋值 P3 = PALAM:10 + UP:10
  const P4 =
    EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10);
  if (P4 > PALAMLV[2] && EraChara.get(target).cflag.get(224) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:224  = 1（变量语义：CFLAG 族，224）
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(214) == 0
  ) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:214  = 1（变量语义：CFLAG 族，214）
    EraChara.get(target).cflag.set(214, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) == 0
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:TARGET:226  = 1（变量语义：CFLAG 族，TARGET:226）
    EraChara.get(target).cflag.set(226, 1);
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) == 0
  ) {
    if (EraChara.get(target).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait(`「咕……啊啊」`);
    }
    // CFLAG:227  = 1（变量语义：CFLAG 族，227）
    EraChara.get(target).cflag.set(227, 1);
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) == 0
  ) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:TARGET:228  = 1（变量语义：CFLAG 族，TARGET:228）
    EraChara.get(target).cflag.set(228, 1);
  }

  // 赋值 A = UP:11 + UP:12
  const A =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);
  if (era_tflag.get(3) == 1 && EraChara.get(target).cflag.get(229) == 0) {
    if (era_tflag.get(20) == 1) {
      if (
        EraChara.get(target).talent.get(76) == 1 &&
        (A < 500 || era_tflag.get(150) == 1)
      ) {
        await era.printAndWait('');
      } else if (
        EraChara.get(target).talent.get(85) == 1 &&
        (A < 500 || era_tflag.get(150) == 1)
      ) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (EraChara.get(target).talent.get(76) == 1) {
        await era.printAndWait('');
      } else if (EraChara.get(target).talent.get(85) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    // CFLAG:TARGET:229  = 1（变量语义：CFLAG 族，TARGET:229）
    EraChara.get(target).cflag.set(229, 1);
  }
}

/**
 * kojo_message_markcng_14：刻印变动口上（TFLAG:21-24 == 3
 * 时各首次 Lv3 事件）。空模板骨架。
 */
async function kojo_message_markcng_14(rand) {
  void rand;
  const target = era_flag.target;

  if (EraChara.get(target).tequip.get(45)) {
    return 0;
  }

  if (era_tflag.get(22) == 3 && EraChara.get(target).cflag.get(297) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:297  = 1（变量语义：CFLAG 族，297）
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) == 3 && EraChara.get(target).cflag.get(298) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:298  = 1（变量语义：CFLAG 族，298）
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) == 3 && EraChara.get(target).cflag.get(299) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:299  = 1（变量语义：CFLAG 族，299）
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) == 3 && EraChara.get(target).cflag.get(300) == 0) {
    if (EraChara.get(target).talent.get(85) == 1) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:300  = 1（变量语义：CFLAG 族，300）
    EraChara.get(target).cflag.set(300, 1);
  }
}

/**
 * self_kojo_k14：调教后自慰/百合/朝口交/调教后性交/夜袭/
 * 卖却/妊娠发觉/生产/育儿室/亲离/死亡/寿命 十二支（TFLAG:13 分派）——
 * 空模板骨架。Q 由调用方传入（AFTERTRAIN_MASTURBATION_CHECK 的
 * Q==1 百合/ Q==2 野犬 判定）。
 */
async function self_kojo_k14(rand, q) {
  void rand;
  const target = era_flag.target;
  let Q = q;

  if (game.train.初吻与自我口上 == 1) {
    if (EraChara.get(target).talent.get(9) == 1) {
      await era.printAndWait('');
    } else if (Q == 1) {
      await era.printAndWait('');
    } else if (Q == 2) {
      await era.printAndWait('');
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:261  = 4（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:261  = 3（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch == 2)
      ) {
        await era.printAndWait('');
        // CFLAG:261  = 2（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch == 2
      ) {
        await era.printAndWait('');
        // CFLAG:261  = 1（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (game.train.初吻与自我口上 == 2) {
    if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:262  = 5（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:262  = 4（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:262  = 3（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:262  = 2（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:262  = 1（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (game.train.初吻与自我口上 == 3) {
    if (
      EraChara.get(target).talent.get(76) == 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:263  = 2（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:263  = 1（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (game.train.初吻与自我口上 == 4) {
    if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch == 2)
    ) {
      await era.printAndWait('');
      // CFLAG:264  = 2（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch == 2
    ) {
      await era.printAndWait('');
      // CFLAG:264  = 1（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (game.train.初吻与自我口上 == 5) {
    if (EraChara.get(target).cflag.get(265) < 1 || era_flag.kojo_switch == 2) {
      await era.printAndWait('');
      // CFLAG:265  = 1（变量语义：CFLAG 族，265）
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (game.train.初吻与自我口上 == 6) {
    if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(target).mark.get(3) == 3) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(76)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  if (game.train.初吻与自我口上 == 11) {
    if (EraChara.get(target).cflag.get(271) >= 1) {
      return 0;
    }

    if (EraChara.get(target).talent.get(9) == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).cflag.get(102) == 1
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:271  = 1（变量语义：CFLAG 族，271）
    EraChara.get(target).cflag.set(271, 1);
  }

  if (game.train.初吻与自我口上 == 12) {
    if (EraChara.get(target).cflag.get(272) >= 1) {
      return 0;
    }

    if (EraChara.get(target).talent.get(9) == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).cflag.get(102) == 1
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:272  = 1（变量语义：CFLAG 族，272）
    EraChara.get(target).cflag.set(272, 1);
  }

  if (game.train.初吻与自我口上 == 13) {
    if (EraChara.get(target).talent.get(153)) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(154)) {
      await era.printAndWait('');
    }
    // CFLAG:273  = 1（变量语义：CFLAG 族，273）
    EraChara.get(target).cflag.set(273, 1);
  }

  if (game.train.初吻与自我口上 == 14) {
    await era.printAndWait('');
    // CFLAG:274  = 1（变量语义：CFLAG 族，274）
    EraChara.get(target).cflag.set(274, 1);
  }

  if (game.train.初吻与自我口上 == 999) {
    if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  if (game.train.初吻与自我口上 == 998) {
    if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  // TFLAG:13  = 0（变量语义：TFLAG 族，13）
  game.train.初吻与自我口上 = 0;

  return 0;
}

/**
 * dungeon_ryouzyoku_k14：迷宫凌辱开场口上。空模板骨架
 * （处刑前的一言按 TALENT:0/21/22/17/31/36 等分档）。
 */
async function dungeon_ryouzyoku_k14() {
  const target = era_flag.target;

  if (EraChara.get(target).talent.get(0) == 1) {
    await era.printAndWait('');

    if (
      EraChara.get(target).talent.get(21) == 1 ||
      EraChara.get(target).talent.get(22) == 1
    ) {
      await era.printAndWait('');

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) == 1 ||
      EraChara.get(target).talent.get(31) == 1 ||
      EraChara.get(target).talent.get(36) == 1
    ) {
      await era.printAndWait('');

      if (
        EraChara.get(target).talent.get(106) == 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await era.printAndWait('');
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await era.printAndWait('');
      }
    } else if (
      EraChara.get(target).talent.get(11) == 1 ||
      EraChara.get(target).talent.get(12) == 1 ||
      EraChara.get(target).talent.get(15) == 1 ||
      EraChara.get(target).talent.get(30) == 1 ||
      EraChara.get(target).talent.get(34) == 1
    ) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(10) == 1 ||
      EraChara.get(target).talent.get(26) == 1
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else {
    await era.printAndWait('');

    if (
      EraChara.get(target).talent.get(21) == 1 ||
      EraChara.get(target).talent.get(22) == 1
    ) {
      await era.printAndWait('');

      return 0;
    } else if (
      EraChara.get(target).talent.get(17) == 1 ||
      EraChara.get(target).talent.get(31) == 1 ||
      EraChara.get(target).talent.get(36) == 1
    ) {
      await era.printAndWait('');

      if (
        EraChara.get(target).talent.get(106) == 1 ||
        EraChara.get(target).exp.get(1) > 0
      ) {
        await era.printAndWait('');
      }

      if (EraChara.get(target).exp.get(22) > 0) {
        await era.printAndWait('');
      }
    } else if (
      EraChara.get(target).talent.get(11) == 1 ||
      EraChara.get(target).talent.get(12) == 1 ||
      EraChara.get(target).talent.get(15) == 1 ||
      EraChara.get(target).talent.get(30) == 1 ||
      EraChara.get(target).talent.get(34) == 1
    ) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(10) == 1 ||
      EraChara.get(target).talent.get(26) == 1
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  return 0;
}

/**
 * dungeon_ryouzyoku_after_k14：迷宫凌辱事后口上。空模板骨架。
 */
async function dungeon_ryouzyoku_after_k14() {
  const target = era_flag.target;

  if (EraChara.get(target).talent.get(0) == 1) {
    await era.printAndWait('');

    if (
      EraChara.get(target).talent.get(21) == 1 ||
      EraChara.get(target).talent.get(22) == 1
    ) {
      await era.printAndWait('');

      return 0;
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await era.printAndWait('');
      await era.printAndWait('');
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.printAndWait('');
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.printAndWait('');
    }
  } else {
    await era.printAndWait('');

    if (
      EraChara.get(target).talent.get(21) == 1 ||
      EraChara.get(target).talent.get(22) == 1
    ) {
      await era.printAndWait('');

      return 0;
    }

    if (EraChara.get(target).exp.get(0) > 20) {
      await era.printAndWait('');
      await era.printAndWait('');
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await era.printAndWait('');
      await era.printAndWait('');
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.printAndWait('');
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.printAndWait('');
    }
  }

  return 0;
}

/**
 * benki_koujo_k14：肉便器行动口上。FLAG:62 十二档（0-12），
 * 仅 FLAG:63==1（常识改写）与野外露出配信（FLAG:62==9）部分档位填了
 * 台词，其余空模板。A = 肉便器对象（era_flag.target）。
 */
async function benki_koujo_k14(rand) {
  void rand;
  const a = era_flag.target;
  const target = era_flag.target;
  const target_name = chara_callname(target); // %SAVESTR:TARGET%（A）
  const sc = () => self_call(a); // ${sc()}

  if (era_flag.benki_behavior == 0) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 1) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 2) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 3) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 4) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 5) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 6) {
    if (era_flag.benki_common_sense == 1) {
      await era.print('');
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 7) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 9) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait(`「啊、那个…元冒险者的${target_name}、来着」`);
      await era.printAndWait(
        `「${sc()}败给了伟大的魔王大人…虽然身心都被彻底的玩弄了、但不会就此屈服的！」`,
      );
      await era.printAndWait(
        `「然后啊、今天啊…是要让大家『看看原生态的${sc()}』啊…」`,
      );
      await era.printAndWait(
        `「虽然看『男人的身体』也没啥意思啦…但是${sc()}会竭尽全力的、请好好看着咯♪」`,
      );
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait(`「啊、那个…元冒险者的${target_name}、来着」`);
      await era.printAndWait(
        `「${sc()}败给了伟大的魔王大人…虽然身心都被彻底的玩弄了、但不会就此屈服的！」`,
      );
      await era.printAndWait(
        `「然后啊、今天啊…是要让大家『看看原生态的${sc()}』啊…」`,
      );
      await era.printAndWait(
        `「虽然看『男人的身体』也没啥意思啦…但是${sc()}会竭尽全力的、请好好看着咯♪」`,
      );
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior == 12) {
    if (era_flag.benki_common_sense == 1) {
      await era.printAndWait('');
    } else if (
      EraChara.get(target).talent.get(122) &&
      era_flag.benki_common_sense == 1
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(76) == 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  return 0;
}

/**
 * dungeon_victory_k14：迷宫战斗胜利口上。填了台词；按
 * TALENT 分档（無関心/反抗的/臆病等）决胜台词 + 血量判定。A = 参战角色
 * （era_flag.target）。
 */
async function dungeon_victory_k14(rand) {
  const rand_n = rand ?? ((n) => Math.floor(Math.random() * n));
  const a = era_flag.target;
  const target = era_flag.target;

  await era.printAndWait('');

  if (
    EraChara.get(target).talent.get(21) == 1 ||
    EraChara.get(target).talent.get(22) == 1
  ) {
    await era.printAndWait(`「……哈」`);

    return 0;
  } else if (
    EraChara.get(target).talent.get(11) == 1 ||
    EraChara.get(target).talent.get(12) == 1 ||
    EraChara.get(target).talent.get(15) == 1 ||
    EraChara.get(target).talent.get(30) == 1 ||
    EraChara.get(target).talent.get(34) == 1
  ) {
    if (rand_n(3) == 0) {
      await era.printAndWait(`「……真是污秽」`);
    } else if (rand_n(2) == 0) {
      await era.printAndWait(`「魔力什么的，没有必要」`);
    } else {
      await era.printAndWait(`「消灭了吗」`);
    }
  } else if (
    EraChara.get(target).talent.get(10) == 1 ||
    EraChara.get(target).talent.get(26) == 1
  ) {
    await era.printAndWait(`「魔的力量、居然强大到了这种地步……」`);

    return 0;
  } else {
    if (rand_n(3) == 0) {
      await era.printAndWait(`「这是光明的胜利！」`);
    } else if (rand_n(2) == 0) {
      await era.printAndWait(`「光明不灭！」`);
    } else {
      await era.printAndWait(`「怎么可能输给不净之物……」`);
    }
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await era.printAndWait(`（果不其然，真是强大……）`);
  } else {
    await era.printAndWait(`「不净的力量，抹杀之」`);
  }

  return 0;
}

/**
 * dungeon_attack_k14：迷宫战斗攻击口上。填了台词；按
 * CFLAG:1 侵攻中分档 + TALENT 性格分档。
 */
async function dungeon_attack_k14(rand) {
  const rand_n = rand ?? ((n) => Math.floor(Math.random() * n));
  const target = era_flag.target;

  if (EraChara.get(target).cflag.get(1) == 2) {
    if (
      EraChara.get(target).talent.get(21) == 1 ||
      EraChara.get(target).talent.get(22) == 1
    ) {
      await era.printAndWait(`「……准备咯」`);

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) == 1 ||
      EraChara.get(target).talent.get(12) == 1 ||
      EraChara.get(target).talent.get(15) == 1 ||
      EraChara.get(target).talent.get(30) == 1 ||
      EraChara.get(target).talent.get(34) == 1
    ) {
      if (rand_n(3) == 0) {
        await era.printAndWait(`「怪物！」`);
      } else if (rand_n(2) == 0) {
        await era.printAndWait(`「不净之物！」`);
      } else {
        await era.printAndWait(`「……消失吧！」`);
      }
    } else if (
      EraChara.get(target).talent.get(10) == 1 ||
      EraChara.get(target).talent.get(26) == 1
    ) {
      await era.printAndWait(`「切，不净之物……」`);

      return 0;
    } else {
      if (rand_n(3) == 0) {
        await era.printAndWait(`「毁灭吧！」`);
      } else if (rand_n(2) == 0) {
        await era.printAndWait(`「可不能输！」`);
      } else {
        await era.printAndWait(`「光明啊！」`);
      }
    }
  } else {
    if (
      EraChara.get(target).talent.get(21) == 1 ||
      EraChara.get(target).talent.get(22) == 1
    ) {
      await era.printAndWait(`「……准备咯♪」`);

      return 0;
    } else if (
      EraChara.get(target).talent.get(11) == 1 ||
      EraChara.get(target).talent.get(12) == 1 ||
      EraChara.get(target).talent.get(15) == 1 ||
      EraChara.get(target).talent.get(30) == 1 ||
      EraChara.get(target).talent.get(34) == 1
    ) {
      if (rand_n(3) == 0) {
        await era.printAndWait(`「这就是魔力吗！」`);
      } else if (rand_n(2) == 0) {
        await era.printAndWait(`「真是美妙的力量……」`);
      } else {
        await era.printAndWait(`「好强……竟可以强成这样，魔力真是……」`);
      }
    } else if (
      EraChara.get(target).talent.get(10) == 1 ||
      EraChara.get(target).talent.get(26) == 1
    ) {
      await era.printAndWait(`「切，魔力开始侵蚀了吗……」`);

      return 0;
    } else {
      if (rand_n(3) == 0) {
        await era.printAndWait(`「消失吧！」`);
      } else if (rand_n(2) == 0) {
        await era.printAndWait(`「黑暗啊！」`);
      } else {
        await era.printAndWait(`「堕入黑暗吧……」`);
      }
    }
  }

  return 0;
}

/**
 * colosseum_kojo_14：死斗场专用口上（KOJO_MESSAGE_COM_14
 * 的 TEQUIP:55 检查 CALL 的本地函数，不进 family）。SELECTCOM 55/56 分支，
 * 空模板骨架。
 */
async function colosseum_kojo_14(rand) {
  void rand;
  const target = era_flag.target;

  if (era_flag.selectcom == 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom == 56) {
    if (EraChara.get(target).base.get(1) <= 0) {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else {
      if (era_flag.assi > 0 && era_flag.assiplay) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
    return 0;
  }

  if (era_flag.selectcom == 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom == 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom == 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else if (era_tflag.get(400) == 206) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom == 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else if (era_tflag.get(400) == 206) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom == 51) {
    await era.printAndWait('');
    return 0;
  }

  return 0;
}

/**
 * ntr_koujo_k14：NTR 再捕获口上。P 由调用方传入（1-7 =
 * NTR 场景编号，20 = 特殊），按 CFLAG:650-657 记录场景已演。空模板骨架。
 * 首行 `SIF CFLAG:650 == 0 → CFLAG:650 = 1`（NTR 总标志开启）。
 */
async function ntr_koujo_k14(rand, P) {
  void rand;
  const target = era_flag.target;

  if (EraChara.get(target).cflag.get(650) == 0) {
    // CFLAG:650  = 1（变量语义：CFLAG 族，650）
    EraChara.get(target).cflag.set(650, 1);
  }

  if (P == 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:651  = 1（变量语义：CFLAG 族，651）
    EraChara.get(target).cflag.set(651, 1);
  } else if (P == 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:652  = 1（变量语义：CFLAG 族，652）
    EraChara.get(target).cflag.set(652, 1);
  } else if (P == 3) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:653  = 1（变量语义：CFLAG 族，653）
    EraChara.get(target).cflag.set(653, 1);
  } else if (P == 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:654  = 1（变量语义：CFLAG 族，654）
    EraChara.get(target).cflag.set(654, 1);
  } else if (P == 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:655  = 1（变量语义：CFLAG 族，655）
    EraChara.get(target).cflag.set(655, 1);
  } else if (P == 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:656  = 1（变量语义：CFLAG 族，656）
    EraChara.get(target).cflag.set(656, 1);
  } else if (P == 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    // CFLAG:657  = 1（变量语义：CFLAG 族，657）
    EraChara.get(target).cflag.set(657, 1);
  } else if (P == 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  return 0;
}

/**
 * exucution_koujo_k14：公开处刑（斩首系）口上。处分方式编号
 * 分档，空模板骨架。
 */
async function exucution_koujo_k14(event_no) {
  if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 5) {
    await era.printAndWait('');
  } else if (event_no == 6) {
    await era.printAndWait('');
  } else if (event_no == 7) {
    await era.printAndWait('');
  }
}

/**
 * museum_koujo_k14：博物馆（陈列）口上。展品编号分档，
 * 空模板骨架。
 */
async function museum_koujo_k14(event_no) {
  if (event_no == 0) {
    await era.printAndWait('');
  } else if (event_no == 1) {
    await era.printAndWait('');
  } else if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 3) {
    await era.printAndWait('');
  } else if (event_no == 4) {
    await era.printAndWait('');
  } else if (event_no == 5) {
    await era.printAndWait('');
  } else if (event_no == 6) {
    await era.printAndWait('');
  } else if (event_no == 7) {
    await era.printAndWait('');
  } else if (event_no == 8) {
    await era.printAndWait('');
  } else if (event_no == 9) {
    await era.printAndWait('');
  }
}

/**
 * banishment_koujo_k14：流放口上。处分号分档，空模板骨架。
 */
async function banishment_koujo_k14(event_no) {
  if (event_no == 0) {
    await era.printAndWait('');
  } else if (event_no == 1) {
    await era.printAndWait('');
  } else if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 3) {
    await era.printAndWait('');
  }
}

/**
 * public_exucution_koujo_k14：公开处刑口上。处分号分档，
 * 空模板骨架。
 */
async function public_exucution_koujo_k14(event_no) {
  if (event_no == 0) {
    await era.printAndWait('');
  } else if (event_no == 1) {
    await era.printAndWait('');
  } else if (event_no == 2) {
    await era.printAndWait('');
  }
}

/**
 * grotesque_koujo_k14：猎奇处刑口上。处分方式分档，空模板骨架。
 */
async function grotesque_koujo_k14(event_no) {
  if (event_no == 0) {
    await era.printAndWait('');
  } else if (event_no == 1) {
    await era.printAndWait('');
  } else if (event_no == 2) {
    await era.printAndWait('');
  } else if (event_no == 3) {
    await era.printAndWait('');
  } else if (event_no == 4) {
    await era.printAndWait('');
  } else if (event_no == 5) {
    await era.printAndWait('');
  } else if (event_no == 6) {
    await era.printAndWait('');
  }
}

/**
 * enterenemy_koujo_k14：勇者来袭时的迎击口上（ENTER_ENEMY
 * 调用）。按 TALENT 性格分档，台词已填。
 */
async function enterenemy_koujo_k14(rand) {
  void rand;
  const a = era_flag.target;

  if (
    EraChara.get(a).talent.get(21) == 1 ||
    EraChara.get(a).talent.get(22) == 1
  ) {
    await era.printAndWait(`「魔王……」`);
  } else if (
    EraChara.get(a).talent.get(11) == 1 ||
    EraChara.get(a).talent.get(12) == 1 ||
    EraChara.get(a).talent.get(15) == 1 ||
    EraChara.get(a).talent.get(30) == 1 ||
    EraChara.get(a).talent.get(34) == 1
  ) {
    await era.printAndWait(`「魔王！　不可原谅！」`);
  } else if (
    EraChara.get(a).talent.get(10) == 1 ||
    EraChara.get(a).talent.get(26) == 1
  ) {
    await era.printAndWait(`「不可原谅啊，魔王……」`);
  } else {
    await era.printAndWait(`「打个魔王来看看！」`);
  }
}

/**
 * gohoubi_request_koujo_k14：迎击战果奖赏请求口上。按
 * CFLAG:A:504（要求奖赏）分档，台词已填（%SAVESTR:A% → chara_callname(a)）。
 */
async function gohoubi_request_koujo_k14(rand) {
  void rand;
  const a = era_flag.target;

  if (EraChara.get(a).cflag.get(504) == 0) {
    await era.printAndWait(`${chara_callname(a)}提出了想要钱当报酬。`);
  } else if (
    EraChara.get(a).cflag.get(504) == 1 ||
    EraChara.get(a).cflag.get(504) == 2 ||
    EraChara.get(a).cflag.get(504) == 3
  ) {
    // 同一行输出：无后缀 PRINTFORM/PRINT 连续
    // 不换行，末行 PRINTFORMW 才收行。兽名三档的条件提到
    // 语句外当取值、文本留在输出语句里（一条输出语句对应一整行台词，#625）
    const beast_word =
      EraChara.get(a).cflag.get(504) == 1
        ? '狗'
        : EraChara.get(a).cflag.get(504) == 2
          ? '猪'
          : '马';
    await era.printAndWait(
      `${chara_callname(a)}提出了想要和` + beast_word + `进行交配的奖励。`,
    );
  } else if (EraChara.get(a).cflag.get(504) == 4) {
    await era.printAndWait(
      `${chara_callname(a)}提出了回来之后想与你接吻的奖励。`,
    );
  } else if (EraChara.get(a).cflag.get(504) == 5) {
    await era.printAndWait(`${chara_callname(a)}提出了想与你做爱的奖励。`);
  } else if (EraChara.get(a).cflag.get(504) == 6) {
    await era.printAndWait(`${chara_callname(a)}提出了想要精液的奖励。`);
  } else if (EraChara.get(a).cflag.get(504) == 7) {
    await era.printAndWait(`${chara_callname(a)}提出了想要海天盛筵的奖励。`);
  } else if (EraChara.get(a).cflag.get(504) == 8) {
    await era.printAndWait(`${chara_callname(a)}提出了饮用圣水的奖励。`);
  } else if (EraChara.get(a).cflag.get(504) == 9) {
    await era.printAndWait(`${chara_callname(a)}提出了童贞狩猎的奖励。`);
  }
}

/**
 * gohoubi_after_koujo_k14：战果奖赏口上（TARGET = A 后按
 * GET_KOJO_NUM 分派）。源直接读 TFLAG:18（choice 由调用方传入但不使用——
 * K14 与 K10 不同，源在函数体内读 TFLAG:18）。空模板骨架。
 */
async function gohoubi_after_koujo_k14(rand, cid, choice) {
  void rand;
  void cid;
  void choice;
  const a = era_flag.target;

  if (era_tflag.get(18) == 0) {
    await era.printAndWait('');
    return 0;
  } else if (era_tflag.get(18) == 1) {
    await era.printAndWait('');
    return 0;
  } else if (era_tflag.get(18) == 2) {
    if (EraChara.get(a).cflag.get(504) == 0) {
      await era.printAndWait('');
    } else if (EraChara.get(a).cflag.get(504) == 1) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else if (EraChara.get(a).cflag.get(504) == 2) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else if (EraChara.get(a).cflag.get(504) == 3) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else if (EraChara.get(a).cflag.get(504) == 4) {
      await era.printAndWait('');
    } else if (EraChara.get(a).cflag.get(504) == 5) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else if (EraChara.get(a).cflag.get(504) == 6) {
      await era.printAndWait('');
    } else if (EraChara.get(a).cflag.get(504) == 7) {
      if (EraChara.get(a).talent.get(0) == 1) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    } else if (EraChara.get(a).cflag.get(504) == 8) {
      await era.printAndWait('');
    } else if (EraChara.get(a).cflag.get(504) == 9) {
      if (EraChara.get(a).abl.get(2) > EraChara.get(a).abl.get(3)) {
        await era.printAndWait('');
      } else {
        await era.printAndWait('');
      }
    }
  }
}

/**
 * osioski_koujo_k14：迎击失败惩罚口上。直接读 TFLAG:18
 * 分档（choice 传入不使用）。空模板骨架。
 */
async function osioski_koujo_k14(rand, cid, choice) {
  void rand;
  void cid;
  void choice;
  const a = era_flag.target;

  if (era_tflag.get(18) == 0) {
    await era.printAndWait('');
  } else if (era_tflag.get(18) == 1) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) == 2) {
    if (EraChara.get(a).abl.get(17) >= 4) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) == 3) {
    if (EraChara.get(a).abl.get(17) >= 6) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) == 4) {
    if (EraChara.get(a).abl.get(21) >= 3) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) == 5) {
    if (
      EraChara.get(a).talent.get(88) == 1 ||
      EraChara.get(a).talent.get(76) == 1
    ) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_tflag.get(18) == 6) {
    await era.print('');
  } else if (era_tflag.get(18) == 7) {
    await era.print('');
  } else if (era_tflag.get(18) == 8) {
    await era.printAndWait('');
  } else if (era_tflag.get(18) == 9) {
    await era.printAndWait('');
  }
}

/**
 * gobi_koujo_k14：语尾口上（ARG:0 分档 0-5）。
 *
 * 文字在常量表 ere/data/gobi-koujo-const.js 的 14 号行；这里只留分发族
 * 的注册点，行内拼接由调用方做（#570）。迁 .kojo 后这一层随族一起删。
 *
 * @param {number} arg 情绪档位
 * @param {(n: number) => number} [rand] RAND:N 随机源（默认支三选一可注入）
 * @returns {string} 语尾文字
 */
function gobi_koujo_k14(arg, rand) {
  return gobi_text(14, arg, rand);
}

/**
 * 貴公子的口上子类（#857，与 KojoK4 / KojoK19 同款：钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`benki_koujo_family.register(14, benki_koujo_k14)` 之类），所以调用形状与
 * 台词本体一字未动。本类因此成了「K14 在哪些时机说话」的唯一清单。
 *
 * == 头部检查为什么不挪进 header_checks() ==
 *
 * 与 K4 / K19 同理：四道检查（口塞 / 失神 / 兽奸 / 死斗场，顺序见
 * `kojo_message_com_14` 头部）留在本体内，存量用例直调该函数来驱动检查本身。
 * 钩子只是外壳：检查顺序与结果与迁移前一致。
 *
 * == 三处实参适配 ==
 *
 * `gohoubi_after_koujo` / `osioski_koujo` 的本体沿用三参旧形状（第一位是旧引擎的
 * 全局随机源，已不用），族的签名是 (cid, choice)；`gohoubi_request_koujo` 迁移前
 * 注册的是零参闭包（本体不收实参）。三处原本都写在注册处，适配现在落在钩子上。
 */
class KojoK14 extends KojoBase {
  /** 指令分支体（四道头部检查在本体内，见类注释） */
  async select_com(...args) {
    return kojo_message_com_14(...args);
  }

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_14(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_14(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k14(...args);
  }

  /** 兽奸专用（头部检查 TEQUIP:89 岔入；不进族，与迁移前同） */
  async dog_kojo(...args) {
    return dog_kojo_14(...args);
  }

  /** 死斗场专用（头部检查 TEQUIP:55 岔入；不进族，与迁移前同） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_14(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k14(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k14(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k14(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k14(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k14(...args);
  }

  async ntr_koujo(...args) {
    return ntr_koujo_k14(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k14(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k14(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k14(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k14(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k14(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k14(...args);
  }

  /** 迁移前注册的是零参闭包：族的实参不进本体 */
  async gohoubi_request_koujo() {
    return gohoubi_request_koujo_k14();
  }

  /** 本体沿用迁移时的三参形状（第一个实参是旧引擎的全局随机源，已不用） */
  async gohoubi_after_koujo(cid, choice) {
    return gohoubi_after_koujo_k14(undefined, cid, choice);
  }

  /** 同上，本文件保留 osioski 的既有拼写（与 K0/K1 同族异拼，不改名） */
  async osioski_koujo(cid, choice) {
    return osioski_koujo_k14(undefined, cid, choice);
  }

  async gobi_koujo(...args) {
    return gobi_koujo_k14(...args);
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
}

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(14, KojoK14);

module.exports = {
  KojoK14,
  k14_kojo2,
  kojo_message_com_14,
  dog_kojo_14,
  kojo_message_palamcng_14,
  kojo_message_markcng_14,
  self_kojo_k14,
  dungeon_ryouzyoku_k14,
  dungeon_ryouzyoku_after_k14,
  benki_koujo_k14,
  dungeon_victory_k14,
  dungeon_attack_k14,
  colosseum_kojo_14,
  ntr_koujo_k14,
  exucution_koujo_k14,
  museum_koujo_k14,
  banishment_koujo_k14,
  public_exucution_koujo_k14,
  grotesque_koujo_k14,
  enterenemy_koujo_k14,
  gohoubi_request_koujo_k14,
  gohoubi_after_koujo_k14,
  osioski_koujo_k14,
  gobi_koujo_k14,
};
