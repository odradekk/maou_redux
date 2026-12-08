/* eslint-disable no-irregular-whitespace */
/**
 * @file 村娘口上 K11 莉莉：EVENTTRAIN / EVENTEND、全指令口上、兽奸与
 *       死斗场专用口上、参数/刻印/事件口上及非调教族全覆盖（issue #242）。
 *
 * 开发套件迁移（#828）：变量读写全部改走 ere/era-utils/ 的访问器，角色表
 * 用 EraChara.get(cid).<表>.get/set(序号)，一维表用 era_flag / era_tflag。
 * 例外：调教外事件码 kojo_event.first_kiss_event 是 self-kojo-event 的闭包
 * 承载属性（开发套件没有等价物），单字母全局 f 也没有对应的静态表，这两处
 * 保留原读法。
 *
 * == 姉妹判定（TARGET 是姐姐莉莉，NO:ASSI == 17 是妹妹玛奥） ==
 *
 * 助手是玛奥（角色 17）时，先互标肉亲关系（CFLAG:TARGET:21 = 317
 * 姐姐、CFLAG:ASSI:21 = 224 妹妹），随后 CFLAG:201 状态机在初调教
 * （0）与简易助手分支都对「ASSI 是否玛奥」分叉出姉妹相认/寻妹对峙两套
 * 台词。此后素质分档（屈服刻印/淫乱/爱慕/崩坏）与其余口上文件同构。
 *
 * == CALL K11_KOJO2 四处（初稿留成注释，本次复核改回真实调用） ==
 *
 * 崩坏后二回目以降、无助手、主人非男性（TALENT:MASTER:122==0）、助手非玛奥
 * 且无专属口上——四处 ELSEIF 分支只有一句 CALL K11_KOJO2，实现为 `await k11_kojo2();`，
 * 返回值不读（同 kojo-k4-stoic.js k4_kojo2 先例）。
 *
 * == 基准鉴别力自查（#242 复核补做，条件见 issue 讨论，工具化见 #298） ==
 *
 * 旧基准表的 2008 条记录里，SELECTCOM 0/1/2/3/5 沿用整段
 * 字面量拼接的旧生成法；SELECTCOM 6/7/8/9/10/11/12/13/14/15/16（本轮新增十一支）起改用
 * K10（#241）的逐行独立定位法——区间内每条非空白代码行各自包一层
 * `^\s*...\s*$`（大区间只取开头 8 行），真正多行、鉴别力更强，两种生成法
 * 在文件内并存，旧基准未随本轮重新生成（避免无关格式化改动）。全部基准逐条
 * 在全文里做精确子串计数：1744 条恰好命中 1 行/1 段，可视为具备真实
 * 鉴别力。余下
 * 264 条命中 >1 处，且经验证无法在不破坏 text-fidelity 逐句绑定
 * （find_printform 要求 n..m 窗口内首条 PRINTFORM 系行即目标句，向前/
 * 向后扩窗只要越过相邻语句自身的 PRINTFORM 行就会误绑定）的前提下继续
 * 收窄——60 条来自迁移前的既有前段（存在标志一档随 #859 删除，此处指它
 * 当时的处理器；EVENTTRAIN/K11_KOJO2/
 * EVENTEND），落在 CFLAG:400 魔族化分支与 K11_KOJO2 RAND 分档
 * 里逐句复现的对白段落内，按 issue 讨论保持现状、不再动；4 条来自
 * SELECTCOM 0/1/2（姉妹相认/魔族化前后两套台词在平行
 * 分支里逐字复现）；4 条来自 SELECTCOM 6（首吻/
 * 二回目以降两层里各一对逐字重复的对白句）；6 条来自 SELECTCOM 7
 * （处女/非处女子分档与二回目以降两层
 * 里各一对逐字重复的对白句）；4 条来自 SELECTCOM 9（初めて层淫乱/爱慕两支、二回目以降助手玛奥/非助手玛奥それ以外
 * 分档里各一对逐字重复的对白句）；2 条来自 SELECTCOM 11（助手玛奥二回目以降淫乱/爱慕两支共用同一句反问台词）；2 条来自 SELECTCOM
 * 14（淫乱初めて分支与二回目以降非助手玛奥分支共用同一句
 * 阴蒂夹刺激描写）；7 条来自 SELECTCOM 16（
 * 「夹在……乳房上的榨乳机，正在毫不留情地挤榨着母乳………」这句通用描写
 * 在初めて/二回目以降助手玛奥/非助手玛奥六个分支里逐字复现，且各自跟随不同
 * 的 CFLAG:317 写值，无法合并）；49 条来自 SELECTCOM 20（初めて层处女/非处女×助手玛奥/非助手玛奥×淫乱/爱慕/
 * それ以外多支共用同一句「被…一口气突入了」「处女的蜜穴被…贯通到底」
 * 「插进姐姐的小穴里了」等动作描写，二回目以降层助手玛奥/非助手玛奥两支的
 * 淫乱/爱慕/屈服刻印各档 RAND:3 分岔内同样共用「压在身下…一口气贯通到底」
 * 等描写，各自跟随不同的 CFLAG:321 写值与素质条件，无法合并）；53 条来自
 * SELECTCOM 21（初めて层处女×助手玛奥/非助手玛奥×淫乱/爱慕/それ以外多支与二回目以降层
 * 助手玛奥/非助手玛奥两支的淫乱/爱慕/屈服刻印各档 RAND:3/RAND:2 分岔内，
 * 共用「扶着…的腰，从背后进入了…的蜜穴之中」「一口气贯入到了最里面」等
 * 后背位动作描写的段落，且部分与 SELECTCOM 20 的正常位描写逐字重复，各自
 * 跟随不同的 CFLAG:322 写值与素质条件，无法合并）；11 条来自 SELECTCOM 22
 * （初めて层段级概览基准，前 8 行与其余口上文件里同样未填写的
 * 处女支模板骨架逐字相同，属已知的跨文件模板重复；该模板骨架自身
 * 的空 PRINTFORMW 行按 #235 先例整行定位即可、不强求唯一（空 PRINTFORMW
 * 在全文件出现 285 处）；初めて层非处女支助手玛奥三档
 * 共用同一句「被…抱在腿上，吸吮着乳头的同时侵犯着蜜穴……」收尾描写；
 * 二回目以降层助手玛奥それ以外档与非助手玛奥それ以外档共用
 * 同一句「被…抱在腿上，肆意玩弄着双乳，蜜穴也被持续侵犯着……」；
 * 二回目以降层非助手玛奥淫乱/爱慕两档共用同一对
 * ABL:2 二态追问句「不，不行了……小穴……舒服得……要上天了啊啊啊」/
 * 「呜啊……小穴……实在是太舒服了啊啊啊」，各自跟随不同的 CFLAG:323 写值
 * 与素质条件，无法合并）；35 条来自 SELECTCOM 23（初めて层处女支
 * 空模板骨架，跨文件已知模式；初めて层爱慕/
 * それ以外档的下双腿展露描写句，与 COM20/21 的对应描写逐字或近逐字重复；
 * 二回目以降层
 * 助手玛奥淫乱/爱慕档 RAND:3/RAND:2 各分支内嵌套的 ABL:2 追问句/双腿展露
 * 描写句，与本文件其余 SELECTCOM 的同款素质分档句式重复；屈服刻印/それ以外
 * 档收尾句与双腿展露描写句重复；二回目以降层非助手玛奥
 * 淫乱/爱慕档三选一开场句各分支下嵌套的 ABL:2 追问句重复；非助手玛奥
 * 屈服刻印Lv3＋V感覚档双独立 RAND:2 结构里第一次抽样的两支收尾
 * 句重复；屈服刻印Lv3/それ以外档双腿被用手（强行）分开展露
 * 描写句重复，各自跟随不同的 CFLAG:324 写值与素质条件，无法合并）；27 条
 * 来自 SELECTCOM 26（初めて层三档共用同一句开场
 * 邀约台词『姐姐还没体会过肛交吗♡ 保证会让你舒服上天的♡ 嘿嘿嘿！』，仅
 * 助手玛奥支特有；非淫乱两档共用的贯入动作描写句；「好舒服……已经舒服得……没有办法思考了
 * 啊啊啊♡」一类跨文件反复出现的高潮通用句，与本文件其余 SELECTCOM
 * 同款素质分档重复；二回目以降层 RAND:3 三选一各分支内的
 * 过程描写/追问句，跨助手玛奥与非助手玛奥、跨淫乱/爱慕/それ以外/A感覚
 * Lv3以上多档重复出现，各自跟随不同的 CFLAG:327 写值与素质条件，无法
 * 合并）。SELECTCOM
 * 3/5/6/7/8/9/10/11/12/13/14/15/16/19/20/21/22/23/26 内非 print 语句
 * 自身收尾行的基准（检查 SIF/RETURN、CFLAG 计数器赋值）已仿 K9（#240
 * commit 9716dee）的修正法向外扩窗到唯一邻行——只有 era.print(/
 * era.printAndWait( 语句自己收尾行的 `:N` 基准绝不参与扩窗（kojo-text-
 * fidelity 靠它做逐语句字面量绑定，扩窗会误绑邻行台词）。这 264 条即便
 * 行号变动，落点也只会落到另一处内容完全相同的复现段落，不会静默通过
 * 成不相关文本——风险画像与结构性关键字基准（如裸 `RETURN 0`）不同，后者
 * 才是真正的零鉴别力。
 *
 * == 指令口上（#863） ==
 *
 * 指令口上不再是一个按 SELECTCOM 逐段 if 的巨型函数：每个指令一个
 * `com_<编号>` 方法，由工厂的 `run_select_com` 按训练指令枚举
 * （`TRAIN_COMMAND` / `ADVANCED_TRAIN_COMMAND`）反查；头部检查收在
 * `header_checks()`，共用读取面由 `bind_ctx(rand)` 提供。模块导出的
 * `kojo_message_com_11` 是薄壳，走基类模板方法（头部检查 → 指令方法）。
 *
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tflag = require('#/era-utils/era-tflag');
const { piercing_state } = require('#/system/train/piercing-state');
const era_flag = require('#/era-utils/era-flag');
const { heart } = require('#/kojo/kojo-text');
const kojo_event = require('#/utils/self-kojo-event');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { is_virgin } = require('#/utils/chara-utils');
const { PALAMLV } = require('#/data/palam-level-const');
const { KojoBase } = require('#/kojo/kojo-base');
const { register_kojo, run_select_com } = require('#/kojo/kojo-factory');
const k11_event_train_kojo = require('#/kojo/kojo-k11-lily/event-train.kojo');
const k11_event_end_kojo = require('#/kojo/kojo-k11-lily/event-end.kojo');
const k11_palamcng_kojo = require('#/kojo/kojo-k11-lily/palamcng.kojo');
const k11_markcng_kojo = require('#/kojo/kojo-k11-lily/markcng.kojo');
const k11_self_kojo = require('#/kojo/kojo-k11-lily/self.kojo');
const k11_dungeon_ryouzyoku_kojo = require('#/kojo/kojo-k11-lily/dungeon-ryouzyoku.kojo');
const k11_dungeon_ryouzyoku_after_kojo = require('#/kojo/kojo-k11-lily/dungeon-ryouzyoku-after.kojo');
const k11_dungeon_victory_kojo = require('#/kojo/kojo-k11-lily/dungeon-victory.kojo');
const k11_dungeon_attack_kojo = require('#/kojo/kojo-k11-lily/dungeon-attack.kojo');
const k11_ntr_kojo = require('#/kojo/kojo-k11-lily/ntr.kojo');
const k11_enterenemy_kojo = require('#/kojo/kojo-k11-lily/enterenemy.kojo');
const k11_gohoubi_request_kojo = require('#/kojo/kojo-k11-lily/gohoubi-request.kojo');
const k11_com_kojo = require('#/kojo/kojo-k11-lily/com.kojo');

/** RAND:N 的默认随机源（本文件的 on() 事件处理器不经分发注入 rand） */
const rand_n = default_rand;
/** MASTER 恒为角色 0（K1 kojo-k1-confident.js 同款先例） */
const MASTER = 0;

/**
 * EVENTTRAIN NORMAL 档：调教开始时的口上。
 *
 * 检查：FLAG:7 <= 0 跳过、TALENT:171 != 1 跳过；此后按
 * CFLAG:201 状态机推进：初调教（0，姉妹相认/寻妹对峙分档）→ 魔族化仅
 * 一次（<5 且 TALENT:314==9 未魔族化）→ NTR 再捕获（>=1 && CFLAG:650==1）
 * → 屈服刻印 Lv1/2/3（各一次）→ 淫乱（含魔族化分支）→ 爱慕（含魔族化
 * 分支）→ 崩坏 → 简易助手分支（TALENT:MASTER:122==0 或 ASSI<0 或助手
 * 非玛奥无专属口上 → K11_KOJO2；助手是玛奥 → CFLAG:202 三阶）。
 */
async function handle_train() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const assi = era_flag.assi; // NO:ASSI（ere 角色 ID 直接对应）
  const assi_name = chara_name(assi); // %SAVESTR:ASSI%
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }

  // 姉妹判定（助手是玛奥 → 互标肉亲关系）
  if (assi > 0 && assi == 17) {
    EraChara.get(target).cflag.set(21, 317);
    EraChara.get(assi).cflag.set(21, 224);
  }

  if (EraChara.get(target).cflag.get(201) == 0) {
    era.drawLine();
    if (assi > 0 && assi == 17) {
      // 姉妹相认（助手是玛奥）
      await k11_event_train_kojo['event-train-1']();
      await k11_event_train_kojo['event-train-2']({
        ASSISTANT: assi_name,
        TARGET: target_name,
        PLAYER: player_name,
      });
      await k11_event_train_kojo['event-train-3']();
      await k11_event_train_kojo['event-train-4']({
        ASSISTANT: assi_name,
        PLAYER: player_name,
      });
      await k11_event_train_kojo['event-train-5']({ ASSISTANT: assi_name });
      await k11_event_train_kojo['event-train-6']({
        ASSISTANT: assi_name,
        PLAYER: player_name,
        TARGET: target_name,
      });
      await k11_event_train_kojo['event-train-7']();
      await k11_event_train_kojo['event-train-8']({ ASSISTANT: assi_name });
      EraChara.get(target).cflag.set(202, 1);
    } else {
      // 寻妹对峙（无玛奥或助手非玛奥）
      await k11_event_train_kojo['event-train-9']();
      await k11_event_train_kojo['event-train-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      await k11_event_train_kojo['event-train-11']();
      await k11_event_train_kojo['event-train-12']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      await k11_event_train_kojo['event-train-13']();
      await k11_event_train_kojo['event-train-14']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      await k11_event_train_kojo['event-train-15']();
      await k11_event_train_kojo['event-train-16']({ TARGET: target_name });
      await k11_event_train_kojo['event-train-17']({ PLAYER: player_name });
      await k11_event_train_kojo['event-train-18']({ TARGET: target_name });
      await k11_event_train_kojo['event-train-19']();
      await k11_event_train_kojo['event-train-20']();
    }
    EraChara.get(target).cflag.set(201, 1);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).cflag.get(400) == 0 &&
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    // 魔族化（１回のみ，初回调教后、陷落前）
    await era.printAndWait(''); // PRINTFORMW 空行
    EraChara.get(target).cflag.set(400, 2);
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
      era.drawLine();
      await era.printAndWait(''); // PRINTFORMW 空行
      EraChara.get(target).cflag.set(650, 0);
    } else {
      era.drawLine();
      await era.printAndWait(''); // PRINTFORMW 空行
      EraChara.get(target).cflag.set(650, 0);
    }
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 2 &&
    EraChara.get(target).mark.get(2) == 1
  ) {
    // 屈服刻印Lv1
    era.drawLine();
    await k11_event_train_kojo['event-train-21']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 2);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 3 &&
    EraChara.get(target).mark.get(2) == 2
  ) {
    // 屈服刻印Lv2
    era.drawLine();
    await k11_event_train_kojo['event-train-22']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(201, 3);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 4 &&
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv3
    era.drawLine();
    await k11_event_train_kojo['event-train-23']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    EraChara.get(target).cflag.set(201, 4);
    return 1;
  } else if (
    EraChara.get(target).cflag.get(201) < 5 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).talent.get(314) != 9
  ) {
    // 淫乱
    era.drawLine();
    await k11_event_train_kojo['event-train-24']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    if (EraChara.get(target).talent.get(0) == 1) {
      await k11_event_train_kojo['event-train-25']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k11_event_train_kojo['event-train-26']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(201, 5);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).cflag.get(201) < 6 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 1
  ) {
    // 淫乱+魔族化（调教前从魔族/初回调教后魔族/陥落后魔族三档）
    era.drawLine();
    if (EraChara.get(target).cflag.get(400) == 1) {
      await k11_event_train_kojo['event-train-27']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (EraChara.get(target).talent.get(0) == 1) {
        await k11_event_train_kojo['event-train-28']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_event_train_kojo['event-train-29']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else if (EraChara.get(target).cflag.get(400) == 2) {
      await k11_event_train_kojo['event-train-30']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (EraChara.get(target).talent.get(0) == 1) {
        await k11_event_train_kojo['event-train-31']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_event_train_kojo['event-train-32']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    } else {
      await era.printAndWait(''); // PRINTFORMW 空行（陥落后に魔族）
      EraChara.get(target).cflag.set(201, 6);
      return 1;
    }
  } else if (
    EraChara.get(target).cflag.get(201) < 7 &&
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).talent.get(314) != 9 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    // 爱慕
    era.drawLine();
    await k11_event_train_kojo['event-train-33']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    if (EraChara.get(target).talent.get(0) == 1) {
      await k11_event_train_kojo['event-train-34']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k11_event_train_kojo['event-train-35']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    EraChara.get(target).cflag.set(201, 7);
    return 1;
  } else if (
    EraChara.get(target).talent.get(314) == 9 &&
    EraChara.get(target).cflag.get(201) < 8 &&
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).talent.get(76) == 0
  ) {
    // 爱慕+魔族化（调教前从魔族/初回调教后魔族/陥落后魔族三档）
    era.drawLine();
    if (EraChara.get(target).cflag.get(400) == 1) {
      await k11_event_train_kojo['event-train-36']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (EraChara.get(target).talent.get(0) == 1) {
        await k11_event_train_kojo['event-train-37']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_event_train_kojo['event-train-38']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else if (EraChara.get(target).cflag.get(400) == 2) {
      await k11_event_train_kojo['event-train-39']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (EraChara.get(target).talent.get(0) == 1) {
        await k11_event_train_kojo['event-train-40']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_event_train_kojo['event-train-41']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    } else {
      await era.printAndWait(''); // PRINTFORMW 空行（陥落后に魔族）
      EraChara.get(target).cflag.set(201, 8);
      return 1;
    }
  } else if (
    EraChara.get(target).talent.get(9) == 1 &&
    EraChara.get(target).cflag.get(201) < 9
  ) {
    // 崩坏
    era.drawLine();
    await k11_event_train_kojo['event-train-42']({ TARGET: target_name });
    EraChara.get(target).cflag.set(201, 9);
    return 1;
  } else if (EraChara.get(target).talent.get(9) == 1) {
    // 崩坏后（已崩坏，二回目以降）
    await k11_kojo2(); // CALL K11_KOJO2
  } else if (assi < 0) {
    // 无助手
    await k11_kojo2(); // CALL K11_KOJO2
  } else if (EraChara.get(MASTER).talent.get(122) == 0) {
    // 主人非男性时二回目以降（简易助手口上不适用）
    await k11_kojo2(); // CALL K11_KOJO2
  } else if (assi == 17) {
    // 简易助手口上（助手是玛奥）：CFLAG:202 三阶
    era.drawLine();
    if (EraChara.get(target).cflag.get(202) == 0) {
      // 初めて
      if (
        EraChara.get(target).talent.get(85) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        // 已持爱慕，爱慕取得时初口上（陷落事件）已发生过
        await k11_event_train_kojo['event-train-43']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        await k11_event_train_kojo['event-train-44']();
        await k11_event_train_kojo['event-train-45']({
          ASSISTANT: assi_name,
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).talent.get(0) == 1) {
          await k11_event_train_kojo['event-train-46']();
          await k11_event_train_kojo['event-train-47']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_event_train_kojo['event-train-48']();
          await k11_event_train_kojo['event-train-49']({
            TARGET: target_name,
            PLAYER: player_name,
            ASSISTANT: assi_name,
          });
        }
        EraChara.get(target).cflag.set(202, 2);
      } else if (
        EraChara.get(target).talent.get(76) == 1 &&
        EraChara.get(target).cflag.get(201) >= 5
      ) {
        // 已持淫乱，淫乱取得时初口上（陷落事件）已发生过
        await k11_event_train_kojo['event-train-50']({
          TARGET: target_name,
          ASSISTANT: assi_name,
        });
        await k11_event_train_kojo['event-train-51']();
        if (EraChara.get(target).talent.get(0) == 1) {
          await k11_event_train_kojo['event-train-52']();
          await k11_event_train_kojo['event-train-53']();
          await k11_event_train_kojo['event-train-54']({
            ASSISTANT: assi_name,
            TARGET: target_name,
          });
          await k11_event_train_kojo['event-train-55']();
          await k11_event_train_kojo['event-train-56']({
            ASSISTANT: assi_name,
            TARGET: target_name,
          });
        } else {
          await k11_event_train_kojo['event-train-57']();
          await k11_event_train_kojo['event-train-58']();
          await k11_event_train_kojo['event-train-59']({
            ASSISTANT: assi_name,
            TARGET: target_name,
          });
        }
        EraChara.get(target).cflag.set(202, 2);
      } else {
        // それ以外（未持爱慕/淫乱，或未曾陷落）
        await k11_event_train_kojo['event-train-60']({ ASSISTANT: assi_name });
        await k11_event_train_kojo['event-train-61']();
        await k11_event_train_kojo['event-train-62']();
        if (EraChara.get(target).talent.get(0) == 1) {
          await k11_event_train_kojo['event-train-63']();
        } else {
          await k11_event_train_kojo['event-train-64']();
          await k11_event_train_kojo['event-train-65']({ TARGET: target_name });
          await k11_event_train_kojo['event-train-66']();
        }
        await k11_event_train_kojo['event-train-67']();
        await k11_event_train_kojo['event-train-68']();
        await k11_event_train_kojo['event-train-69']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(202, 1);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(202) == 1 &&
      era_flag.kojo_switch == 2 &&
      (EraChara.get(target).talent.get(85) == 1 ||
        EraChara.get(target).talent.get(76) == 1)
    ) {
      // 二回目以降（爱慕＆淫乱取得时）
      if (EraChara.get(target).talent.get(85) == 1) {
        // 爱慕
        await k11_event_train_kojo['event-train-70']();
        await k11_event_train_kojo['event-train-71']({
          TARGET: target_name,
          PLAYER: player_name,
          ASSISTANT: assi_name,
        });
        await k11_event_train_kojo['event-train-72']();
        await k11_event_train_kojo['event-train-73']();
        await era.print(``); // PRINTL 空行
        await k11_event_train_kojo['event-train-74']({ ASSISTANT: assi_name });
        EraChara.get(target).cflag.set(202, 2);
      } else if (EraChara.get(target).talent.get(76) == 1) {
        // 淫乱
        await k11_event_train_kojo['event-train-75']();
        await k11_event_train_kojo['event-train-76']();
        await k11_event_train_kojo['event-train-77']();
        await k11_event_train_kojo['event-train-78']({
          ASSISTANT: assi_name,
          PLAYER: player_name,
        });
        await k11_event_train_kojo['event-train-79']();
        await k11_event_train_kojo['event-train-80']({
          ASSISTANT: assi_name,
          TARGET: target_name,
        });
        await k11_event_train_kojo['event-train-81']();
        await k11_event_train_kojo['event-train-82']({
          ASSISTANT: assi_name,
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(202, 2);
      }
      return 1;
    } else if (
      EraChara.get(target).cflag.get(202) >= 2 &&
      era_flag.kojo_switch == 2
    ) {
      // 二回目以降（CFLAG:202 >= 2）
      if (EraChara.get(target).talent.get(85) == 1) {
        await k11_event_train_kojo['event-train-83']();
        await k11_event_train_kojo['event-train-84']();
        await k11_event_train_kojo['event-train-85']({
          ASSISTANT: assi_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(76) == 1) {
        await k11_event_train_kojo['event-train-86']();
        await k11_event_train_kojo['event-train-87']();
        await k11_event_train_kojo['event-train-88']({ PLAYER: player_name });
      }
      return 1;
    } else {
      // それ以外
      await k11_event_train_kojo['event-train-89']();
      await k11_event_train_kojo['event-train-90']({
        ASSISTANT: assi_name,
        TARGET: target_name,
      });
      await k11_event_train_kojo['event-train-91']();
      await k11_event_train_kojo['event-train-92']();
      return 1;
    }
  } else {
    // 口上のある助手が居ない場合（助手非玛奥，或无助手专属口上）
    await k11_kojo2(); // CALL K11_KOJO2
  }
}

/**
 * k11_kojo2：调教开始口上的二回目以降（助手无专属口上时，或
 * 简易助手三阶都命中默认档时的通用分档）。按「崩坏 → 反抗刻印Lv3 →
 * 屈服刻印Lv0/1/2/3（Lv3 再按 CFLAG:202 是否见过妹妹分档）→ 淫乱（含
 * 魔族化分支）→ 爱慕（含魔族化分支）」取首个命中；FLAG:7 == 2（全量模式）
 * 才出声，逐档 RAND 二/三选一。
 */
async function k11_kojo2() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%

  if (EraChara.get(target).talent.get(9) == 1 && era_flag.kojo_switch == 2) {
    // 崩坏
    era.drawLine();
    await k11_event_train_kojo['repeat-1']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) == 3 &&
    era_flag.kojo_switch == 2
  ) {
    // 反発刻印Lv3
    era.drawLine();
    await k11_event_train_kojo['repeat-2']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv0
    era.drawLine();
    await k11_event_train_kojo['repeat-3']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv1
    era.drawLine();
    await k11_event_train_kojo['repeat-4']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv2
    era.drawLine();
    await k11_event_train_kojo['repeat-5']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0 &&
    EraChara.get(target).talent.get(76) == 0 &&
    era_flag.kojo_switch == 2
  ) {
    // 屈服刻印Lv3＋爱慕/淫乱無し（按 CFLAG:202 是否见过妹妹分档）
    era.drawLine();
    if (EraChara.get(target).cflag.get(202) >= 1) {
      if (rand_n(2) == 0) {
        await k11_event_train_kojo['repeat-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_event_train_kojo['repeat-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      if (rand_n(2) == 0) {
        await k11_event_train_kojo['repeat-8']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k11_event_train_kojo['repeat-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 淫乱（含魔族化分支）
    era.drawLine();
    if (EraChara.get(target).talent.get(314) == 9) {
      if (rand_n(3) == 0) {
        await k11_event_train_kojo['repeat-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k11_event_train_kojo['repeat-11']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k11_event_train_kojo['repeat-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      if (rand_n(3) == 0) {
        await k11_event_train_kojo['repeat-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k11_event_train_kojo['repeat-14']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k11_event_train_kojo['repeat-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    era_flag.kojo_switch == 2
  ) {
    // 爱慕（含魔族化分支）
    era.drawLine();
    if (EraChara.get(target).talent.get(314) == 9) {
      if (rand_n(3) == 0) {
        await k11_event_train_kojo['repeat-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k11_event_train_kojo['repeat-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_event_train_kojo['repeat-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      if (rand_n(3) == 0) {
        await k11_event_train_kojo['repeat-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) == 0) {
        await k11_event_train_kojo['repeat-20']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_event_train_kojo['repeat-21']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    }
    return 1;
  }
  return 0; // 隐式（ENDIF 后 RETURN 0，见文件头）
}

/**
 * EVENTEND NORMAL 档：调教结束时的口上。
 *
 * 检查（含角色死亡 BASE:0 <= 0 跳过）：FLAG:7 <= 0 跳过、TALENT:171
 * != 1 跳过、角色已死亡跳过。
 * 无 → 屈服刻印Lv1以下+爱慕无 → 屈服刻印Lv2+爱慕无 → 屈服刻印Lv3+爱慕
 * 无 → 淫乱（按体力 500 分档）→ 爱慕（按体力 500 分档）」取首个命中，均
 * 判 CFLAG:202（是否见过妹妹）分支正文。
 */
async function handle_end() {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  if (era_flag.kojo_switch <= 0) {
    return 0;
  }
  if (EraChara.get(target).base.get(0) <= 0) {
    return 0;
  }

  if (EraChara.get(target).talent.get(9) == 1 && era_flag.kojo_switch == 2) {
    // 崩坏
    era.drawLine();
    await k11_event_end_kojo['event-end-1']();
    return 1;
  } else if (
    EraChara.get(target).mark.get(3) == 3 &&
    (EraChara.get(target).talent.get(85) == 0 ||
      EraChara.get(target).talent.get(76) == 0)
  ) {
    // 反発刻印Lv3+爱慕无
    era.drawLine();
    if (EraChara.get(target).cflag.get(202) >= 1) {
      await k11_event_end_kojo['event-end-2']({
        PLAYER: player_name,
        TARGET: target_name,
      });
    } else {
      await k11_event_end_kojo['event-end-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) <= 1 &&
    (EraChara.get(target).talent.get(85) == 0 ||
      EraChara.get(target).talent.get(76) == 0)
  ) {
    // 屈服刻印Lv1以下+爱慕无
    era.drawLine();
    if (EraChara.get(target).cflag.get(202) >= 1) {
      await k11_event_end_kojo['event-end-4']({ TARGET: target_name });
    } else {
      await k11_event_end_kojo['event-end-5']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 2 &&
    (EraChara.get(target).talent.get(85) == 0 ||
      EraChara.get(target).talent.get(76) == 0)
  ) {
    // 屈服刻印Lv2+爱慕无
    era.drawLine();
    if (EraChara.get(target).cflag.get(202) >= 1) {
      await k11_event_end_kojo['event-end-6']({ TARGET: target_name });
    } else {
      await k11_event_end_kojo['event-end-7']({ TARGET: target_name });
    }
    return 1;
  } else if (
    EraChara.get(target).mark.get(2) == 3 &&
    EraChara.get(target).talent.get(85) == 0
  ) {
    // 屈服刻印Lv3+爱慕无
    era.drawLine();
    await k11_event_end_kojo['event-end-8']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    // 淫乱(体力500以上)
    era.drawLine();
    await k11_event_end_kojo['event-end-9']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(76) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    // 淫乱(体力500未満)
    era.drawLine();
    await k11_event_end_kojo['event-end-10']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) >= 500
  ) {
    // 爱慕(体力500以上)
    era.drawLine();
    await k11_event_end_kojo['event-end-11']({ TARGET: target_name });
    return 1;
  } else if (
    EraChara.get(target).talent.get(85) == 1 &&
    EraChara.get(target).base.get(0) <= 500
  ) {
    // 爱慕(体力500未満)
    era.drawLine();
    await k11_event_end_kojo['event-end-12']({ TARGET: target_name });
    return 1;
  }
  return 0; // 隐式（ENDIF 后 RETURN 0，见文件头）
}

/**
 * 指令口上共用的读取面（#863）：各 com_<编号> 方法按需取用。
 *
 * 与原巨型函数开头的局部变量同义，只是每次调用取一次当前状态。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {object} 各 com 方法解构使用
 */
function bind_ctx(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;
  const player = era_flag.player;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(player); // %SAVESTR:PLAYER%
  const master_name = chara_name(MASTER); // %SAVESTR:MASTER%
  const assi_name = era_flag.assi >= 0 ? chara_name(era_flag.assi) : ''; // %SAVESTR:ASSI%
  const assi_mao =
    era_flag.assi > 0 && era_flag.assiplay && era_flag.assi === 17;
  return {
    rand_n,
    target,
    player,
    target_name,
    player_name,
    master_name,
    assi_name,
    assi_mao,
  };
}

async function dog_kojo_11(rand) {
  const rand_n = rand ?? default_rand;
  const target = era_flag.target;

  if (era_flag.selectcom === 0) {
    if (EraChara.get(target).cflag.get(301) === 0) {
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
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 7（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 6（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 5（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 4（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 2 &&
        (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 3（变量语义：CFLAG 族，301）
        EraChara.get(target).cflag.set(301, 3);
      } else if (
        EraChara.get(target).mark.get(2) <= 1 &&
        (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:301  = 2（变量语义：CFLAG 族，301）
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
      // CFLAG:302  = 1（变量语义：CFLAG 族，302）
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 6（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 5（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 4（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 3（变量语义：CFLAG 族，302）
        EraChara.get(target).cflag.set(302, 3);
      } else if (
        EraChara.get(target).cflag.get(302) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:302  = 2（变量语义：CFLAG 族，302）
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
      // CFLAG:TARGET:306  = 1（变量语义：CFLAG 族，TARGET:306）
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 6（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 5（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 4（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 3（变量语义：CFLAG 族，306）
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:306  = 2（变量语义：CFLAG 族，306）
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
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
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
      // CFLAG:307  = 1（变量语义：CFLAG 族，307）
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 6（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 5（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 4（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 3（变量语义：CFLAG 族，307）
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:307  = 2（变量语义：CFLAG 族，307）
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
      // CFLAG:TARGET:310  = 1（变量语义：CFLAG 族，TARGET:310）
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 6（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 5（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 4（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 3（变量语义：CFLAG 族，310）
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:310  = 2（变量语义：CFLAG 族，310）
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
      // CFLAG:322  = 1（变量语义：CFLAG 族，322）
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
        // CFLAG:322  = 7（变量语义：CFLAG 族，322）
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
        // CFLAG:322  = 6（变量语义：CFLAG 族，322）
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
        // CFLAG:322  = 5（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 4（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:322  = 3（变量语义：CFLAG 族，322）
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');

        // CFLAG:322  = 2（变量语义：CFLAG 族，322）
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
      // CFLAG:TARGET:328  = 1（变量语义：CFLAG 族，TARGET:328）
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 7（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 6（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:328  = 5（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(328) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 4（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(328) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 3（变量语义：CFLAG 族，328）
        EraChara.get(target).cflag.set(328, 3);
      } else if (
        EraChara.get(target).cflag.get(328) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:328  = 2（变量语义：CFLAG 族，328）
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
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 7（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 6（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(331) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
        // CFLAG:331  = 5（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 4（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(331) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 3（变量语义：CFLAG 族，331）
        EraChara.get(target).cflag.set(331, 3);
      } else if (
        EraChara.get(target).cflag.get(331) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:331  = 2（变量语义：CFLAG 族，331）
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
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 7（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 6（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 5（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(332) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 4（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(332) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:332  = 3（变量语义：CFLAG 族，332）
        EraChara.get(target).cflag.set(332, 3);
      } else if (
        EraChara.get(target).cflag.get(332) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:332  = 2（变量语义：CFLAG 族，332）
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
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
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
        // CFLAG:335  = 7（变量语义：CFLAG 族，335）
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
        // CFLAG:335  = 6（变量语义：CFLAG 族，335）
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
        // CFLAG:335  = 5（变量语义：CFLAG 族，335）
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
        // CFLAG:335  = 4（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(335) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        await era.printAndWait('');
        // CFLAG:335  = 3（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 3);
      } else if (
        EraChara.get(target).cflag.get(335) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:335  = 2（变量语义：CFLAG 族，335）
        EraChara.get(target).cflag.set(335, 2);
      }
      return 0;
    }
  }

  if (era_flag.selectcom === 37) {
    if (EraChara.get(target).cflag.get(338) === 0) {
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
        EraChara.get(target).talent.get(136) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 6（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 5（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(16) >= 5 &&
        (EraChara.get(target).cflag.get(338) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.print('');
        // CFLAG:338  = 4（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(338) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 3（变量语义：CFLAG 族，338）
        EraChara.get(target).cflag.set(338, 3);
      } else if (
        EraChara.get(target).cflag.get(338) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:338  = 2（变量语义：CFLAG 族，338）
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
      // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
      EraChara.get(target).cflag.set(344, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(136) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 9 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 10（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 10);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 8 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 9);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 7 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 8);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 6 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 5 &&
        (EraChara.get(target).cflag.get(344) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(344) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 4);
      } else if (
        EraChara.get(target).abl.get(21) >= 3 &&
        (EraChara.get(target).cflag.get(344) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 3);
      } else if (
        EraChara.get(target).cflag.get(344) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await era.printAndWait('');
        // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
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
      (EraChara.get(target).cflag.get(444) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 4（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(444) < 3 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 3（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(444) < 2 || era_flag.kojo_switch === 2)
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 2（变量语义：CFLAG 族，444）
      EraChara.get(target).cflag.set(444, 2);
    } else if (
      EraChara.get(target).cflag.get(444) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await era.printAndWait('');
      // CFLAG:444  = 1（变量语义：CFLAG 族，444）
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
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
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
          // CFLAG:357  = 5（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 5);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 4（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(357) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:357  = 3（变量语义：CFLAG 族，357）
          EraChara.get(target).cflag.set(357, 3);
        } else if (
          EraChara.get(target).cflag.get(357) <= 1 ||
          era_flag.kojo_switch === 2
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
 * kojo_message_palamcng_11：参数变动口上。
 * 首超润滑/欲情/耻情/恐怖 Lv2、四类首次绝顶与处女丧失。
 */
async function kojo_message_palamcng_11(rand) {
  const target = era_flag.target;
  const target_name = chara_name(target);
  const player = era_flag.player;
  const player_name = chara_name(player);
  const weapon_doggy =
    EraChara.get(player).talent.get(121) === 0 &&
    EraChara.get(player).talent.get(122) === 0
      ? '震动假阳具'
      : '阴茎';
  void rand;

  if (era_flag.assi > 0 && era_flag.assiplay && era_flag.assi !== 17) {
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

  const p1 =
    EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3);
  if (p1 > PALAMLV[2] && EraChara.get(target).cflag.get(221) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 50) {
        await k11_palamcng_kojo['palamcng-1']({ TARGET: target_name });
      } else {
        await k11_palamcng_kojo['palamcng-2']({ TARGET: target_name });
      }
    } else {
      if (era_flag.selectcom === 50) {
        await k11_palamcng_kojo['palamcng-3']({ TARGET: target_name });
      } else {
        await k11_palamcng_kojo['palamcng-4']({ TARGET: target_name });
      }
    }
    // CFLAG:TARGET:221  = 1（变量语义：CFLAG 族，TARGET:221）
    EraChara.get(target).cflag.set(221, 1);
  }

  const p2 =
    EraChara.get(target).param.get(5) + EraChara.get(target).delta.get(5);
  if (p2 > PALAMLV[2] && EraChara.get(target).cflag.get(222) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      if (era_flag.selectcom === 51) {
        await k11_palamcng_kojo['palamcng-5']({ TARGET: target_name });
      } else {
        await k11_palamcng_kojo['palamcng-6']({ TARGET: target_name });
      }
    } else {
      if (era_flag.selectcom === 51) {
        await k11_palamcng_kojo['palamcng-7']({ TARGET: target_name });
      } else {
        await k11_palamcng_kojo['palamcng-8']({ TARGET: target_name });
      }
    }
    // CFLAG:222  = 1（变量语义：CFLAG 族，222）
    EraChara.get(target).cflag.set(222, 1);
  }

  const p3 =
    EraChara.get(target).param.get(8) + EraChara.get(target).delta.get(8);
  if (p3 > PALAMLV[2] && EraChara.get(target).cflag.get(223) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k11_palamcng_kojo['palamcng-9']({ TARGET: target_name });
    } else {
      await k11_palamcng_kojo['palamcng-10']({ TARGET: target_name });
    }
    // CFLAG:223  = 1（变量语义：CFLAG 族，223）
    EraChara.get(target).cflag.set(223, 1);
  }

  const p4 =
    EraChara.get(target).param.get(10) + EraChara.get(target).delta.get(10);
  if (p4 > PALAMLV[2] && EraChara.get(target).cflag.get(224) === 0) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k11_palamcng_kojo['palamcng-11']({ TARGET: target_name });
    } else {
      await k11_palamcng_kojo['palamcng-12']({ TARGET: target_name });
    }
    // CFLAG:224  = 1（变量语义：CFLAG 族，224）
    EraChara.get(target).cflag.set(224, 1);
  }

  if (
    EraChara.get(target).nowex.get(0) > 0 &&
    EraChara.get(target).cflag.get(225) === 0
  ) {
    if (EraChara.get(target).talent.get(85) === 1) {
      await k11_palamcng_kojo['palamcng-13']({ TARGET: target_name });
    } else {
      await k11_palamcng_kojo['palamcng-14']({ TARGET: target_name });
    }
    // CFLAG:225  = 1（变量语义：CFLAG 族，225）
    EraChara.get(target).cflag.set(225, 1);
  }

  if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k11_palamcng_kojo['palamcng-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k11_palamcng_kojo['palamcng-16']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k11_palamcng_kojo['palamcng-17']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    // CFLAG:TARGET:226  = 1（变量语义：CFLAG 族，TARGET:226）
    EraChara.get(target).cflag.set(226, 1);
  } else if (
    EraChara.get(target).nowex.get(1) > 0 &&
    EraChara.get(target).cflag.get(226) === 1
  ) {
    if (EraChara.get(target).talent.get(76) === 1 && era_tflag.get(60) === 1) {
      await k11_palamcng_kojo['palamcng-18']();
      await k11_palamcng_kojo['palamcng-19']({
        TARGET: target_name,
        WEAPON_DOGGY: weapon_doggy,
      });
      await k11_palamcng_kojo['palamcng-20']({ TARGET: target_name });
      await k11_palamcng_kojo['palamcng-21']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      era_tflag.get(60) === 1
    ) {
      await k11_palamcng_kojo['palamcng-22']();
      await k11_palamcng_kojo['palamcng-23']({
        TARGET: target_name,
        WEAPON_DOGGY: weapon_doggy,
      });
      await k11_palamcng_kojo['palamcng-24']();
      await k11_palamcng_kojo['palamcng-25']({ TARGET: target_name });
    } else if (era_tflag.get(60) === 1) {
      await k11_palamcng_kojo['palamcng-26']();
      await k11_palamcng_kojo['palamcng-27']({ TARGET: target_name });
    }
  }

  if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k11_palamcng_kojo['palamcng-28']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k11_palamcng_kojo['palamcng-29']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k11_palamcng_kojo['palamcng-30']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    // CFLAG:227  = 1（变量语义：CFLAG 族，227）
    EraChara.get(target).cflag.set(227, 1);
  } else if (
    EraChara.get(target).nowex.get(2) > 0 &&
    EraChara.get(target).cflag.get(227) === 1
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k11_palamcng_kojo['palamcng-31']();
      await k11_palamcng_kojo['palamcng-32']({ TARGET: target_name });
      await k11_palamcng_kojo['palamcng-33']({ TARGET: target_name });
      await k11_palamcng_kojo['palamcng-34']({ TARGET: target_name });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k11_palamcng_kojo['palamcng-35']();
      await k11_palamcng_kojo['palamcng-36']({ TARGET: target_name });
      await k11_palamcng_kojo['palamcng-37']();
      await k11_palamcng_kojo['palamcng-38']({ TARGET: target_name });
    } else {
      await k11_palamcng_kojo['palamcng-39']();
      await k11_palamcng_kojo['palamcng-40']({ TARGET: target_name });
      await k11_palamcng_kojo['palamcng-41']();
      await k11_palamcng_kojo['palamcng-42']({ TARGET: target_name });
    }
  }

  if (
    EraChara.get(target).nowex.get(3) > 0 &&
    EraChara.get(target).cflag.get(228) === 0
  ) {
    if (EraChara.get(target).talent.get(76) === 1) {
      await k11_palamcng_kojo['palamcng-43']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else if (EraChara.get(target).talent.get(85) === 1) {
      await k11_palamcng_kojo['palamcng-44']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k11_palamcng_kojo['palamcng-45']({ TARGET: target_name });
    }
    // CFLAG:TARGET:228  = 1（变量语义：CFLAG 族，TARGET:228）
    EraChara.get(target).cflag.set(228, 1);
  }

  const pain =
    EraChara.get(target).delta.get(11) + EraChara.get(target).delta.get(12);
  if (era_tflag.get(3) === 1 && EraChara.get(target).cflag.get(229) === 0) {
    if (era_tflag.get(20) === 1) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (pain < 500 || era_tflag.get(150) === 1)
      ) {
        await k11_palamcng_kojo['palamcng-46']({
          WEAPON_DOGGY: weapon_doggy,
          TARGET: target_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (pain < 500 || era_tflag.get(150) === 1)
      ) {
        await k11_palamcng_kojo['palamcng-47']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_palamcng_kojo['palamcng-48']({ TARGET: target_name });
      }
    } else {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_palamcng_kojo['palamcng-49']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_palamcng_kojo['palamcng-50']({ TARGET: target_name });
      } else {
        await k11_palamcng_kojo['palamcng-51']({ TARGET: target_name });
      }
    }
    // CFLAG:TARGET:229  = 1（变量语义：CFLAG 族，TARGET:229）
    EraChara.get(target).cflag.set(229, 1);
  }
}

/** kojo_message_markcng_11：四类 Lv3 刻印取得口上。 */
async function kojo_message_markcng_11(rand) {
  const target = era_flag.target;
  const target_name = chara_name(target);
  const player_name = chara_name(era_flag.player);
  void rand;

  if (era_flag.assi > 0 && era_flag.assiplay && era_flag.assi !== 17) {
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
    if (
      EraChara.get(target).talent.get(85) === 1 ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      await k11_markcng_kojo['markcng-1']({ TARGET: target_name });
    } else {
      await k11_markcng_kojo['markcng-2']({ TARGET: target_name });
    }
    // CFLAG:297  = 1（变量语义：CFLAG 族，297）
    EraChara.get(target).cflag.set(297, 1);
  }

  if (era_tflag.get(23) === 3 && EraChara.get(target).cflag.get(298) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      await k11_markcng_kojo['markcng-3']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    } else {
      await k11_markcng_kojo['markcng-4']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    // CFLAG:298  = 1（变量语义：CFLAG 族，298）
    EraChara.get(target).cflag.set(298, 1);
  }

  if (era_tflag.get(24) === 3 && EraChara.get(target).cflag.get(299) === 0) {
    await k11_markcng_kojo['markcng-5']({
      TARGET: target_name,
      PLAYER: player_name,
    });
    // CFLAG:299  = 1（变量语义：CFLAG 族，299）
    EraChara.get(target).cflag.set(299, 1);
  }

  if (era_tflag.get(21) === 3 && EraChara.get(target).cflag.get(300) === 0) {
    if (
      EraChara.get(target).talent.get(85) === 1 ||
      EraChara.get(target).talent.get(76) === 1
    ) {
      await k11_markcng_kojo['markcng-6']({ TARGET: target_name });
    } else {
      await k11_markcng_kojo['markcng-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
    }
    // CFLAG:300  = 1（变量语义：CFLAG 族，300）
    EraChara.get(target).cflag.set(300, 1);
  }
}

/** self_kojo_k11：调教后、晨间与妊娠事件口上。 */
async function self_kojo_k11(ctx, rand) {
  const target = era_flag.target;
  const target_name = chara_name(target);
  const player_name = chara_name(era_flag.player);
  const master_name = chara_name(MASTER);
  const assi_name = chara_name(era_flag.assi);
  const q = ctx.q;
  const s = ctx.s;
  // F 是无专用生产者的单字母全局，开发套件没有覆盖它的静态表，保留直接读取（恒 || 0 兜底）。
  const f = era.get('f:0') || 0;
  const cstr2 = EraChara.get(target).cstr.get(2);
  const random = rand ?? rand_n;
  if (kojo_event.first_kiss_event === 1) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k11_self_kojo['self-1']({ TARGET: target_name });
    } else if (q === 1) {
      await k11_self_kojo['self-2']({
        ASSISTANT: assi_name,
        TARGET: target_name,
      });
    } else if (q === 2) {
      await k11_self_kojo['self-3']({ TARGET: target_name });
    } else {
      if (
        EraChara.get(target).talent.get(76) &&
        (EraChara.get(target).cflag.get(261) < 4 || era_flag.kojo_switch === 2)
      ) {
        await k11_self_kojo['self-4']({ TARGET: target_name });
        // CFLAG:261  = 4（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 4);
      } else if (
        EraChara.get(target).talent.get(85) &&
        (EraChara.get(target).cflag.get(261) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k11_self_kojo['self-5']({ TARGET: target_name });
        // CFLAG:261  = 3（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 3);
      } else if (
        EraChara.get(target).abl.get(31) >= 3 &&
        (EraChara.get(target).cflag.get(261) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_self_kojo['self-6']({ TARGET: target_name });
        // CFLAG:261  = 2（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 2);
      } else if (
        EraChara.get(target).cflag.get(261) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k11_self_kojo['self-7']({ TARGET: target_name });
        // CFLAG:261  = 1（变量语义：CFLAG 族，261）
        EraChara.get(target).cflag.set(261, 1);
      }
    }
  }

  if (kojo_event.first_kiss_event === 2) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k11_self_kojo['self-8']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 6（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 6);
    } else if (
      EraChara.get(target).talent.get(76) &&
      (EraChara.get(target).cflag.get(262) < 5 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-9']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 5（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 5);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(262) < 4 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-10']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 4（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 4);
    } else if (
      EraChara.get(target).abl.get(33) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-11']({
        ASSISTANT: assi_name,
        TARGET: target_name,
      });
      // CFLAG:262  = 3（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 3);
    } else if (
      EraChara.get(target).abl.get(22) >= 3 &&
      (EraChara.get(target).cflag.get(262) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-12']({
        TARGET: target_name,
        ASSISTANT: assi_name,
      });
      // CFLAG:262  = 2（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 2);
    } else if (
      EraChara.get(target).cflag.get(262) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k11_self_kojo['self-13']({
        ASSISTANT: assi_name,
        TARGET: target_name,
      });
      // CFLAG:262  = 1（变量语义：CFLAG 族，262）
      EraChara.get(target).cflag.set(262, 1);
    }
  }

  if (kojo_event.first_kiss_event === 3) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await k11_self_kojo['self-14']({ TARGET: target_name });
      // CFLAG:263  = 4（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 4);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-15']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).talent.get(85) &&
      (EraChara.get(target).cflag.get(263) < 3 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-16']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 3（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 3);
    } else if (
      EraChara.get(target).abl.get(16) >= 5 &&
      (EraChara.get(target).cflag.get(263) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-17']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 2（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 2);
    } else if (
      EraChara.get(target).cflag.get(263) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k11_self_kojo['self-18']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      // CFLAG:263  = 1（变量语义：CFLAG 族，263）
      EraChara.get(target).cflag.set(263, 1);
    }
  }

  if (kojo_event.first_kiss_event === 4) {
    if (EraChara.get(target).talent.get(9) === 1) {
      await era.printAndWait('');
      // CFLAG:264  = 3（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 3);
    } else if (
      EraChara.get(target).abl.get(2) >= 4 &&
      (EraChara.get(target).cflag.get(264) < 2 || era_flag.kojo_switch === 2)
    ) {
      if (random(2) === 0) {
        await k11_self_kojo['self-19']();
      } else {
        await k11_self_kojo['self-20']();
      }
      await k11_self_kojo['self-21']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      await k11_self_kojo['self-22']();
      await k11_self_kojo['self-23']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (s >= 3) {
        await era.printAndWait(
          `${target_name}被中出了${s}回之后，才精疲力尽而满意地松开了手………`,
        );
      }
      // CFLAG:264  = 2（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 2);
    } else if (
      EraChara.get(target).cflag.get(264) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k11_self_kojo['self-24']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      await k11_self_kojo['self-25']();
      await k11_self_kojo['self-26']();
      await era.printAndWait(
        `被中出了${s}回之后，精液缓缓从${target_name}的双腿之间渗出……`,
      );
      // CFLAG:264  = 1（变量语义：CFLAG 族，264）
      EraChara.get(target).cflag.set(264, 1);
    }
  }

  if (kojo_event.first_kiss_event === 5) {
    if (
      EraChara.get(target).talent.get(9) === 1 &&
      (EraChara.get(target).cflag.get(265) < 2 || era_flag.kojo_switch === 2)
    ) {
      await k11_self_kojo['self-27']({
        TARGET: target_name,
        MASTER: master_name,
      });
      // CFLAG:265  = 2（变量语义：CFLAG 族，265）
      EraChara.get(target).cflag.set(265, 2);
    } else {
      await k11_self_kojo['self-28']({
        TARGET: target_name,
        MASTER: master_name,
      });
      if (f === 1) {
        await k11_self_kojo['self-29']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else {
        await k11_self_kojo['self-30']({
          TARGET: target_name,
          MASTER: master_name,
        });
      }
      // CFLAG:265  = 1（变量语义：CFLAG 族，265）
      EraChara.get(target).cflag.set(265, 1);
    }
  }

  if (kojo_event.first_kiss_event === 6) {
    if (
      EraChara.get(target).talent.get(85) &&
      EraChara.get(target).mark.get(3) < 3
    ) {
      await era.printAndWait('');
    } else if (EraChara.get(target).mark.get(3) === 3) {
      await era.printAndWait('');
    } else if (EraChara.get(target).talent.get(76)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  if (kojo_event.first_kiss_event === 11) {
    if (EraChara.get(target).cflag.get(271) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k11_self_kojo['self-31']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k11_self_kojo['self-32']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k11_self_kojo['self-33']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k11_self_kojo['self-34']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) !== 9
      ) {
        await k11_self_kojo['self-35']();
      } else if (
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).cflag.get(1) !== 9
      ) {
        await k11_self_kojo['self-36']();
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k11_self_kojo['self-37']();
      } else {
        await k11_self_kojo['self-38']();
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k11_self_kojo['self-39']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k11_self_kojo['self-40']({
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) === 2) {
        await k11_self_kojo['self-41']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (EraChara.get(target).cflag.get(102) === 3) {
        await k11_self_kojo['self-42']({
          CSTR2: cstr2,
          TARGET: target_name,
          MASTER: master_name,
        });
      } else if (
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).talent.get(136) &&
        EraChara.get(target).cflag.get(1) !== 9
      ) {
        await k11_self_kojo['self-43']();
      } else if (
        EraChara.get(target).cflag.get(102) === 5 &&
        EraChara.get(target).cflag.get(1) !== 9
      ) {
        await k11_self_kojo['self-44']();
      } else if (EraChara.get(target).cflag.get(102) === 7) {
        await k11_self_kojo['self-45']();
      } else {
        await k11_self_kojo['self-46']();
      }
      // CFLAG:271  = 1（变量语义：CFLAG 族，271）
      EraChara.get(target).cflag.set(271, 1);
    }
  }

  if (kojo_event.first_kiss_event === 12) {
    if (EraChara.get(target).cflag.get(272) === 0) {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k11_self_kojo['self-47']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k11_self_kojo['self-48']({ TARGET: target_name });
      } else {
        await k11_self_kojo['self-49']();
      }
      // CFLAG:272  = 1（变量语义：CFLAG 族，272）
      EraChara.get(target).cflag.set(272, 1);
    } else {
      if (EraChara.get(target).talent.get(9) === 1) {
        await k11_self_kojo['self-50']({ TARGET: target_name });
      } else if (
        EraChara.get(target).talent.get(85) &&
        EraChara.get(target).cflag.get(102) === 1
      ) {
        await k11_self_kojo['self-51']({ TARGET: target_name });
      } else {
        await k11_self_kojo['self-52']();
      }
      // CFLAG:272  = 1（变量语义：CFLAG 族，272）
      EraChara.get(target).cflag.set(272, 1);
    }
  }

  if (kojo_event.first_kiss_event === 13) {
    if (
      EraChara.get(target).talent.get(85) ||
      EraChara.get(target).talent.get(76)
    ) {
      if (EraChara.get(target).talent.get(153)) {
        await k11_self_kojo['self-53']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(154)) {
        await k11_self_kojo['self-54']({ TARGET: target_name });
      }
    }
    // CFLAG:273  = 1（变量语义：CFLAG 族，273）
    EraChara.get(target).cflag.set(273, 1);
  }

  if (kojo_event.first_kiss_event === 14) {
    await k11_self_kojo['self-55']();
    // CFLAG:274  = 1（变量语义：CFLAG 族，274）
    EraChara.get(target).cflag.set(274, 1);
  }

  if (kojo_event.first_kiss_event === 999) {
    if (EraChara.get(target).talent.get(85)) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  }

  // TFLAG:13  = 0（变量语义：TFLAG 族，13）
  kojo_event.first_kiss_event = 0;

  return 0;
}

async function dungeon_ryouzyoku_k11() {
  const target = era_flag.target;
  const target_name = chara_name(target);

  if (EraChara.get(target).talent.get(0) === 1) {
    await k11_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-1']({
      TARGET: target_name,
    });
  } else {
    await k11_dungeon_ryouzyoku_kojo['dungeon-ryouzyoku-2']({
      TARGET: target_name,
    });
  }

  return 0;
}

// dungeon_ryouzyoku_after_k11
async function dungeon_ryouzyoku_after_k11() {
  const target = era_flag.target;
  const target_name = chara_name(target);

  if (EraChara.get(target).talent.get(0) === 1) {
    await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-1']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(1) > 20) {
      await era.print('');
      await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-2']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.print('');
      await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-3']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.print('');
      await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-4']({
        TARGET: target_name,
      });
    }
  } else {
    await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-5']({
      TARGET: target_name,
    });

    if (EraChara.get(target).exp.get(0) > 20) {
      await era.print('');
      await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-6']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(1) > 20) {
      await era.print('');
      await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-7']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(22) > 20) {
      await era.print('');
      await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-8']({
        TARGET: target_name,
      });
    }

    if (EraChara.get(target).exp.get(20) > 20) {
      await era.print('');
      await k11_dungeon_ryouzyoku_after_kojo['dungeon-ryouzyoku-after-9']({
        TARGET: target_name,
      });
    }
  }

  return 0;
}

// benki_koujo_k11
async function benki_koujo_k11(rand) {
  const a = era_flag.target;
  void rand;

  if (era_flag.benki_behavior === 0) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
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
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
  } else if (era_flag.benki_behavior === 3) {
    if (EraChara.get(a).talent.get(76) === 1) {
      await era.printAndWait('');
    } else if (EraChara.get(a).talent.get(85)) {
      await era.printAndWait('');
    } else if (EraChara.get(a).abl.get(16) >= 5) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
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
  }

  return 0;
}

// dungeon_victory_k11
async function dungeon_victory_k11(ctx, rand) {
  const random = rand ?? rand_n;
  const a = ctx.target;

  if (random(3) === 0) {
    await k11_dungeon_victory_kojo['dungeon-victory-1']();
  } else if (random(2) === 0) {
    await k11_dungeon_victory_kojo['dungeon-victory-2']();
  } else {
    await k11_dungeon_victory_kojo['dungeon-victory-3']();
  }

  if (
    (EraChara.get(a).base.get(0) * 100) / EraChara.get(a).maxbase.get(0) < 50 ||
    (EraChara.get(a).base.get(1) * 100) / EraChara.get(a).maxbase.get(1) < 50
  ) {
    await k11_dungeon_victory_kojo['dungeon-victory-4']();
  } else {
    await k11_dungeon_victory_kojo['dungeon-victory-5']();
  }

  return 0;
}

// dungeon_attack_k11
async function dungeon_attack_k11(ctx, rand) {
  const random = rand ?? rand_n;
  const target = ctx.target;

  if (EraChara.get(target).cflag.get(1) === 2) {
    if (random(3) === 0) {
      await k11_dungeon_attack_kojo['dungeon-attack-1']();
    } else if (random(2) === 0) {
      await k11_dungeon_attack_kojo['dungeon-attack-2']();
    } else {
      await k11_dungeon_attack_kojo['dungeon-attack-3']();
    }
  } else {
    if (random(3) === 0) {
      await k11_dungeon_attack_kojo['dungeon-attack-4']();
    } else if (random(2) === 0) {
      await k11_dungeon_attack_kojo['dungeon-attack-5']();
    } else {
      await k11_dungeon_attack_kojo['dungeon-attack-6']();
    }
  }
  return 0;
}

// colosseum_kojo_11
async function colosseum_kojo_11(rand) {
  const target = era_flag.target;
  void rand;

  if (era_flag.selectcom === 55) {
    if (EraChara.get(target).base.get(1) <= 0) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 56) {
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

  if (era_flag.selectcom === 31) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 5) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 21) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else if (era_tflag.get(400) === 206) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 27) {
    if (era_flag.assi > 0 && era_flag.assiplay) {
      await era.printAndWait('');
    } else if (era_tflag.get(400) === 206) {
      await era.printAndWait('');
    } else {
      await era.printAndWait('');
    }
    return 0;
  }

  if (era_flag.selectcom === 51) {
    await era.printAndWait('');
    return 0;
  }

  return 0;
}

// ntr_koujo_k11

// NTR 再捕获场景：P 是外部事件传入的场景编号（1-7、20）。
async function ntr_koujo_k11(_rand, p = 0) {
  const target = era_flag.target;
  const target_name = chara_name(target); // %SAVESTR:TARGET%
  const player_name = chara_name(era_flag.player); // %SAVESTR:PLAYER%
  const king_has_penis =
    era_flag.crazylord_gender === 0 || era_flag.crazylord_gender === 2;

  if (EraChara.get(target).cflag.get(650) === 0) {
    EraChara.get(target).cflag.set(650, 1); // CFLAG:650
  }

  if (p === 1) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k11_ntr_kojo['ntr-1']();
      // 同一行输出：无后缀 PRINTFORM 链，
      // 是互斥插入段（IF），PRINTFORMW 收行（#623）
      await era.printAndWait(
        `双手被抓住的${target_name}拼命挣扎着，但狂王只是哈哈大笑着用` +
          (king_has_penis ? `双腿之间的巨根` : `粗大的假阳具`) +
          `径直插入了${target_name}的处女蜜穴之中。`,
      );
      await k11_ntr_kojo['ntr-2']({ TARGET: target_name });
    } else {
      // 与上面同型（#623）
      await era.printAndWait(
        `双手被抓住的${target_name}拼命挣扎着，但狂王只是哈哈大笑着用` +
          (king_has_penis ? `双腿之间的巨根` : `粗大的假阳具`) +
          `径直插入了${target_name}的蜜穴之中。`,
      );
      await k11_ntr_kojo['ntr-3']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(651, 1); // CFLAG:651
  } else if (p === 2) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k11_ntr_kojo['ntr-4']();
      // 与上面同型（#623）
      await era.printAndWait(
        `${target_name}被` +
          (king_has_penis ? `狂王的巨根` : `粗大的假阳具`) +
          `撑开肛门，径直插了进去。在狂王的持续侵犯下，${target_name}不住地呻吟了起来。`,
      );
      if (EraChara.get(target).abl.get(3) >= 3) {
        await k11_ntr_kojo['ntr-5']({ TARGET: target_name });
      } else {
        await k11_ntr_kojo['ntr-6']({ TARGET: target_name });
      }
    } else {
      await k11_ntr_kojo['ntr-7']();
      // 与上面同型（#623）
      await era.printAndWait(
        `${target_name}的肛门被` +
          (king_has_penis ? `狂王的巨根` : `粗大的假阳具`) +
          `撑开了肛门，插了进去。`,
      );
      await k11_ntr_kojo['ntr-8']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(652, 1); // CFLAG:652
  } else if (p === 3) {
    if (EraChara.get(target).talent.get(136)) {
      await k11_ntr_kojo['ntr-9']({ TARGET: target_name });
    } else if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k11_ntr_kojo['ntr-10']({ TARGET: target_name });
    } else {
      await k11_ntr_kojo['ntr-11']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(653, 1); // CFLAG:653
  } else if (p === 4) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k11_ntr_kojo['ntr-12']();
      // 同一行输出：两互斥插入段 + PRINTFORMW 收行（#623）
      await era.printAndWait(
        (king_has_penis ? `狂王的巨根` : `粗大的假阳具`) +
          `持续地侵犯着${target_name}的蜜穴，${target_name}感受着交媾的快感，发出了甘甜的娇喘。`,
      );
      if (EraChara.get(target).abl.get(2) >= 3) {
        await k11_ntr_kojo['ntr-13']({ TARGET: target_name });
      } else {
        await k11_ntr_kojo['ntr-14']({ TARGET: target_name });
      }
    } else {
      await k11_ntr_kojo['ntr-15']();
      // 与上面同型（#623）
      await era.printAndWait(
        (king_has_penis ? `狂王的巨根` : `粗大的假阳具`) +
          `持续地侵犯着${target_name}的蜜穴，${target_name}不住地呻吟着。`,
      );
      if (EraChara.get(target).abl.get(2) >= 3) {
        await k11_ntr_kojo['ntr-16']({ TARGET: target_name });
      } else {
        await k11_ntr_kojo['ntr-17']({ TARGET: target_name });
      }
    }
    EraChara.get(target).cflag.set(654, 1); // CFLAG:654
  } else if (p === 5) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k11_ntr_kojo['ntr-18']({ TARGET: target_name });
    } else {
      await k11_ntr_kojo['ntr-19']();
      await k11_ntr_kojo['ntr-20']({ TARGET: target_name });
      if (king_has_penis) {
        await k11_ntr_kojo['ntr-21']();
      } else {
        await k11_ntr_kojo['ntr-22']();
      }
    }
    EraChara.get(target).cflag.set(655, 1); // CFLAG:655
  } else if (p === 6) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k11_ntr_kojo['ntr-23']({ TARGET: target_name });
    } else {
      await k11_ntr_kojo['ntr-24']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(656, 1); // CFLAG:656
  } else if (p === 7) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      await k11_ntr_kojo['ntr-25']({ TARGET: target_name });
    } else {
      await k11_ntr_kojo['ntr-26']({ TARGET: target_name });
    }
    EraChara.get(target).cflag.set(657, 1); // CFLAG:657
  } else if (p === 20) {
    if (
      EraChara.get(target).talent.get(76) ||
      EraChara.get(target).talent.get(85)
    ) {
      if (EraChara.get(target).cflag.get(102) === 1) {
        await k11_ntr_kojo['ntr-27']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_ntr_kojo['ntr-28']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
    } else {
      await k11_ntr_kojo['ntr-29']({ TARGET: target_name });
    }
  }

  return 0;
}

/** 处刑/展示类仅保留空台词槽；按各自事件编号输出一行空文本。 */
async function exucution_koujo_k11(event_no) {
  if ([4, 5, 6, 7].includes(event_no)) {
    await era.printAndWait('');
  }
}

async function museum_koujo_k11(event_no) {
  if ([0, 1, 2, 3, 4, 5, 6, 7, 8].includes(event_no)) {
    await era.printAndWait('');
  }
}

async function banishment_koujo_k11(event_no) {
  if ([0, 1, 2, 3, 4].includes(event_no)) {
    await era.printAndWait('');
  }
}

async function public_exucution_koujo_k11(event_no) {
  if ([0, 1, 2].includes(event_no)) {
    await era.printAndWait('');
  }
}

async function grotesque_koujo_k11(event_no) {
  if ([0, 1, 2, 3, 4, 5, 6].includes(event_no)) {
    await era.printAndWait('');
  }
}

/** 魔王被俘时，当前攻略角色进入迷宫的专属台词。 */
async function enterenemy_koujo_k11(ctx) {
  const a = ctx.target;
  if (EraChara.get(a).talent.get(76) === 1) {
    await k11_enterenemy_kojo['enterenemy-1']();
  } else if (EraChara.get(a).talent.get(85) === 1) {
    await k11_enterenemy_kojo['enterenemy-2']();
  } else {
    await k11_enterenemy_kojo['enterenemy-3']();
  }
}

/** 迎击成功后的奖赏请求说明；CFLAG:A:504 由 stronghold 门面承载。 */
async function gohoubi_request_koujo_k11(cid) {
  const a = cid;
  const name = chara_name(a);
  const request = EraChara.get(a).cflag.get(504);
  if (request === 0) {
    await k11_gohoubi_request_kojo['gohoubi-request-1']({ NAME: name });
  } else if (request >= 1 && request <= 3) {
    // IF/ELSEIF 的兽名分档 + 同一行输出：
    // 两条无后缀 PRINTFORM 不换行，末行 PRINTFORMW 才收行。兽名提到语句外，
    // 免得它落进模板字面量被当成插值记号（#600）
    const animal = ['', '狗', '猪', '马'][request];
    await era.printAndWait(`${name}提出了和` + animal + `进行兽交的请求`);
  } else if (request === 4) {
    await k11_gohoubi_request_kojo['gohoubi-request-2']({ NAME: name });
  } else if (request === 5) {
    await k11_gohoubi_request_kojo['gohoubi-request-3']({ NAME: name });
  } else if (request === 6) {
    await k11_gohoubi_request_kojo['gohoubi-request-4']({ NAME: name });
  } else if (request === 7) {
    await k11_gohoubi_request_kojo['gohoubi-request-5']({ NAME: name });
  } else if (request === 8) {
    await k11_gohoubi_request_kojo['gohoubi-request-6']({ NAME: name });
  } else if (request === 9) {
    await k11_gohoubi_request_kojo['gohoubi-request-7']({ NAME: name });
  }
}

/** 奖赏结果各档均为空台词槽；choice 即 TFLAG:18。 */
async function gohoubi_after_koujo_k11(cid, choice) {
  const request = EraChara.get(cid).cflag.get(504);
  if (
    choice === 0 ||
    choice === 1 ||
    (choice === 2 && request >= 0 && request <= 9)
  ) {
    await era.printAndWait('');
  }
  return 0;
}

/** 迎击失败惩罚各档均为空；6/7 使用 PRINT，其余使用 PRINTFORMW。 */
async function osioki_koujo_k11(cid, choice) {
  if (choice === 6 || choice === 7) {
    await era.print('');
  } else if (choice >= 0 && choice <= 9) {
    await era.printAndWait('');
  }
}

// aegi_k11 的呻吟表：索引与 SELECTCASE RAND:56 完全同序。
const VAGINAL_MOANS = [
  '更加…请更加激烈的侵犯这里…啊~…',
  '好厉害……好棒……啊啊~…',
  '啊呜~、嗯~…',
  '啊咕~…再来、在激烈一点…',
  '哈呜~！？　啊~…啊嗯、感、感觉太强了…',
  '嘿嗯、啊~、啊~、呀啊~…',
  '啊咕~……嗯、连里面都…',
  '啊嗯……啊啊嗯…',
  '哦咕　咳…哈啊…',
  '唏呀嗯~…啊~…啊啊~…',
  '啊~啊~啊啊啊…饶、饶了我吧…',
  '已、已经~…不能再…啊~…',
  '啊啊~…再来…更加的侵犯这里…',
  '颤抖着…在里面、啊啊~…',
  '再来、再来…啊啊~…',
  '好、好深……嗯嗯、嗯嗯额呜呜呜～～',
  '啊呜、嗯~………～～～！　来、来了…',
  '啊咕呜！　啊~、啊~哈呜～',
  '侵犯里面、请在里面…出来呜呜…',
  '再来…再来…',
  '啊啊…被撑开了呢…',
  '插这么深…好喜欢……爱死了……',
  '更多…更多的…进来',
  '啊哈啊啊……在深一些……',
  '哈呜……啊…啊啊、嗯~…啊嘿~',
  '呜啊~…呼嗯、嗯~…',
  '啊嗯~…哈…哈呜~…',
  '嗯嗯~、好厉害…好厉害呢…',
  '咿呀嗯、啊~…哈啊…再、还要嘛…',
  '啊哈！？…不、这样的不行…',
  '噫、讨~厌~呀啊…',
  '呜呼、啊…啊啊…',
  '嗯嗯~、呼、嗯、啊咕…',
  '这、这样的…啊嗯、啊啊…',
  '啊呜呜、好…好棒…',
  '噫嗯、噫啊啊、哈…噢咕、嗯…',
  '嗯哈啊……嘿、好热…',
  '嗯讨厌……啊呜、呀嗯~',
  '噢啊啊啊……啊、哈啊…',
  '啊嘿……哈嗯…',
  '啊……啊呜、嗯呼…',
  '噫！　…啊啊、要、要坏掉了…',
  '哈啊、哈啊…',
  '嗯~…嗯、好棒…好…',
  '啊啊、好棒呢…',
  '嗯咕呜呜…啊~啊啊…',
  '啊！那么深的地方…',
  '嗯咕呜呜…',
  '啊咕、唏呀啊啊啊…',
  '啊~…咿、咿呀…',
  '不、别进来…',
  '唏、咕唔唔！…',
  '呜…好深………',
  '嗯啊……啊啊啊…',
  '呜啊啊…',
  '嗯啊啊…',
];

const ANAL_MOANS = [
  '更加…请更加激烈的侵犯这里…啊~…',
  '好厉害……好棒……啊啊~…',
  '啊呜~、嗯~…',
  '啊咕~…再来、在激烈一点…',
  '哈呜~！？　啊~…啊嗯、感、感觉太强了…',
  '嘿嗯、啊~、啊~、呀啊~…',
  '啊咕~……嗯、连里面都…',
  '啊嗯……啊啊嗯…',
  '哦咕　咳…哈啊…',
  '唏呀嗯~…啊~…啊啊~…',
  '啊~啊~啊啊啊…饶、饶了我吧…',
  '已、已经~…不能再…啊~…',
  '啊啊~…再来…更加的侵犯这里…',
  '颤抖着…在里面、啊啊~…',
  '再来、再来…啊啊~…',
  '好、好深……嗯嗯、嗯嗯额呜呜呜～～',
  '啊呜、嗯~………～～～！　来、来了…',
  '啊咕呜！　啊~、啊~哈呜～',
  '侵犯里面、请在里面…出来呜呜…',
  '再来…再来……',
  '啊啊…变得这么开了…',
  '已、已经~…不能再…啊~………',
  '更多…更多的…进来…',
  '啊哈啊啊……被撑开了……',
  '哈呜……啊…啊啊、嗯~…啊嘿~',
  '呜啊…阿噗、呜…',
  '啊嗯~…啊…撑开的话…',
  '恩恩额~、好爽…好爽…',
  '不要啦、啊~…啊啊…停、停下…',
  '哈啊！？…那、那边的话…',
  '噫、咿呀啊~…',
  '呜呼、啊…啊啊~…',
  '嗯嗯~、呼、嗯、呜…',
  '这、这种的…啊嗯~、啊啊~…',
  '啊呜呜、好…好棒…',
  '咿哈、咿呀呀呀、啊~…好大、嗯…',
  '嗯哈啊~……唏、啊呜…',
  '嗯呀~……呜、啊嗯',
  '噢啊啊……啊、啊呀~…',
  '啊嘿……嘿嗯…',
  '啊……啊呜~、嗯呼~…',
  '嘿！　…啊啊~、坏、坏掉了~…',
  '哈啊、哈啊…',
  '嗯~…嗯、好爽…哈…',
  '啊啊~、棒极了…',
  '嗯咕呜！？…啊~哈啊啊啊…',
  '啊~！这、这样的…',
  '嗯呜唔…',
  '啊咕~、咿哈~呀哈哈…',
  '啊~…好、好…',
  '不、不行啦…',
  '去了呜呜呜~…',
  '撑、撑大了啊………',
  '啊嗯~…噫、噫嗯~…',
  '啊~咕唔…',
  '嗯、噗呜…',
];

/**
 * 生成阴道/肛门呻吟串。arg=0 时先改为 2，再按 RAND:2 增加一段；其余
 * arg 同样增加 0 或 1 段。未知部位保持 SELECTCASE 落空语义。
 */
function aegi_k11(args, arg = 0, rand) {
  const random = rand ?? rand_n;
  const moans =
    args === '膣' ? VAGINAL_MOANS : args === '肛门' ? ANAL_MOANS : null;
  if (!moans) return '';

  const count = (arg === 0 ? 2 : arg) + random(2);
  const fallen =
    EraChara.get(era_flag.target).talent.get(85) ||
    EraChara.get(era_flag.target).talent.get(76);
  let result = '';
  for (let i = 0; i < count; i += 1) {
    result += moans[random(56)];
    if (i < count - 1) {
      if (random(2) === 1) result += '…';
      if (fallen) {
        const vaginal = [
          '',
          '♪　',
          '♪　',
          '！',
          '！　',
          '、',
          '、',
          `${heart(1)}　`,
        ];
        const anal = [
          '',
          '♪　',
          '♪　',
          '！　',
          '！　',
          '、',
          '、',
          `${heart(1)}　`,
        ];
        result += (args === '膣' ? vaginal : anal)[random(7) + 1];
      } else {
        result += ['！！　', '！！　', '！　', '！　', '、', '、', ''][
          random(7)
        ];
      }
    } else if (fallen) {
      result += ['♪', heart(1), '！'][random(3)];
    } else {
      result += ['！！', '！'][random(2)];
    }
  }
  return result; // RETURNF LOCALS
}

/**
 * 莉莉的口上子类（#857，与 KojoK4 / KojoK19 同款：钩子各自转交本文件的口上本体）。
 *
 * 每个钩子都是**一行转交、实参原样透传**：迁移前族注册的第二参就是这些本体
 * （`benki_koujo_family.register(11, benki_koujo_k11)` 之类），所以调用形状与
 * 台词本体一字未动。本类因此成了「K11 在哪些时机说话」的唯一清单。
 *
 * 本类没有 `gobi_koujo`：K11 没有语尾本体，也没有 GOBI_KOUJO 族注册——语尾落回
 * 基类的空串，调用方那一行照常结束（迁移前 TRYCALLFORM 落空同义）。
 *
 * == 头部检查（#863） ==
 *
 * 迁移前巨型函数前段的检查现在住在 `header_checks()`（顺序与集合照旧），由基类
 * 模板方法先查后分支；存量用例直调模块导出的 `kojo_message_com_11` 薄壳，
 * 走同一条路径。
 *
 * == 三处实参适配 ==
 *
 * `gohoubi_after_koujo` / `osioski_koujo` 的本体沿用三参旧形状（第一位是旧引擎的
 * 全局随机源，已不用），族的签名是 (cid, choice)；`gohoubi_request_koujo` 迁移前
 * 注册的是零参闭包（本体不收实参）。三处原本都写在注册处，适配现在落在钩子上。
 */
class KojoK11 extends KojoBase {
  /**
   * 头部检查（迁移前巨型函数的前段，顺序与集合照旧）。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<boolean>} true = 继续说，false = 本回合不响
   */
  async header_checks(rand) {
    const { rand_n, target } = bind_ctx(rand);

    // 助手マオ以外が調教した時に口上をスキップする
    if (era_flag.assi > 0 && era_flag.assiplay && era_flag.assi !== 17) {
      return false;
    }
    // ボールギャグ着用時には口上をスキップする（SELECTCOM==45 自己说话不算）
    if (EraChara.get(target).tequip.get(45) && era_flag.selectcom !== 45) {
      return false;
    }
    // 失神時には口上をスキップする
    if (era_tflag.get(899)) {
      return false;
    }
    // 獣姦プレイ中は専用口上
    if (EraChara.get(target).tequip.get(89)) {
      await dog_kojo_11(rand_n);
      return false;
    }
    // コロシアム中は専用口上
    if (EraChara.get(target).tequip.get(55)) {
      await colosseum_kojo_11(rand_n);
      return false;
    }
    // 崩坏した場合は口上をスキップする
    if (EraChara.get(target).talent.get(9) === 1) {
      return false;
    }
    // 触手調教中は口上をスキップする
    if (EraChara.get(target).tequip.get(90)) {
      return false;
    }

    // IF SELECTCOM == 0（爱抚 CFLAG:301）
    return true;
  }

  /**
   * 指令分支体：按 SELECTCOM 从工厂反查 com_<编号> 方法（#863）。
   * 没有对应方法的指令静默返回 0，与拆分前没有命中分支一致。
   * @param {(n: number) => number} [rand] RAND:N 的随机源
   * @returns {Promise<number>} 指令口上返回值
   */
  async select_com(rand) {
    return run_select_com(this, rand);
  }

  async kojo_message_palamcng(...args) {
    return kojo_message_palamcng_11(...args);
  }

  async kojo_message_markcng(...args) {
    return kojo_message_markcng_11(...args);
  }

  async self_kojo(...args) {
    return self_kojo_k11(...args);
  }

  /** 兽奸专用（头部检查 TEQUIP:89 岔入；不进族，与迁移前同） */
  async dog_kojo(...args) {
    return dog_kojo_11(...args);
  }

  /** 死斗场专用（头部检查 TEQUIP:55 岔入；不进族，与迁移前同） */
  async colosseum_kojo(...args) {
    return colosseum_kojo_11(...args);
  }

  async benki_koujo(...args) {
    return benki_koujo_k11(...args);
  }

  async dungeon_victory(...args) {
    return dungeon_victory_k11(...args);
  }

  async dungeon_attack(...args) {
    return dungeon_attack_k11(...args);
  }

  async dungeon_ryouzyoku(...args) {
    return dungeon_ryouzyoku_k11(...args);
  }

  async dungeon_ryouzyoku_after(...args) {
    return dungeon_ryouzyoku_after_k11(...args);
  }

  /** 本体收 (rand, p)：族的统一参数顺序本就是 [rand, P]，原样透传 */
  async ntr_koujo(...args) {
    return ntr_koujo_k11(...args);
  }

  async exucution_koujo(...args) {
    return exucution_koujo_k11(...args);
  }

  async museum_koujo(...args) {
    return museum_koujo_k11(...args);
  }

  async banishment_koujo(...args) {
    return banishment_koujo_k11(...args);
  }

  async public_exucution_koujo(...args) {
    return public_exucution_koujo_k11(...args);
  }

  async grotesque_koujo(...args) {
    return grotesque_koujo_k11(...args);
  }

  async enterenemy_koujo(...args) {
    return enterenemy_koujo_k11(...args);
  }

  /** 迁移前注册的是零参闭包：族的实参不进本体 */
  async gohoubi_request_koujo(...args) {
    return gohoubi_request_koujo_k11(...args);
  }

  /** 本体沿用迁移时的三参形状（第一个实参是旧引擎的全局随机源，已不用） */
  async gohoubi_after_koujo(...args) {
    return gohoubi_after_koujo_k11(...args);
  }

  /** 同上，史拼 osioki 沿旧址 */
  async osioski_koujo(...args) {
    return osioki_koujo_k11(...args);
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

  // ===== 指令口上：一个 COM 一个方法（#863，由工厂按枚举反查）=====

  // IF SELECTCOM == 0（爱抚 CFLAG:301）

  /** COM 0：爱抚 */
  async com_0(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    // 初めて（CFLAG:301 == 0）
    if (EraChara.get(target).cflag.get(301) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-0-1']();
      } else if (EraChara.get(target).mark.get(2) >= 2) {
        // 屈服刻印Lv2以上
        await k11_com_kojo['com-0-2']({ TARGET: target_name });
      } else {
        // それ以外
        await k11_com_kojo['com-0-3']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(301, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-0-4']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(301, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-0-5']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(301, 5);
      } else {
        // それ以外（CFLAG:301 不推进——按原样，助手玛奥分支唯一无写点档）
        await k11_com_kojo['com-0-6']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-0-7']({ TARGET: target_name });
      EraChara.get(target).cflag.set(301, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(301) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-0-8']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 5);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(301) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-0-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(301, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 2 &&
      (EraChara.get(target).cflag.get(301) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv2
      await k11_com_kojo['com-0-10']();
      EraChara.get(target).cflag.set(301, 3);
    } else if (
      EraChara.get(target).mark.get(2) <= 1 &&
      (EraChara.get(target).cflag.get(301) <= 1 || era_flag.kojo_switch === 2)
    ) {
      // それ以外
      await k11_com_kojo['com-0-11']();
      if (rand_n(2)) {
        await k11_com_kojo['com-0-12']();
      }
      EraChara.get(target).cflag.set(301, 2);
    }
    return 0; // 隐式（RETURN 0）
  }

  // IF SELECTCOM == 1（舔阴 CFLAG:302）

  /** COM 1：舔阴 */
  async com_1(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    // 初めて（CFLAG:302 == 0）
    if (EraChara.get(target).cflag.get(302) === 0) {
      if (is_virgin(target)) {
        if (assi_mao) {
          await k11_com_kojo['com-1-1']();
        } else {
          await k11_com_kojo['com-1-2']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else if (assi_mao) {
        await k11_com_kojo['com-1-3']();
      } else {
        await k11_com_kojo['com-1-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(302, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-1-5']();
        const lick_line_1 = rand_n(2)
          ? '舔姐姐的这里，我也觉得很舒服哦'
          : '啊哈，姐姐感觉很舒服吧♪';
        await k11_com_kojo['com-1-6']({ LICK_LINE_1: lick_line_1 });
        EraChara.get(target).cflag.set(302, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-1-7']();
        const lick_line_2 = rand_n(2)
          ? '姐姐的爱液都从蜜穴里流进妹妹嘴里了哦。'
          : '姐姐已经有感觉了呀，很舒服吧♪';
        await k11_com_kojo['com-1-8']({
          LICK_LINE_2: lick_line_2,
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(302, 4);
      } else {
        // それ以外（CFLAG:302 不推进——按原样，助手玛奥分支唯一无写点档）
        const lick_line_3 = rand_n(2)
          ? '姐姐感觉舒服吗？'
          : '姐姐觉得我舔得舒服吗？♪';
        await k11_com_kojo['com-1-9']({ LICK_LINE_3: lick_line_3 });
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-1-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(302) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-1-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(302) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-1-12']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 3);
    } else if (
      EraChara.get(target).mark.get(3) >= 1 &&
      EraChara.get(target).mark.get(2) <= 2 &&
      (EraChara.get(target).cflag.get(302) <= 1 || era_flag.kojo_switch === 2)
    ) {
      // 反抗刻印Lv1以上（且屈服刻印Lv2以下）
      await k11_com_kojo['com-1-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 2);
    } else if (
      EraChara.get(target).cflag.get(302) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await k11_com_kojo['com-1-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(302, 2);
    }
    return 0; // 隐式（RETURN 0）
  }

  // IF SELECTCOM == 2（肛门爱抚 CFLAG:303）

  /** COM 2：肛门爱抚 */
  async com_2(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    // 初めて（CFLAG:303 == 0）
    if (EraChara.get(target).cflag.get(303) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-2-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-2-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(303, 1); // CFLAG:TARGET:303 = 1（TARGET 即 target，二段三段等价）
      return 0;
    }

    // 二回目以降
    const p =
      EraChara.get(target).param.get(3) + EraChara.get(target).delta.get(3); // P = PALAM:3 + UP:3
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      p >= PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱+润滑Lv2以上
      if (assi_mao) {
        await k11_com_kojo['com-2-3']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k11_com_kojo['com-2-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(303, 7);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      p < PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱+润滑Lv2未満
      if (assi_mao) {
        await k11_com_kojo['com-2-5']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-2-6']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(303, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      p >= PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕+润滑Lv2以上
      if (assi_mao) {
        await k11_com_kojo['com-2-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-2-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(303, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      p < PALAMLV[2] &&
      (EraChara.get(target).cflag.get(303) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕+润滑Lv2未満
      if (assi_mao) {
        await k11_com_kojo['com-2-9']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k11_com_kojo['com-2-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(303, 4);
    } else if (
      p >= PALAMLV[2] &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(303) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 润滑Lv2以上+A感覚Lv3以上
      if (assi_mao) {
        await k11_com_kojo['com-2-11']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k11_com_kojo['com-2-12']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      }
      EraChara.get(target).cflag.set(303, 3);
    } else if (
      EraChara.get(target).cflag.get(223) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱慕無し、润滑Lv2未満、A感覚Lv3未満；CFLAG:223 首次耻情Lv2）
      if (assi_mao) {
        await k11_com_kojo['com-2-13']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        await k11_com_kojo['com-2-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(303, 2);
    }
    return 0; // 隐式（RETURN 0）
  }

  // IF SELECTCOM == 3（自慰 CFLAG:304）

  /** COM 3：自慰 */
  async com_3(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(304) === 0) {
      // 初めて（CFLAG:304 == 0）
      if (assi_mao) {
        await k11_com_kojo['com-3-1']({ TARGET: target_name });
      } else {
        await k11_com_kojo['com-3-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(304, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      // 助手玛奥：内部淫乱/爱慕/それ以外三选（それ以外无写点，与非助手支各自独立分档）
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        if (EraChara.get(target).talent.get(0) === 1) {
          // 处女
          await k11_com_kojo['com-3-3']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-3-4']({ PLAYER: player_name });
        }
        EraChara.get(target).cflag.set(304, 7);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (EraChara.get(target).talent.get(0) === 1) {
          // 处女
          await k11_com_kojo['com-3-5']();
          await k11_com_kojo['com-3-6']({ TARGET: target_name });
          await k11_com_kojo['com-3-7']();
          await k11_com_kojo['com-3-8']({ PLAYER: player_name });
        } else {
          await k11_com_kojo['com-3-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(304, 5);
      } else {
        // それ以外
        await k11_com_kojo['com-3-10']();
        await k11_com_kojo['com-3-11']();
        await k11_com_kojo['com-3-12']();
        await k11_com_kojo['com-3-13']({
          TARGET: target_name,
          PLAYER: player_name,
        }); // （それ以外无 CFLAG:304 推进，按原样）
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(304) <= 8 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋处女
      await k11_com_kojo['com-3-14']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(304, 9);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(31) >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 7 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋自慰中毒Lv3以上
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-3-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-3-16']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-3-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(304, 8);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(31) < 3 &&
      (EraChara.get(target).cflag.get(304) <= 6 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱＋自慰中毒Lv3未満
      if (rand_n(2) === 0) {
        await k11_com_kojo['com-3-18']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-3-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(304, 7);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(304) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕＋处女
      await k11_com_kojo['com-3-20']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(304, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(31) >= 3 &&
      (EraChara.get(target).cflag.get(304) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕＋自慰中毒Lv3以上
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-3-21']({ TARGET: target_name });
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-3-22']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-3-23']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(304, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(31) < 3 &&
      (EraChara.get(target).cflag.get(304) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕＋自慰中毒Lv3未満
      if (rand_n(2) === 0) {
        await k11_com_kojo['com-3-24']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-3-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(304, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(31) >= 1 &&
      (EraChara.get(target).cflag.get(304) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3+自慰中毒Lv1以上
      if (rand_n(2) === 0) {
        await k11_com_kojo['com-3-26']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-3-27']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(304, 3);
    } else if (
      EraChara.get(target).cflag.get(304) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱慕無し、自慰中毒Lv1未満）
      if (rand_n(2) === 0) {
        await k11_com_kojo['com-3-28']();
      } else {
        await k11_com_kojo['com-3-29']();
      }
      await k11_com_kojo['com-3-30']({ TARGET: target_name });
      EraChara.get(target).cflag.set(304, 2);
    }
    return 0; // 隐式（RETURN 0）
  }

  // IF SELECTCOM == 5（胸爱抚 CFLAG:306）

  /** COM 5：胸爱抚 */
  async com_5(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(306) === 0) {
      // 初めて（CFLAG:306 == 0）
      if (assi_mao) {
        await k11_com_kojo['com-5-1']({ TARGET: target_name });
      } else {
        await k11_com_kojo['com-5-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(306, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-5-3']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(306, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-5-4']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(306, 4);
      } else if (
        EraChara.get(target).abl.get(1) >= 3 &&
        (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // B感覚Lv3以上
        await k11_com_kojo['com-5-5']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(306, 3);
      } else if (
        EraChara.get(target).cflag.get(306) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（爱慕無し、B感覚Lv3未満）
        await k11_com_kojo['com-5-6']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(306, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-5-7']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      const moan_word = rand_n(2) ? '继续、继续' : '去了、要去了';
      await k11_com_kojo['com-5-8']({
        TARGET: target_name,
        MOAN_WORD: moan_word,
      });
      EraChara.get(target).cflag.set(306, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(306) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-5-9']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(306, 4);
    } else if (
      EraChara.get(target).abl.get(1) >= 3 &&
      (EraChara.get(target).cflag.get(306) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // B感覚Lv3以上
      await k11_com_kojo['com-5-10']({ TARGET: target_name });
      EraChara.get(target).cflag.set(306, 3);
    } else if (
      EraChara.get(target).cflag.get(306) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱慕無し、B感覚Lv3未満）
      await k11_com_kojo['com-5-11']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      EraChara.get(target).cflag.set(306, 2);
    }
    return 0; // 隐式（RETURN 0）
  }

  // IF SELECTCOM == 6（接吻 CFLAG:307）

  /** COM 6：接吻 */
  async com_6(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    // ファーストキス（CFLAG:307 == 0 && TFLAG:13）
    if (
      EraChara.get(target).cflag.get(307) === 0 &&
      kojo_event.first_kiss_event
    ) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        !era_flag.assiplay &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        // 淫乱かつ主人
        await k11_com_kojo['com-6-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        !era_flag.assiplay &&
        EraChara.get(target).tequip.get(89) === 0 &&
        EraChara.get(target).tequip.get(90) === 0
      ) {
        // 爱慕かつ主人
        await k11_com_kojo['com-6-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (assi_mao) {
        // それ以外 → 助手玛奥
        if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-6-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-6-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-6-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else {
        // それ以外 → 非助手玛奥
        await k11_com_kojo['com-6-6']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    }

    // （調教では）初めて（CFLAG:307 == 0，非首吻）
    if (EraChara.get(target).cflag.get(307) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-6-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-6-8']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-6-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k11_com_kojo['com-6-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k11_com_kojo['com-6-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        // それ以外
        await k11_com_kojo['com-6-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(307, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-6-13']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(307, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-6-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(307, 4);
      } else if (
        EraChara.get(target).abl.get(10) >= 2 &&
        (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 従順Lv2以上
        await k11_com_kojo['com-6-15']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(307, 3);
      } else if (
        EraChara.get(target).cflag.get(307) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-6-16']();
        EraChara.get(target).cflag.set(307, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-6-17']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(307, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(307) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-6-18']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(307, 4);
    } else if (
      EraChara.get(target).abl.get(10) >= 2 &&
      (EraChara.get(target).cflag.get(307) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 従順Lv2以上
      await k11_com_kojo['com-6-19']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(307, 3);
    } else if (
      EraChara.get(target).cflag.get(307) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-6-20']({ TARGET: target_name });
      EraChara.get(target).cflag.set(307, 2);
    }
    return 0; // 隐式（RETURN 0）
  }

  // IF SELECTCOM == 7（自己扒开 CFLAG:308）

  /** COM 7：自己扒开 */
  async com_7(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    // 初めて（CFLAG:308 == 0）
    if (EraChara.get(target).cflag.get(308) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-7-1']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-7-2']({ TARGET: target_name });
        } else {
          // それ以外（爱慕無し）
          await k11_com_kojo['com-7-3']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k11_com_kojo['com-7-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (is_virgin(target)) {
          await k11_com_kojo['com-7-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-7-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k11_com_kojo['com-7-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (is_virgin(target)) {
          await k11_com_kojo['com-7-8']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-7-9']({ TARGET: target_name });
        }
      } else {
        // それ以外（爱慕無し）
        await k11_com_kojo['com-7-10']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(308, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        if (is_virgin(target)) {
          await k11_com_kojo['com-7-11']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-7-12']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        EraChara.get(target).cflag.set(308, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (is_virgin(target)) {
          await k11_com_kojo['com-7-13']();
          if (EraChara.get(target).abl.get(17) >= 3) {
            await k11_com_kojo['com-7-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-7-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k11_com_kojo['com-7-16']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(17) >= 3) {
            await k11_com_kojo['com-7-17']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-7-18']();
          }
        }
        EraChara.get(target).cflag.set(308, 4);
      } else if (
        EraChara.get(target).abl.get(17) >= 3 &&
        (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 露出癖Lv3以上
        await k11_com_kojo['com-7-19']({ TARGET: target_name });
        if (is_virgin(target)) {
          await k11_com_kojo['com-7-20']();
        }
        EraChara.get(target).cflag.set(308, 3);
      } else if (
        EraChara.get(target).cflag.get(308) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（爱慕無し、露出癖Lv3未満）
        await k11_com_kojo['com-7-21']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (is_virgin(target)) {
          await k11_com_kojo['com-7-22']();
        }
        EraChara.get(target).cflag.set(308, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(308) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-7-23']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (is_virgin(target)) {
        await k11_com_kojo['com-7-24']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-7-25']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(308, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(308) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-7-26']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (is_virgin(target)) {
        await k11_com_kojo['com-7-27']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-7-28']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(308, 4);
    } else if (
      EraChara.get(target).abl.get(17) >= 3 &&
      (EraChara.get(target).cflag.get(308) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 露出癖Lv3以上
      await k11_com_kojo['com-7-29']({ TARGET: target_name });
      if (is_virgin(target)) {
        await k11_com_kojo['com-7-30']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(308, 3);
    } else if (
      EraChara.get(target).cflag.get(308) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（爱慕無し、露出癖Lv3未満）
      await k11_com_kojo['com-7-31']({ PLAYER: player_name });
      if (is_virgin(target)) {
        await k11_com_kojo['com-7-32']();
      }
      EraChara.get(target).cflag.set(308, 2);
    }
    return 0; // 隐式（RETURN 0）
  }

  // IF SELECTCOM == 8（指挿入 CFLAG:309）

  /** COM 8：插入手指 */
  async com_8(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    // 初めて（CFLAG:309 == 0）
    if (EraChara.get(target).cflag.get(309) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-8-1']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k11_com_kojo['com-8-2']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        // 屈服刻印Lv3+爱慕
        await k11_com_kojo['com-8-3']();
      } else {
        // それ以外
        await k11_com_kojo['com-8-4']();
      }
      EraChara.get(target).cflag.set(309, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-8-5']();
        EraChara.get(target).cflag.set(309, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕＋屈服刻印Lv3
        await k11_com_kojo['com-8-6']();
        EraChara.get(target).cflag.set(309, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-8-7']();
        EraChara.get(target).cflag.set(309, 3);
      } else if (
        EraChara.get(target).cflag.get(309) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-8-8']();
        EraChara.get(target).cflag.set(309, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(309) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-8-9']({ TARGET: target_name });
      EraChara.get(target).cflag.set(309, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(309) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕＋屈服刻印Lv3
      await k11_com_kojo['com-8-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(309, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(309) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-8-11']();
      EraChara.get(target).cflag.set(309, 3);
    } else if (
      EraChara.get(target).cflag.get(309) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-8-12']();
      EraChara.get(target).cflag.set(309, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 9（舔肛 CFLAG:310）

  /** COM 9：舔肛 */
  async com_9(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    // 初めて（CFLAG:310 == 0）
    if (EraChara.get(target).cflag.get(310) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-9-1']({ PLAYER: player_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k11_com_kojo['com-9-2']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k11_com_kojo['com-9-3']({ TARGET: target_name });
      } else {
        // それ以外（爱慕無し）
        await k11_com_kojo['com-9-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(310, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-9-5']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(310, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-9-6']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(310, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-9-7']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(310, 3);
      } else if (
        EraChara.get(target).cflag.get(310) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（屈服刻印Lv3未満）
        await k11_com_kojo['com-9-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(310, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-9-9']({ TARGET: target_name });
      EraChara.get(target).cflag.set(310, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(310) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-9-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(310, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(310) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-9-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(310, 3);
    } else if (
      EraChara.get(target).cflag.get(310) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外（屈服刻印Lv3未満）
      await k11_com_kojo['com-9-12']({ TARGET: target_name });
      EraChara.get(target).cflag.set(310, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 10（振动宝石 CFLAG:311）

  /** COM 10：振动宝石 */
  async com_10(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    // 初めて（CFLAG:311 == 0）
    if (EraChara.get(target).cflag.get(311) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-10-1']({ PLAYER: player_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k11_com_kojo['com-10-2']();
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).talent.get(85) === 1
      ) {
        // 屈服刻印Lv3+爱慕
        await k11_com_kojo['com-10-3']();
      } else {
        // それ以外
        await k11_com_kojo['com-10-4']();
      }
      EraChara.get(target).cflag.set(311, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-10-5']();
        EraChara.get(target).cflag.set(311, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕＋屈服刻印Lv3
        await k11_com_kojo['com-10-6']();
        EraChara.get(target).cflag.set(311, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-10-7']();
        EraChara.get(target).cflag.set(311, 3);
      } else if (
        EraChara.get(target).cflag.get(311) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-10-8']();
        EraChara.get(target).cflag.set(311, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(311) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-10-9']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(311) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕＋屈服刻印Lv3
      await k11_com_kojo['com-10-10']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(311) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-10-11']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 3);
    } else if (
      EraChara.get(target).cflag.get(311) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-10-12']({ TARGET: target_name });
      EraChara.get(target).cflag.set(311, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 11（壶虫 CFLAG:312／着脱 CFLAG:372，
  // TEQUIP:11 判定已装/未装两态）

  /** COM 11：壶虫 */
  async com_11(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(11)) {
      // 初めて（CFLAG:312 == 0，开始时）
      if (EraChara.get(target).cflag.get(312) === 0) {
        if (is_virgin(target)) {
          // 处女
          if (assi_mao) {
            await k11_com_kojo['com-11-1']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            if (EraChara.get(target).talent.get(76) === 1) {
              // 淫乱
              await k11_com_kojo['com-11-2']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (EraChara.get(target).talent.get(85) === 1) {
              // 爱慕
              await k11_com_kojo['com-11-3']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              // それ以外
              await k11_com_kojo['com-11-4']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            }
          } else if (EraChara.get(target).talent.get(76) === 1) {
            // 非助手玛奥・淫乱
            await k11_com_kojo['com-11-5']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 非助手玛奥・爱慕
            await k11_com_kojo['com-11-6']({ TARGET: target_name });
          } else {
            // 非助手玛奥・それ以外
            await k11_com_kojo['com-11-7']({ TARGET: target_name });
          }
        } else if (assi_mao) {
          // 非处女・助手玛奥
          await k11_com_kojo['com-11-8']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 非处女・淫乱
          await k11_com_kojo['com-11-9']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 非处女・爱慕
          await k11_com_kojo['com-11-10']({ TARGET: target_name });
        } else {
          // 非处女・それ以外
          await k11_com_kojo['com-11-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(312, 1);
        return 0;
      }

      // 二回目以降
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱
          await k11_com_kojo['com-11-12']();
          EraChara.get(target).cflag.set(312, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(312) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕
          await k11_com_kojo['com-11-13']();
          EraChara.get(target).cflag.set(312, 4);
        } else if (
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(312) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // V感覚Lv3以上
          await k11_com_kojo['com-11-14']();
          EraChara.get(target).cflag.set(312, 3);
        } else if (
          EraChara.get(target).cflag.get(312) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          // それ以外
          await k11_com_kojo['com-11-15']();
          EraChara.get(target).cflag.set(312, 2);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(312) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-11-16']({ TARGET: target_name });
        EraChara.get(target).cflag.set(312, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(312) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-11-17']({ TARGET: target_name });
        EraChara.get(target).cflag.set(312, 4);
      } else if (
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(312) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // V感覚Lv3以上
        await k11_com_kojo['com-11-18']({ TARGET: target_name });
        EraChara.get(target).cflag.set(312, 3);
      } else if (
        EraChara.get(target).cflag.get(312) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-11-19']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(312, 2);
      }
      return 0;
    }

    // 脱着時（TEQUIP:11 == 0）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(372) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-11-20']({ TARGET: target_name });
      EraChara.get(target).cflag.set(372, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(372) < 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-11-21']();
      EraChara.get(target).cflag.set(372, 2);
    } else if (
      EraChara.get(target).cflag.get(372) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-11-22']();
      EraChara.get(target).cflag.set(372, 1);
    }
    return 0;
  }

  // IF SELECTCOM == 12（振动杖 CFLAG:313）

  /** COM 12：振动杖 */
  async com_12(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    // 初めて（CFLAG:313 == 0）
    if (EraChara.get(target).cflag.get(313) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-12-1']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k11_com_kojo['com-12-2']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k11_com_kojo['com-12-3']({ TARGET: target_name });
      } else {
        // それ以外
        await k11_com_kojo['com-12-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(313, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-12-5']();
        EraChara.get(target).cflag.set(313, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-12-6']();
        EraChara.get(target).cflag.set(313, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-12-7']();
        EraChara.get(target).cflag.set(313, 3);
      } else if (
        EraChara.get(target).cflag.get(313) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-12-8']({ PLAYER: player_name });
        EraChara.get(target).cflag.set(313, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(313) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-12-9']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(313) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-12-10']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(313) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-12-11']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 3);
    } else if (
      EraChara.get(target).cflag.get(313) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-12-12']({ TARGET: target_name });
      EraChara.get(target).cflag.set(313, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 13（肛门虫 CFLAG:314／着脱 CFLAG:374，
  // TEQUIP:13 判定已装/未装两态）

  /** COM 13：肛门虫 */
  async com_13(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(13)) {
      // 初めて（CFLAG:314 == 0，开始时）
      if (EraChara.get(target).cflag.get(314) === 0) {
        if (assi_mao) {
          await k11_com_kojo['com-13-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-13-2']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-13-3']({ TARGET: target_name });
        } else if (EraChara.get(target).abl.get(3) >= 3) {
          // それ以外・A感覚Lv3以上
          await k11_com_kojo['com-13-4']({ TARGET: target_name });
        } else {
          // それ以外・それ以外
          await k11_com_kojo['com-13-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(314, 1);
        return 0;
      }

      // 二回目以降
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱＋A感覚Lv3以上
          await k11_com_kojo['com-13-6']();
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱
          await k11_com_kojo['com-13-7']();
          EraChara.get(target).cflag.set(314, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕＋A感覚Lv3以上
          await k11_com_kojo['com-13-8']();
          EraChara.get(target).cflag.set(314, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(314) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕
          await k11_com_kojo['com-13-9']();
          EraChara.get(target).cflag.set(314, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(314) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // A感覚Lv3以上
          await k11_com_kojo['com-13-10']();
          EraChara.get(target).cflag.set(314, 3);
        } else if (
          EraChara.get(target).cflag.get(314) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          // それ以外
          await k11_com_kojo['com-13-11']();
          EraChara.get(target).cflag.set(314, 2);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋A感覚Lv3以上
        await k11_com_kojo['com-13-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(314) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-13-13']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕＋A感覚Lv3以上
        await k11_com_kojo['com-13-14']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(314) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-13-15']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(314) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // A感覚Lv3以上
        await k11_com_kojo['com-13-16']({ TARGET: target_name });
        EraChara.get(target).cflag.set(314, 3);
      } else if (
        EraChara.get(target).cflag.get(314) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-13-17']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(314, 2);
      }
      return 0;
    }

    // 脱着時（TEQUIP:13 == 0）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(374) < 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-13-18']();
      EraChara.get(target).cflag.set(374, 4);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(374) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-13-19']();
      EraChara.get(target).cflag.set(374, 3);
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(374) < 2 || era_flag.kojo_switch === 2)
    ) {
      // A感覚Lv3以上
      await k11_com_kojo['com-13-20']();
      EraChara.get(target).cflag.set(374, 2);
    } else if (
      EraChara.get(target).cflag.get(374) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-13-21']();
      EraChara.get(target).cflag.set(374, 1);
    }
    return 0;
  }

  // IF SELECTCOM == 14（阴蒂夹 CFLAG:315／着脱 CFLAG:375，
  // TEQUIP:14 判定已装/未装两态）

  /** COM 14：阴蒂夹 */
  async com_14(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(14)) {
      // 初めて（CFLAG:315 == 0，开始时）
      if (EraChara.get(target).cflag.get(315) === 0) {
        if (assi_mao) {
          await k11_com_kojo['com-14-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-14-2']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-14-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-14-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(315, 1);
        return 0;
      }

      // 二回目以降
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱
          await k11_com_kojo['com-14-5']();
          EraChara.get(target).cflag.set(315, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(315) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕
          await k11_com_kojo['com-14-6']();
          EraChara.get(target).cflag.set(315, 3);
        } else if (
          EraChara.get(target).cflag.get(315) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          // それ以外
          await k11_com_kojo['com-14-7']();
          EraChara.get(target).cflag.set(315, 2);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(315) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-14-8']({ TARGET: target_name });
        EraChara.get(target).cflag.set(315, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(315) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-14-9']({ TARGET: target_name });
        EraChara.get(target).cflag.set(315, 3);
      } else if (
        EraChara.get(target).cflag.get(315) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-14-10']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(315, 2);
      }
      return 0;
    }

    // 脱着時（TEQUIP:14 == 0）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(375) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-14-11']();
      EraChara.get(target).cflag.set(375, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(375) < 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-14-12']();
      EraChara.get(target).cflag.set(375, 2);
    } else if (
      EraChara.get(target).cflag.get(375) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-14-13']();
      EraChara.get(target).cflag.set(375, 1);
    }
    return 0;
  }

  // IF SELECTCOM == 15（乳头夹 CFLAG:316／着脱 CFLAG:376，
  // TEQUIP:15 判定已装/未装两态）

  /** COM 15：乳头夹 */
  async com_15(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(15)) {
      // 初めて（CFLAG:316 == 0，开始时）
      if (EraChara.get(target).cflag.get(316) === 0) {
        if (assi_mao) {
          await k11_com_kojo['com-15-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-15-2']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-15-3']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-15-4']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(316, 1);
        return 0;
      }

      // 二回目以降
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱
          await k11_com_kojo['com-15-5']();
          EraChara.get(target).cflag.set(316, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(316) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕
          await k11_com_kojo['com-15-6']();
          EraChara.get(target).cflag.set(316, 3);
        } else if (
          EraChara.get(target).cflag.get(316) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          // それ以外
          await k11_com_kojo['com-15-7']();
          EraChara.get(target).cflag.set(316, 2);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-15-8']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(316, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(316) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-15-9']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(316, 3);
      } else if (
        EraChara.get(target).cflag.get(316) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-15-10']({ TARGET: target_name });
        EraChara.get(target).cflag.set(316, 2);
      }
      return 0;
    }

    // 脱着時（TEQUIP:15 == 0）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(376) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-15-11']();
      EraChara.get(target).cflag.set(376, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(376) < 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-15-12']();
      EraChara.get(target).cflag.set(376, 2);
    } else if (
      EraChara.get(target).cflag.get(376) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-15-13']();
      EraChara.get(target).cflag.set(376, 1);
    }
    return 0;
  }

  // IF SELECTCOM == 16（榨乳器 CFLAG:317／着脱 CFLAG:377，
  // TEQUIP:16 判定已装/未装两态）

  /** COM 16：榨乳器 */
  async com_16(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).tequip.get(16)) {
      // 初めて（CFLAG:317 == 0，开始时）
      if (EraChara.get(target).cflag.get(317) === 0) {
        if (assi_mao) {
          await k11_com_kojo['com-16-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-16-2']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-16-3']({ TARGET: target_name });
        } else {
          // それ以外
          await k11_com_kojo['com-16-4']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(317, 1);
        return 0;
      }

      // 二回目以降
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱
          await k11_com_kojo['com-16-5']();
          if (rand_n(2)) {
            await k11_com_kojo['com-16-6']();
          } else {
            await k11_com_kojo['com-16-7']();
          }
          await k11_com_kojo['com-16-8']({ TARGET: target_name });
          EraChara.get(target).cflag.set(317, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(317) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕
          await k11_com_kojo['com-16-9']({ TARGET: target_name });
          EraChara.get(target).cflag.set(317, 3);
        } else if (
          EraChara.get(target).cflag.get(317) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          // それ以外
          await k11_com_kojo['com-16-10']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          EraChara.get(target).cflag.set(317, 2);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-16-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(317) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-16-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 3);
      } else if (
        EraChara.get(target).cflag.get(317) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-16-13']({ TARGET: target_name });
        EraChara.get(target).cflag.set(317, 2);
      }
      return 0;
    }

    // 脱着時（TEQUIP:16 == 0）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(377) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-16-14']();
      EraChara.get(target).cflag.set(377, 3);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(377) < 2 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-16-15']();
      EraChara.get(target).cflag.set(377, 2);
    } else if (
      EraChara.get(target).cflag.get(377) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-16-16']();
      EraChara.get(target).cflag.set(377, 1);
    }
    return 0;
  }

  // SELECTCOM 17（オナホール CFLAG:318／着脱 CFLAG:378）
  // 整段以 `;` 注释掉（连 `IF SELECTCOM == 17` 本身也被注释），SELECTCOM 数字
  // 因此从未被判定为真，属于死代码——PRINTFORMW 台词也全部留空未填。
  // 从未执行过此分支，本文件按证据不实现任何行为，直接跳过、不占用真实指令号。
  // IF SELECTCOM == 19（肛珠 CFLAG:320／脱着 CFLAG:379，
  // TEQUIP:19 判定已装/未装两态）

  /** COM 19：肛珠 */
  async com_19(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(19)) {
      if (EraChara.get(target).cflag.get(320) === 0) {
        // 初めて
        if (assi_mao) {
          await k11_com_kojo['com-19-1']();
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-19-2']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-19-3']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-19-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        EraChara.get(target).cflag.set(320, 1);
        return 0;
      }

      // 二回目以降
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱＋A感覚Lv3以上
          await k11_com_kojo['com-19-5']();
          EraChara.get(target).cflag.set(320, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          // 淫乱
          await k11_com_kojo['com-19-6']();
          EraChara.get(target).cflag.set(320, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕＋A感覚Lv3以上
          await k11_com_kojo['com-19-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          EraChara.get(target).cflag.set(320, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(320) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          // 爱慕
          await k11_com_kojo['com-19-8']({ PLAYER: player_name });
          EraChara.get(target).cflag.set(320, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(320) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // A感覚Lv3以上
          await k11_com_kojo['com-19-9']();
          EraChara.get(target).cflag.set(320, 3);
        } else if (
          EraChara.get(target).cflag.get(320) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          // それ以外
          await k11_com_kojo['com-19-10']();
          EraChara.get(target).cflag.set(320, 2);
        }
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋A感覚Lv3以上
        await k11_com_kojo['com-19-11']({ TARGET: target_name });
        EraChara.get(target).cflag.set(320, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(320) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-19-12']({ TARGET: target_name });
        EraChara.get(target).cflag.set(320, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕＋A感覚Lv3以上
        await k11_com_kojo['com-19-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(320, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(320) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-19-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(320, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(320) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // A感覚Lv3以上
        await k11_com_kojo['com-19-15']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(320, 3);
      } else if (
        EraChara.get(target).cflag.get(320) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-19-16']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(320, 2);
      }

      return 0;
    }

    // 脱着時（TEQUIP:19 == 0）
    if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(379) < 4 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      await k11_com_kojo['com-19-17']({ TARGET: target_name });
      EraChara.get(target).cflag.set(379, 4);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(379) < 3 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      await k11_com_kojo['com-19-18']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(379, 3);
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(379) < 2 || era_flag.kojo_switch === 2)
    ) {
      // A感覚Lv3以上
      await k11_com_kojo['com-19-19']({ TARGET: target_name });
      EraChara.get(target).cflag.set(379, 2);
    } else if (
      EraChara.get(target).cflag.get(379) < 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-19-20']({ TARGET: target_name });
      EraChara.get(target).cflag.set(379, 1);
    }
    return 0;
  }

  // IF SELECTCOM == 20（正常位 CFLAG:321）

  /** COM 20：正常位 */
  async com_20(rand) {
    const { rand_n, target, player, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    // 「TALENT:PLAYER:121 == 0 && TALENT:PLAYER:122 == 0 ? 电动假阳具 # 阴茎」
    const weapon =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';
    if (EraChara.get(target).cflag.get(321) === 0) {
      // 初めて
      if (is_virgin(target)) {
        // 处女
        if (assi_mao) {
          if (EraChara.get(target).talent.get(76) === 1) {
            // 淫乱
            await k11_com_kojo['com-20-1']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k11_com_kojo['com-20-2']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          } else {
            // それ以外
            await k11_com_kojo['com-20-3']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-20-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-20-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-20-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      } else {
        // 非处女
        if (assi_mao) {
          if (EraChara.get(target).talent.get(76) === 1) {
            // 淫乱
            await k11_com_kojo['com-20-7']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k11_com_kojo['com-20-8']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
          } else {
            // それ以外
            await k11_com_kojo['com-20-9']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-20-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-20-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-20-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      EraChara.get(target).cflag.set(321, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-20-13']();
          await k11_com_kojo['com-20-14']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-20-15']({ PLAYER: player_name });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-20-16']();
          await k11_com_kojo['com-20-17']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-20-18']();
            await k11_com_kojo['com-20-19']();
          }
        } else {
          await k11_com_kojo['com-20-20']();
          await k11_com_kojo['com-20-21']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-20-22']();
          }
        }
        EraChara.get(target).cflag.set(321, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-20-23']();
          await k11_com_kojo['com-20-24']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-20-25']();
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-20-26']();
          await k11_com_kojo['com-20-27']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-20-28']({ PLAYER: player_name });
          }
        } else {
          await k11_com_kojo['com-20-29']();
          await k11_com_kojo['com-20-30']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-20-31']();
          }
        }
        EraChara.get(target).cflag.set(321, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3＋V感覚Lv3以上
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-20-32']();
          await k11_com_kojo['com-20-33']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          await k11_com_kojo['com-20-34']();
          await k11_com_kojo['com-20-35']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-20-36']();
          await k11_com_kojo['com-20-37']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          await k11_com_kojo['com-20-38']();
          await k11_com_kojo['com-20-39']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-20-40']();
          await k11_com_kojo['com-20-41']();
          await k11_com_kojo['com-20-42']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        }
        EraChara.get(target).cflag.set(321, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-20-43']();
        await k11_com_kojo['com-20-44']({
          TARGET: target_name,
          PLAYER: player_name,
          WEAPON: weapon,
        });
        EraChara.get(target).cflag.set(321, 3);
      } else if (
        EraChara.get(target).cflag.get(321) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-20-45']();
        await k11_com_kojo['com-20-46']({
          TARGET: target_name,
          PLAYER: player_name,
          WEAPON: weapon,
        });
        EraChara.get(target).cflag.set(321, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(321) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-20-47']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-20-48']();
        }
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-20-49']({
          TARGET: target_name,
          PLAYER: player_name,
          WEAPON: weapon,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-20-50']({ TARGET: target_name });
        }
      } else {
        await k11_com_kojo['com-20-51']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-20-52']({ TARGET: target_name });
        }
      }
      EraChara.get(target).cflag.set(321, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(321) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-20-53']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-20-54']();
        }
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-20-55']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-20-56']({ PLAYER: player_name });
        }
      } else {
        await k11_com_kojo['com-20-57']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-20-58']();
        }
        await k11_com_kojo['com-20-59']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(321, 5);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(321) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感覚Lv3以上
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-20-60']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-20-61']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-20-62']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(321, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(321) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-20-63']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(321, 3);
    } else if (
      EraChara.get(target).cflag.get(321) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-20-64']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(321, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 21（背后位 CFLAG:322）

  /** COM 21：背后位 */
  async com_21(rand) {
    const { rand_n, target, player, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    // 「TALENT:PLAYER:121 == 0 && TALENT:PLAYER:122 == 0 ? 电动假阳具 # 阴茎」
    const weapon =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';
    // 「TALENT:PLAYER:121 == 0 && TALENT:PLAYER:122 == 0 ? 震动假阳具 # 阴茎」
    const weapon_doggy =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '震动假阳具'
        : '阴茎';
    if (EraChara.get(target).cflag.get(322) === 0) {
      // 初めて
      if (is_virgin(target)) {
        // 处女
        if (assi_mao) {
          if (EraChara.get(target).talent.get(76) === 1) {
            // 淫乱
            await k11_com_kojo['com-21-1']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON_DOGGY: weapon_doggy,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k11_com_kojo['com-21-2']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON_DOGGY: weapon_doggy,
            });
          } else {
            // それ以外
            await k11_com_kojo['com-21-3']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON_DOGGY: weapon_doggy,
            });
          }
        } else if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-21-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-21-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-21-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-21-7']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON_DOGGY: weapon_doggy,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-21-8']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON_DOGGY: weapon_doggy,
          });
        } else {
          // それ以外
          await k11_com_kojo['com-21-9']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON_DOGGY: weapon_doggy,
          });
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        // 淫乱
        await k11_com_kojo['com-21-10']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        // 爱慕
        await k11_com_kojo['com-21-11']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        // それ以外
        await k11_com_kojo['com-21-12']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      }
      EraChara.get(target).cflag.set(322, 1);
      return 0;
    }

    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-21-13']();
          await k11_com_kojo['com-21-14']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          await k11_com_kojo['com-21-15']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-21-16']({ PLAYER: player_name });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-21-17']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON_DOGGY: weapon_doggy,
          });
          await k11_com_kojo['com-21-18']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-21-19']();
            await k11_com_kojo['com-21-20']({ TARGET: target_name });
            await k11_com_kojo['com-21-21']();
          } else {
            await k11_com_kojo['com-21-22']({ PLAYER: player_name });
            await k11_com_kojo['com-21-23']({ TARGET: target_name });
            await k11_com_kojo['com-21-24']();
          }
        } else {
          await k11_com_kojo['com-21-25']();
          await k11_com_kojo['com-21-26']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-21-27']({
              PLAYER: player_name,
              WEAPON: weapon,
              TARGET: target_name,
            });
            await k11_com_kojo['com-21-28']();
            await k11_com_kojo['com-21-29']();
          } else {
            await k11_com_kojo['com-21-30']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-21-31']();
          }
        }
        EraChara.get(target).cflag.set(322, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-21-32']();
          await k11_com_kojo['com-21-33']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
          await k11_com_kojo['com-21-34']({ TARGET: target_name });
          await k11_com_kojo['com-21-35']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-21-36']({ TARGET: target_name });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-21-37']({
            PLAYER: player_name,
            WEAPON: weapon,
            TARGET: target_name,
          });
          await k11_com_kojo['com-21-38']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-21-39']();
            await k11_com_kojo['com-21-40']({ TARGET: target_name });
            await k11_com_kojo['com-21-41']();
          } else {
            await k11_com_kojo['com-21-42']({ TARGET: target_name });
          }
        } else {
          await k11_com_kojo['com-21-43']();
          await k11_com_kojo['com-21-44']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-21-45']({
              PLAYER: player_name,
              WEAPON: weapon,
              TARGET: target_name,
            });
            await k11_com_kojo['com-21-46']();
            await k11_com_kojo['com-21-47']();
          } else {
            await k11_com_kojo['com-21-48']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-21-49']();
            await k11_com_kojo['com-21-50']();
          }
        }
        EraChara.get(target).cflag.set(322, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3＋V感覚Lv3以上
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-21-51']();
          await k11_com_kojo['com-21-52']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
          await k11_com_kojo['com-21-53']({ TARGET: target_name });
          await k11_com_kojo['com-21-54']();
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-21-55']();
          await k11_com_kojo['com-21-56']({
            PLAYER: player_name,
            WEAPON: weapon,
            TARGET: target_name,
          });
          await k11_com_kojo['com-21-57']();
          await k11_com_kojo['com-21-58']();
        } else {
          await k11_com_kojo['com-21-59']();
          await k11_com_kojo['com-21-60']({
            PLAYER: player_name,
            WEAPON: weapon,
            TARGET: target_name,
          });
          await k11_com_kojo['com-21-61']({ PLAYER: player_name });
        }
        EraChara.get(target).cflag.set(322, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-21-62']();
        await k11_com_kojo['com-21-63']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
        await k11_com_kojo['com-21-64']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        await k11_com_kojo['com-21-65']();
        EraChara.get(target).cflag.set(322, 3);
      } else if (
        EraChara.get(target).cflag.get(322) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-21-66']();
        await k11_com_kojo['com-21-67']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
        await k11_com_kojo['com-21-68']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        await k11_com_kojo['com-21-69']();
        EraChara.get(target).cflag.set(322, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(322) <= 5 || era_flag.kojo_switch === 2)
    ) {
      // 淫乱
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-21-70']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-21-71']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-21-72']();
        }
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-21-73']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-21-74']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-21-75']();
        }
      } else {
        await k11_com_kojo['com-21-76']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-21-77']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-21-78']();
        }
      }
      EraChara.get(target).cflag.set(322, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(322) <= 4 || era_flag.kojo_switch === 2)
    ) {
      // 爱慕
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-21-79']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-21-80']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-21-81']({ TARGET: target_name });
        }
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-21-82']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-21-83']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-21-84']();
        }
      } else {
        await k11_com_kojo['com-21-85']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-21-86']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-21-87']();
        }
      }
      EraChara.get(target).cflag.set(322, 5);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      EraChara.get(target).abl.get(2) >= 3 &&
      (EraChara.get(target).cflag.get(322) <= 3 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3＋V感覚Lv3以上
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-21-88']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-21-89']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
      } else {
        await k11_com_kojo['com-21-90']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
      }
      EraChara.get(target).cflag.set(322, 4);
    } else if (
      EraChara.get(target).mark.get(2) === 3 &&
      (EraChara.get(target).cflag.get(322) <= 2 || era_flag.kojo_switch === 2)
    ) {
      // 屈服刻印Lv3
      await k11_com_kojo['com-21-91']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      EraChara.get(target).cflag.set(322, 3);
    } else if (
      EraChara.get(target).cflag.get(322) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      // それ以外
      await k11_com_kojo['com-21-92']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      EraChara.get(target).cflag.set(322, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 22（对面座位 CFLAG:323）

  /** COM 22：对面座位 */
  async com_22(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(323) === 0) {
      // 初めて
      if (is_virgin(target)) {
        // 处女（模板骨架未填写，PRINTFORMW 无正文）
        await era.printAndWait('');
      } else {
        // 非处女
        if (assi_mao) {
          if (EraChara.get(target).talent.get(76) === 1) {
            // 淫乱
            await k11_com_kojo['com-22-1']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k11_com_kojo['com-22-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            // それ以外
            await k11_com_kojo['com-22-3']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          // 淫乱
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-22-4']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k11_com_kojo['com-22-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            // それ以外
            await k11_com_kojo['com-22-6']({ TARGET: target_name });
          }
        }
      }
      EraChara.get(target).cflag.set(323, 1);
      return 0;
    }
    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-22-7']({ PLAYER: player_name });
          await k11_com_kojo['com-22-8']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-22-9']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-22-10']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-11']();
          await k11_com_kojo['com-22-12']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-22-13']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-22-14']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        } else {
          await k11_com_kojo['com-22-15']();
          await k11_com_kojo['com-22-16']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-22-17']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-22-18']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-22-19']();
          await k11_com_kojo['com-22-20']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-22-21']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-22-22']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-23']({ PLAYER: player_name });
          await k11_com_kojo['com-22-24']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-22-25']();
            await k11_com_kojo['com-22-26']();
            await k11_com_kojo['com-22-27']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-22-28']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          await k11_com_kojo['com-22-29']({ PLAYER: player_name });
          await k11_com_kojo['com-22-30']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-22-31']({ PLAYER: player_name });
            await k11_com_kojo['com-22-32']();
            await k11_com_kojo['com-22-33']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-22-34']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3＋V感覚Lv3以上
        if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-35']();
          await k11_com_kojo['com-22-36']();
          await k11_com_kojo['com-22-37']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-22-38']();
          await k11_com_kojo['com-22-39']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-22-40']();
        await k11_com_kojo['com-22-41']();
        await k11_com_kojo['com-22-42']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-22-43']();
        await k11_com_kojo['com-22-44']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(323, 2);
      }
    } else {
      // 淫乱
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-22-45']();
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-46']();
        } else {
          await k11_com_kojo['com-22-47']();
        }
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-22-48']();
        } else {
          await k11_com_kojo['com-22-49']();
        }
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-22-50']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-51']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-22-52']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(323, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(323) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-22-53']({ TARGET: target_name });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-54']();
        } else {
          await k11_com_kojo['com-22-55']();
        }
        if (EraChara.get(target).abl.get(2) >= 3) {
          await k11_com_kojo['com-22-56']();
        } else {
          await k11_com_kojo['com-22-57']();
        }
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-22-58']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-59']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-22-60']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(323, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(323) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3＋V感覚Lv3以上
        await k11_com_kojo['com-22-61']();
        if (rand_n(2) === 0) {
          await k11_com_kojo['com-22-62']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-22-63']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(323, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(323) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-22-64']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(323, 3);
      } else if (
        EraChara.get(target).cflag.get(323) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-22-65']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(323, 2);
      }
    }
    return 0;
  }

  // IF SELECTCOM == 23（背面座位 CFLAG:324）

  /** COM 23：背面座位 */
  async com_23(rand) {
    const { rand_n, target, player, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    // 「TALENT:PLAYER:121 == 0 && TALENT:PLAYER:122 == 0 ? 电动假阳具 # 阴茎」
    const weapon =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';
    if (EraChara.get(target).cflag.get(324) === 0) {
      // 初めて
      if (is_virgin(target)) {
        // 处女（模板骨架未填写，PRINTFORMW 无正文）
        await era.printAndWait(''); // PRINTFORMW 空行
      } else {
        // 非处女
        if (assi_mao) {
          if (EraChara.get(target).talent.get(76) === 1) {
            // 淫乱
            await k11_com_kojo['com-23-1']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k11_com_kojo['com-23-2']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          } else {
            // それ以外
            await k11_com_kojo['com-23-3']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            // 淫乱
            await k11_com_kojo['com-23-4']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            // 爱慕
            await k11_com_kojo['com-23-5']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          } else {
            // それ以外
            await k11_com_kojo['com-23-6']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          }
        }
      }
      EraChara.get(target).cflag.set(324, 1);
      return 0;
    }
    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-23-7']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-8']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-23-9']({ TARGET: target_name });
            await k11_com_kojo['com-23-10']({ TARGET: target_name });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-23-11']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-12']();
            await k11_com_kojo['com-23-13']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-23-14']();
            await k11_com_kojo['com-23-15']({ TARGET: target_name });
          }
        } else {
          await k11_com_kojo['com-23-16']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-17']();
            await k11_com_kojo['com-23-18']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-23-19']();
            await k11_com_kojo['com-23-20']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (rand_n(3) === 0) {
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-21']();
          } else {
            await k11_com_kojo['com-23-22']();
          }
          await k11_com_kojo['com-23-23']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-23-24']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-25']();
            await k11_com_kojo['com-23-26']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-23-27']();
            await k11_com_kojo['com-23-28']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        } else {
          await k11_com_kojo['com-23-29']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-30']();
            await k11_com_kojo['com-23-31']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-23-32']();
            await k11_com_kojo['com-23-33']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3＋V感覚Lv3以上
        if (rand_n(2) === 0) {
          await k11_com_kojo['com-23-34']();
        } else {
          await k11_com_kojo['com-23-35']();
        }
        await k11_com_kojo['com-23-36']();
        await k11_com_kojo['com-23-37']({ TARGET: target_name });
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-23-38']();
        await k11_com_kojo['com-23-39']();
        await k11_com_kojo['com-23-40']({
          TARGET: target_name,
          PLAYER: player_name,
          WEAPON: weapon,
        });
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-23-41']({ PLAYER: player_name });
        await k11_com_kojo['com-23-42']();
        await k11_com_kojo['com-23-43']({
          TARGET: target_name,
          PLAYER: player_name,
          WEAPON: weapon,
        });
        EraChara.get(target).cflag.set(324, 2);
      }
    } else {
      // 淫乱
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 5 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-23-44']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-45']();
            await k11_com_kojo['com-23-46']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-23-47']();
            await k11_com_kojo['com-23-48']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-23-49']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-50']();
            await k11_com_kojo['com-23-51']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-23-52']();
            await k11_com_kojo['com-23-53']({ TARGET: target_name });
          }
        } else {
          await k11_com_kojo['com-23-54']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-55']();
            await k11_com_kojo['com-23-56']();
            await k11_com_kojo['com-23-57']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-23-58']();
            await k11_com_kojo['com-23-59']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        EraChara.get(target).cflag.set(324, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(324) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-23-60']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-61']({ TARGET: target_name });
            await k11_com_kojo['com-23-62']({
              TARGET: target_name,
              WEAPON: weapon,
            });
          } else {
            await k11_com_kojo['com-23-63']();
            await k11_com_kojo['com-23-64']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-23-65']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-66']();
            await k11_com_kojo['com-23-67']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-23-68']();
            await k11_com_kojo['com-23-69']({ TARGET: target_name });
          }
        } else {
          await k11_com_kojo['com-23-70']();
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-23-71']();
            await k11_com_kojo['com-23-72']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-23-73']();
            await k11_com_kojo['com-23-74']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
        EraChara.get(target).cflag.set(324, 5);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        EraChara.get(target).abl.get(2) >= 3 &&
        (EraChara.get(target).cflag.get(324) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3＋V感覚Lv3以上
        if (rand_n(2) === 0) {
          await k11_com_kojo['com-23-75']();
        } else {
          await k11_com_kojo['com-23-76']();
        }
        if (rand_n(2) === 0) {
          await k11_com_kojo['com-23-77']();
          await k11_com_kojo['com-23-78']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-23-79']();
          await k11_com_kojo['com-23-80']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(324, 4);
      } else if (
        EraChara.get(target).mark.get(2) === 3 &&
        (EraChara.get(target).cflag.get(324) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // 屈服刻印Lv3
        await k11_com_kojo['com-23-81']({
          TARGET: target_name,
          PLAYER: player_name,
          WEAPON: weapon,
        });
        EraChara.get(target).cflag.set(324, 3);
      } else if (
        EraChara.get(target).cflag.get(324) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外
        await k11_com_kojo['com-23-82']({
          TARGET: target_name,
          PLAYER: player_name,
          WEAPON: weapon,
        });
        EraChara.get(target).cflag.set(324, 2);
      }
    }
    return 0;
  }

  // IF SELECTCOM == 26（正常位肛交 CFLAG:327）

  /** COM 26：正常位肛交 */
  async com_26(rand) {
    const { rand_n, target, player, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    // 「TALENT:PLAYER:121 == 0 && TALENT:PLAYER:122 == 0 ? 电动假阳具 # 阴茎」
    // 本节无独立声明行，三目宏内联出现于各 PRINTFORMW 语句里，首次出现
    // 在初めて层助手玛奥淫乱支
    const weapon =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';
    if (EraChara.get(target).cflag.get(327) === 0) {
      // 初めて（不分处女/非处女）
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-26-1']();
          await k11_com_kojo['com-26-2']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-26-3']();
          await k11_com_kojo['com-26-4']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
          await k11_com_kojo['com-26-5']();
          await k11_com_kojo['com-26-6']({ PLAYER: player_name });
        } else {
          // それ以外（爱慕無し）
          await k11_com_kojo['com-26-7']();
          await k11_com_kojo['com-26-8']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          // 淫乱
          await k11_com_kojo['com-26-9']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k11_com_kojo['com-26-10']({ PLAYER: player_name });
          } else {
            await k11_com_kojo['com-26-11']({ PLAYER: player_name });
          }
          await k11_com_kojo['com-26-12']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          // 爱慕
          await k11_com_kojo['com-26-13']({ TARGET: target_name });
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k11_com_kojo['com-26-14']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-26-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          // それ以外（爱慕無し）
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k11_com_kojo['com-26-16']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-26-17']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      }
      EraChara.get(target).cflag.set(327, 1);
      return 0;
    }
    // 二回目以降
    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱＋A感覚Lv3以上
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-18']({ PLAYER: player_name });
          await k11_com_kojo['com-26-19']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-20']();
          await k11_com_kojo['com-26-21']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
        } else {
          await k11_com_kojo['com-26-22']();
          await k11_com_kojo['com-26-23']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
          await k11_com_kojo['com-26-24']({ TARGET: target_name });
        }
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-26-25']();
        await k11_com_kojo['com-26-26']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-27']();
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-28']();
        } else {
          await k11_com_kojo['com-26-29']();
        }
        await k11_com_kojo['com-26-30']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕＋A感覚Lv3以上
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-31']();
          await k11_com_kojo['com-26-32']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-33']();
          await k11_com_kojo['com-26-34']({
            PLAYER: player_name,
            TARGET: target_name,
            WEAPON: weapon,
          });
        } else {
          await k11_com_kojo['com-26-35']();
          await k11_com_kojo['com-26-36']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-26-37']();
        await k11_com_kojo['com-26-38']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-39']();
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-40']();
        } else {
          await k11_com_kojo['com-26-41']();
        }
        await k11_com_kojo['com-26-42']();
        await k11_com_kojo['com-26-43']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // A感覚Lv3以上
        await k11_com_kojo['com-26-44']();
        await k11_com_kojo['com-26-45']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-46']();
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-47']();
        } else {
          await k11_com_kojo['com-26-48']();
        }
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（爱慕無し、A感覚Lv3未満）
        await k11_com_kojo['com-26-49']();
        await k11_com_kojo['com-26-50']({
          PLAYER: player_name,
          TARGET: target_name,
          WEAPON: weapon,
        });
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-51']();
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-52']();
        } else {
          await k11_com_kojo['com-26-53']();
        }
        await k11_com_kojo['com-26-54']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 2);
      }
    } else {
      // 淫乱＋A感覚Lv3以上
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-55']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await k11_com_kojo['com-26-56']();
          await k11_com_kojo['com-26-57']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-58']();
          await k11_com_kojo['com-26-59']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-26-60']();
          await k11_com_kojo['com-26-61']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        EraChara.get(target).cflag.set(327, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 5 || era_flag.kojo_switch === 2)
      ) {
        // 淫乱
        await k11_com_kojo['com-26-62']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        await k11_com_kojo['com-26-63']();
        await k11_com_kojo['com-26-64']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 4 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕＋A感覚Lv3以上
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-65']();
          await k11_com_kojo['com-26-66']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-67']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await k11_com_kojo['com-26-68']();
          await k11_com_kojo['com-26-69']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-26-70']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          await k11_com_kojo['com-26-71']();
          await k11_com_kojo['com-26-72']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        EraChara.get(target).cflag.set(327, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(327) <= 3 || era_flag.kojo_switch === 2)
      ) {
        // 爱慕
        await k11_com_kojo['com-26-73']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        await k11_com_kojo['com-26-74']();
        await k11_com_kojo['com-26-75']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(327) <= 2 || era_flag.kojo_switch === 2)
      ) {
        // A感覚Lv3以上
        await k11_com_kojo['com-26-76']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        await k11_com_kojo['com-26-77']();
        await k11_com_kojo['com-26-78']({ TARGET: target_name });
        EraChara.get(target).cflag.set(327, 3);
      } else if (
        EraChara.get(target).cflag.get(327) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        // それ以外（爱慕無し、A感覚Lv3未満）
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-26-79']();
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-26-80']();
        } else {
          await k11_com_kojo['com-26-81']();
        }
        await k11_com_kojo['com-26-82']({
          TARGET: target_name,
          PLAYER: player_name,
        });
        EraChara.get(target).cflag.set(327, 2);
      }
    }
    return 0;
  }

  // IF SELECTCOM == 27（背后位肛交 CFLAG:328）

  /** COM 27：背后位肛交 */
  async com_27(rand) {
    const {
      rand_n,
      target,
      player,
      target_name,
      player_name,
      master_name,
      assi_mao,
    } = bind_ctx(rand);
    const weapon =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';

    if (EraChara.get(target).cflag.get(328) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-27-1']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-27-2']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-27-3']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-27-4']();
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k11_com_kojo['com-27-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-27-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k11_com_kojo['com-27-7']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-27-8']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          if (EraChara.get(target).abl.get(3) >= 3) {
            await k11_com_kojo['com-27-9']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-27-10']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      }
      EraChara.get(target).cflag.set(328, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(328) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-11']();
            await k11_com_kojo['com-27-12']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-27-13']();
            await k11_com_kojo['com-27-14']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-15']();
            await k11_com_kojo['com-27-16']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-27-17']();
            await k11_com_kojo['com-27-18']({ PLAYER: player_name });
          } else {
            await k11_com_kojo['com-27-19']({ TARGET: target_name });
            await k11_com_kojo['com-27-20']({ TARGET: target_name });
            await k11_com_kojo['com-27-21']();
            await k11_com_kojo['com-27-22']({ PLAYER: player_name });
          }
          EraChara.get(target).cflag.set(328, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(328) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-27-23']();
          await k11_com_kojo['com-27-24']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-25']({ PLAYER: player_name });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-26']();
          } else {
            await k11_com_kojo['com-27-27']();
          }
          await k11_com_kojo['com-27-28']({ TARGET: target_name });
          EraChara.get(target).cflag.set(328, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(328) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-29']();
            await k11_com_kojo['com-27-30']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-27-31']();
            await k11_com_kojo['com-27-32']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-33']();
            await k11_com_kojo['com-27-34']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            await k11_com_kojo['com-27-35']();
            await k11_com_kojo['com-27-36']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-27-37']();
            await k11_com_kojo['com-27-38']({ TARGET: target_name });
            await k11_com_kojo['com-27-39']();
            await k11_com_kojo['com-27-40']({ PLAYER: player_name });
          }
          EraChara.get(target).cflag.set(328, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(328) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-27-41']();
          await k11_com_kojo['com-27-42']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-43']({ TARGET: target_name });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-44']({
              TARGET: target_name,
              MASTER: master_name,
            });
          } else {
            await k11_com_kojo['com-27-45']({ TARGET: target_name });
          }
          EraChara.get(target).cflag.set(328, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(328) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-27-46']();
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-47']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-48']();
          } else {
            await k11_com_kojo['com-27-49']();
          }
          await k11_com_kojo['com-27-50']({ TARGET: target_name });
          EraChara.get(target).cflag.set(328, 3);
        } else if (
          EraChara.get(target).cflag.get(328) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-27-51']();
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-52']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-53']();
          } else {
            await k11_com_kojo['com-27-54']();
          }
          await k11_com_kojo['com-27-55']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(328, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(328) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-56']();
            await k11_com_kojo['com-27-57']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-58']();
            await k11_com_kojo['com-27-59']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-27-60']();
            await k11_com_kojo['com-27-61']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          EraChara.get(target).cflag.set(328, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(328) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-27-62']({ TARGET: target_name });
          await k11_com_kojo['com-27-63']();
          await k11_com_kojo['com-27-64']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          EraChara.get(target).cflag.set(328, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(328) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-27-65']({ PLAYER: player_name });
            await k11_com_kojo['com-27-66']();
            await k11_com_kojo['com-27-67']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-68']({ TARGET: target_name });
            await k11_com_kojo['com-27-69']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-27-70']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-27-71']();
            await k11_com_kojo['com-27-72']({ PLAYER: player_name });
          }
          EraChara.get(target).cflag.set(328, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(328) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-27-73']({ TARGET: target_name });
          if (rand_n(2) === 0) {
            await k11_com_kojo['com-27-74']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-27-75']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
          await k11_com_kojo['com-27-76']();
          EraChara.get(target).cflag.set(328, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(328) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-27-77']();
          await k11_com_kojo['com-27-78']({ TARGET: target_name });
          EraChara.get(target).cflag.set(328, 3);
        } else if (
          EraChara.get(target).cflag.get(328) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-27-79']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          EraChara.get(target).cflag.set(328, 2);
        }
        return 0;
      }
    }
    return 0;
  }

  // IF SELECTCOM == 28（对面座位肛交 CFLAG:329）

  /** COM 28：对面座位肛交 */
  async com_28(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(329) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-28-1']();
          await k11_com_kojo['com-28-2']();
          await k11_com_kojo['com-28-3']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-28-4']();
          await k11_com_kojo['com-28-5']();
          await k11_com_kojo['com-28-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-28-7']();
          await k11_com_kojo['com-28-8']();
          await k11_com_kojo['com-28-9']();
          await k11_com_kojo['com-28-10']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-28-11']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-28-12']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-28-13']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(329, 1);
      return 0;
    }

    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-28-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await k11_com_kojo['com-28-15']();
          await k11_com_kojo['com-28-16']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-28-17']({ TARGET: target_name });
          await k11_com_kojo['com-28-18']();
          await k11_com_kojo['com-28-19']({ PLAYER: player_name });
        } else {
          await k11_com_kojo['com-28-20']({ TARGET: target_name });
          await k11_com_kojo['com-28-21']();
          await k11_com_kojo['com-28-22']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        EraChara.get(target).cflag.set(329, 7);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-28-23']();
        await k11_com_kojo['com-28-24']();
        await k11_com_kojo['com-28-25']({ PLAYER: player_name });
        await k11_com_kojo['com-28-26']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(329, 6);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(3) === 0) {
          await k11_com_kojo['com-28-27']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          await k11_com_kojo['com-28-28']();
          await k11_com_kojo['com-28-29']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (rand_n(2) === 0) {
          await k11_com_kojo['com-28-30']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await k11_com_kojo['com-28-31']();
          await k11_com_kojo['com-28-32']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-28-33']({ TARGET: target_name });
          await k11_com_kojo['com-28-34']();
          await k11_com_kojo['com-28-35']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
        EraChara.get(target).cflag.set(329, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-28-36']();
        await k11_com_kojo['com-28-37']();
        await k11_com_kojo['com-28-38']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(329, 4);
      } else if (
        EraChara.get(target).abl.get(3) >= 3 &&
        (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-28-39']();
        await k11_com_kojo['com-28-40']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        EraChara.get(target).cflag.set(329, 3);
      } else if (
        EraChara.get(target).cflag.get(329) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k11_com_kojo['com-28-41']();
        await k11_com_kojo['com-28-42']();
        await k11_com_kojo['com-28-43']();
        await k11_com_kojo['com-28-44']({ PLAYER: player_name });
        EraChara.get(target).cflag.set(329, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(329) <= 6 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-28-45']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        await k11_com_kojo['com-28-46']();
        await k11_com_kojo['com-28-47']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-28-48']({ TARGET: target_name });
        await k11_com_kojo['com-28-49']();
        await k11_com_kojo['com-28-50']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-28-51']();
        await k11_com_kojo['com-28-52']();
        await k11_com_kojo['com-28-53']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(329, 7);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(329) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-28-54']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      if (rand_n(2) === 0) {
        await k11_com_kojo['com-28-55']();
      } else {
        await k11_com_kojo['com-28-56']();
      }
      await k11_com_kojo['com-28-57']({ PLAYER: player_name });
      EraChara.get(target).cflag.set(329, 6);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(329) <= 4 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-28-58']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        await k11_com_kojo['com-28-59']();
        await k11_com_kojo['com-28-60']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-28-61']({ TARGET: target_name });
        await k11_com_kojo['com-28-62']();
        await k11_com_kojo['com-28-63']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-28-64']();
        await k11_com_kojo['com-28-65']();
        await k11_com_kojo['com-28-66']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      EraChara.get(target).cflag.set(329, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(329) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-28-67']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-28-68']();
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-28-69']();
      } else {
        await k11_com_kojo['com-28-70']();
      }
      await k11_com_kojo['com-28-71']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      EraChara.get(target).cflag.set(329, 4);
    } else if (
      EraChara.get(target).abl.get(3) >= 3 &&
      (EraChara.get(target).cflag.get(329) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-28-72']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      await k11_com_kojo['com-28-73']();
      await k11_com_kojo['com-28-74']({ TARGET: target_name });
      EraChara.get(target).cflag.set(329, 3);
    } else if (
      EraChara.get(target).cflag.get(329) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k11_com_kojo['com-28-75']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      if (rand_n(3) === 0) {
        await k11_com_kojo['com-28-76']();
      } else if (rand_n(2) === 0) {
        await k11_com_kojo['com-28-77']();
      } else {
        await k11_com_kojo['com-28-78']();
      }
      await k11_com_kojo['com-28-79']({
        PLAYER: player_name,
        TARGET: target_name,
      });
      EraChara.get(target).cflag.set(329, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 29（背面座位肛交 CFLAG:330）

  /** COM 29：背面座位肛交 */
  async com_29(rand) {
    const { rand_n, target, player, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    const weapon =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';

    if (EraChara.get(target).cflag.get(330) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-29-1']();
          await k11_com_kojo['com-29-2']();
          await k11_com_kojo['com-29-3']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-29-4']();
          await k11_com_kojo['com-29-5']();
          await k11_com_kojo['com-29-6']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        } else {
          await k11_com_kojo['com-29-7']();
          await k11_com_kojo['com-29-8']();
          await k11_com_kojo['com-29-9']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-29-10']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-29-11']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        } else {
          await k11_com_kojo['com-29-12']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
        }
      }
      // CFLAG:TARGET:330  = 1（变量语义：CFLAG 族，TARGET:330）
      EraChara.get(target).cflag.set(330, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(330) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-13']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            await k11_com_kojo['com-29-14']();
            await k11_com_kojo['com-29-15']({ TARGET: target_name });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-16']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-29-17']();
            await k11_com_kojo['com-29-18']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-29-19']();
            await k11_com_kojo['com-29-20']();
            await k11_com_kojo['com-29-21']();
            await k11_com_kojo['com-29-22']();
            await k11_com_kojo['com-29-23']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
          }
          // CFLAG:330  = 7（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(330) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-29-24']();
          await k11_com_kojo['com-29-25']();
          await k11_com_kojo['com-29-26']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          // CFLAG:330  = 6（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(330) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-27']();
            await k11_com_kojo['com-29-28']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-29']({ PLAYER: player_name });
            await k11_com_kojo['com-29-30']();
            await k11_com_kojo['com-29-31']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-29-32']();
            await k11_com_kojo['com-29-33']();
            await k11_com_kojo['com-29-34']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          }
          // CFLAG:330  = 5（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(330) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-29-35']();
          await k11_com_kojo['com-29-36']();
          await k11_com_kojo['com-29-37']({
            PLAYER: player_name,
            WEAPON: weapon,
          });
          // CFLAG:330  = 4（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(330) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-29-38']();
          await k11_com_kojo['com-29-39']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          // CFLAG:330  = 3（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 3);
        } else if (
          EraChara.get(target).cflag.get(330) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-29-40']();
          await k11_com_kojo['com-29-41']();
          await k11_com_kojo['com-29-42']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          // CFLAG:330  = 2（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(330) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-43']({ TARGET: target_name });
            await k11_com_kojo['com-29-44']();
            await k11_com_kojo['com-29-45']({ PLAYER: player_name });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-46']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-29-47']();
            await k11_com_kojo['com-29-48']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-29-49']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:330  = 7（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(330) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-50']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-51']();
          } else {
            await k11_com_kojo['com-29-52']();
          }
          await k11_com_kojo['com-29-53']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:330  = 6（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(330) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-54']({ TARGET: target_name });
            await k11_com_kojo['com-29-55']();
            await k11_com_kojo['com-29-56']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-57']();
            await k11_com_kojo['com-29-58']();
            await k11_com_kojo['com-29-59']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-29-60']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:330  = 5（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(330) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-61']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-62']();
          } else {
            await k11_com_kojo['com-29-63']();
          }
          await k11_com_kojo['com-29-64']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:330  = 4（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(330) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-29-65']();
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-66']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-67']();
          } else {
            await k11_com_kojo['com-29-68']();
          }
          await k11_com_kojo['com-29-69']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:330  = 3（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 3);
        } else if (
          EraChara.get(target).cflag.get(330) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-29-70']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-29-71']();
          } else {
            await k11_com_kojo['com-29-72']();
          }
          await k11_com_kojo['com-29-73']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:330  = 2（变量语义：CFLAG 族，330）
          EraChara.get(target).cflag.set(330, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 30（手淫 CFLAG:331）

  /** COM 30：手淫 */
  async com_30(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(331) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-30-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-30-2']({ PLAYER: player_name });
        } else if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-30-3']();
        } else {
          await k11_com_kojo['com-30-4']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-30-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-30-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-30-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-30-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:331  = 1（变量语义：CFLAG 族，TARGET:331）
      EraChara.get(target).cflag.set(331, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(331) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-30-9']({ PLAYER: player_name });
          // CFLAG:331  = 5（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(331) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-30-10']();
          // CFLAG:331  = 4（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(331) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // 侍奉精神Lv3以上
          await k11_com_kojo['com-30-11']();
          // CFLAG:331  = 3（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 3);
        } else if (
          EraChara.get(target).cflag.get(331) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-30-12']({ PLAYER: player_name });
          // CFLAG:331  = 2（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(331) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(2) === 0) {
            await k11_com_kojo['com-30-13']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-30-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:331  = 5（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(331) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(2) === 0) {
            await k11_com_kojo['com-30-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-30-16']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:331  = 4（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(331) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          // 侍奉精神Lv3以上
          await k11_com_kojo['com-30-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:331  = 3（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 3);
        } else if (
          EraChara.get(target).cflag.get(331) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-30-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:331  = 2（变量语义：CFLAG 族，331）
          EraChara.get(target).cflag.set(331, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 31（口交 CFLAG:332）

  /** COM 31：口交(奴) */
  async com_31(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(332) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-31-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-31-2']();
        } else if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-31-3']();
        } else {
          await k11_com_kojo['com-31-4']();
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-31-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-31-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-31-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-31-8']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:332  = 1（变量语义：CFLAG 族，TARGET:332）
      EraChara.get(target).cflag.set(332, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(332) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-31-9']();
          // CFLAG:332  = 5（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(332) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-31-10']();
          // CFLAG:332  = 4（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(332) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-31-11']();
          // CFLAG:332  = 3（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 3);
        } else if (
          EraChara.get(target).cflag.get(332) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-31-12']();
          // CFLAG:332  = 2（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(332) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            // COM31-RAND
            await k11_com_kojo['com-31-13']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (rand_n(2) === 0) {
            // COM31-RAND
            await k11_com_kojo['com-31-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-31-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:332  = 5（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(332) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-31-16']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-31-17']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-31-18']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:332  = 4（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(332) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(2) === 0) {
            await k11_com_kojo['com-31-19']();
          } else {
            await k11_com_kojo['com-31-20']();
          }
          await k11_com_kojo['com-31-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:332  = 3（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 3);
        } else if (
          EraChara.get(target).cflag.get(332) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-31-22']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:332  = 2（变量语义：CFLAG 族，332）
          EraChara.get(target).cflag.set(332, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 32（乳交 CFLAG:333）

  /** COM 32：乳交 */
  async com_32(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(333) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-32-1']({ PLAYER: player_name });
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-32-2']({ TARGET: target_name });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-32-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k11_com_kojo['com-32-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-32-5']({ TARGET: target_name });
      }
      // CFLAG:TARGET:333 = 1（乳交初次）
      EraChara.get(target).cflag.set(333, 1);
      return 0;
    }

    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 4 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k11_com_kojo['com-32-6']({ PLAYER: player_name });
        } else {
          await k11_com_kojo['com-32-7']();
        }
        EraChara.get(target).cflag.set(333, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (rand_n(2) === 0) {
          await k11_com_kojo['com-32-8']({ PLAYER: player_name });
        } else {
          await k11_com_kojo['com-32-9']();
        }
        EraChara.get(target).cflag.set(333, 4);
      } else if (
        EraChara.get(target).abl.get(16) >= 3 &&
        (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-32-10']({ PLAYER: player_name });
        EraChara.get(target).cflag.set(333, 3);
      } else if (
        EraChara.get(target).cflag.get(333) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k11_com_kojo['com-32-11']();
        EraChara.get(target).cflag.set(333, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(333) <= 4 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k11_com_kojo['com-32-12']({ TARGET: target_name });
      } else {
        await k11_com_kojo['com-32-13']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(333, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(333) <= 3 || era_flag.kojo_switch === 2)
    ) {
      if (rand_n(2) === 0) {
        await k11_com_kojo['com-32-14']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-32-15']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(333, 4);
    } else if (
      EraChara.get(target).abl.get(16) >= 3 &&
      (EraChara.get(target).cflag.get(333) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-32-16']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(333, 3);
    } else if (
      EraChara.get(target).cflag.get(333) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k11_com_kojo['com-32-17']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(333, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 33（素股 CFLAG:334）

  /** COM 33：股间性交 */
  async com_33(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(334) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-33-1']();
      } else if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-33-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-33-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-33-4']({ TARGET: target_name });
      }
      EraChara.get(target).cflag.set(334, 1);
      return 0;
    }

    if (assi_mao) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-33-5']();
        EraChara.get(target).cflag.set(334, 6);
      } else if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-33-6']();
        EraChara.get(target).cflag.set(334, 5);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        EraChara.get(target).talent.get(0) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-33-7']();
        EraChara.get(target).cflag.set(334, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-33-8']();
        EraChara.get(target).cflag.set(334, 3);
      } else if (
        EraChara.get(target).cflag.get(334) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k11_com_kojo['com-33-9']();
        EraChara.get(target).cflag.set(334, 2);
      }
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 5 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-33-10']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(334, 6);
    } else if (
      EraChara.get(target).talent.get(76) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 4 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-33-11']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(334, 5);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      EraChara.get(target).talent.get(0) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 3 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-33-12']({ TARGET: target_name });
      EraChara.get(target).cflag.set(334, 4);
    } else if (
      EraChara.get(target).talent.get(85) === 1 &&
      (EraChara.get(target).cflag.get(334) <= 2 || era_flag.kojo_switch === 2)
    ) {
      await k11_com_kojo['com-33-13']({
        TARGET: target_name,
        PLAYER: player_name,
      });
      EraChara.get(target).cflag.set(334, 3);
    } else if (
      EraChara.get(target).cflag.get(334) <= 1 ||
      era_flag.kojo_switch === 2
    ) {
      await k11_com_kojo['com-33-14']({ TARGET: target_name });
      EraChara.get(target).cflag.set(334, 2);
    }
    return 0;
  }

  // IF SELECTCOM == 34（骑乘位 CFLAG:335）

  /** COM 34：骑乘位 */
  async com_34(rand) {
    const {
      rand_n,
      target,
      player,
      target_name,
      player_name,
      master_name,
      assi_mao,
    } = bind_ctx(rand);
    const weapon =
      EraChara.get(player).talent.get(121) === 0 &&
      EraChara.get(player).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';

    if (EraChara.get(target).cflag.get(335) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (assi_mao) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-34-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-34-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-34-3']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-34-4']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-34-5']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-34-6']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        }
      } else {
        if (assi_mao) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-34-7']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-34-8']();
            await k11_com_kojo['com-34-9']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-34-10']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-34-11']();
            await k11_com_kojo['com-34-12']({
              TARGET: target_name,
              MASTER: master_name,
            });
          } else {
            await k11_com_kojo['com-34-13']();
            await k11_com_kojo['com-34-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-34-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-34-16']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-34-17']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await era.printAndWait('');
          }
        }
      }
      // CFLAG:TARGET:335  = 1（变量语义：CFLAG 族，TARGET:335）
      EraChara.get(target).cflag.set(335, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(335) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-34-18']();
            if (rand_n(4) === 0) {
              await k11_com_kojo['com-34-19']();
              await k11_com_kojo['com-34-20']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (rand_n(3) === 0) {
              await k11_com_kojo['com-34-21']();
              await k11_com_kojo['com-34-22']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else if (rand_n(2) === 0) {
              await k11_com_kojo['com-34-23']();
              await k11_com_kojo['com-34-24']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k11_com_kojo['com-34-25']();
              await k11_com_kojo['com-34-26']({
                TARGET: target_name,
                PLAYER: player_name,
                WEAPON: weapon,
              });
            }
          } else {
            await k11_com_kojo['com-34-27']({
              TARGET: target_name,
              PLAYER: player_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-34-28']();
            await k11_com_kojo['com-34-29']({ TARGET: target_name });
          }
          // CFLAG:335  = 6（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(335) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-34-30']();
            if (rand_n(4) === 0) {
              await k11_com_kojo['com-34-31']();
              await k11_com_kojo['com-34-32']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else if (rand_n(3) === 0) {
              await k11_com_kojo['com-34-33']();
              await k11_com_kojo['com-34-34']({
                PLAYER: player_name,
                WEAPON: weapon,
                TARGET: target_name,
              });
            } else if (rand_n(2) === 0) {
              await k11_com_kojo['com-34-35']();
              await k11_com_kojo['com-34-36']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k11_com_kojo['com-34-37']();
              await k11_com_kojo['com-34-38']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else {
            await k11_com_kojo['com-34-39']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
            await k11_com_kojo['com-34-40']();
            await k11_com_kojo['com-34-41']({
              MASTER: master_name,
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
          // CFLAG:335  = 5（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 5);
        } else if (
          EraChara.get(target).mark.get(2) === 3 &&
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(335) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-34-42']();
          if (rand_n(4) === 0) {
            await k11_com_kojo['com-34-43']();
            await k11_com_kojo['com-34-44']({
              PLAYER: player_name,
              WEAPON: weapon,
              TARGET: target_name,
            });
            await k11_com_kojo['com-34-45']();
          } else if (rand_n(3) === 0) {
            await k11_com_kojo['com-34-46']();
            await k11_com_kojo['com-34-47']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-34-48']();
            await k11_com_kojo['com-34-49']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
            });
          } else {
            await k11_com_kojo['com-34-50']();
            await k11_com_kojo['com-34-51']({
              PLAYER: player_name,
              TARGET: target_name,
              WEAPON: weapon,
              MASTER: master_name,
            });
          }
          // CFLAG:335  = 4（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 4);
        } else if (
          EraChara.get(target).mark.get(2) === 3 &&
          (EraChara.get(target).cflag.get(335) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-34-52']();
          await k11_com_kojo['com-34-53']({
            TARGET: target_name,
            PLAYER: player_name,
            WEAPON: weapon,
          });
          // CFLAG:335  = 3（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 3);
        } else if (
          EraChara.get(target).cflag.get(335) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-34-54']();
          await k11_com_kojo['com-34-55']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:335  = 2（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(335) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-34-56']({ TARGET: target_name });
            if (rand_n(4) === 0) {
              await k11_com_kojo['com-34-57']();
            } else if (rand_n(3) === 0) {
              await k11_com_kojo['com-34-58']();
            } else if (rand_n(2) === 0) {
              await k11_com_kojo['com-34-59']();
            } else {
              await k11_com_kojo['com-34-60']();
            }
            if (rand_n(4) === 0) {
              await k11_com_kojo['com-34-61']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (rand_n(3) === 0) {
              await k11_com_kojo['com-34-62']({ TARGET: target_name });
            } else if (rand_n(2) === 0) {
              await k11_com_kojo['com-34-63']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-34-64']({ TARGET: target_name });
            }
          } else {
            await k11_com_kojo['com-34-65']({ PLAYER: player_name });
            await k11_com_kojo['com-34-66']();
            await k11_com_kojo['com-34-67']({ TARGET: target_name });
          }
          // CFLAG:335  = 6（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(335) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(target).abl.get(2) >= 3) {
            await k11_com_kojo['com-34-68']();
            if (rand_n(4) === 0) {
              await k11_com_kojo['com-34-69']();
            } else if (rand_n(3) === 0) {
              await k11_com_kojo['com-34-70']();
            } else if (rand_n(2) === 0) {
              await k11_com_kojo['com-34-71']();
            } else {
              await k11_com_kojo['com-34-72']();
            }
            if (rand_n(4) === 0) {
              await k11_com_kojo['com-34-73']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (rand_n(3) === 0) {
              await k11_com_kojo['com-34-74']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else if (rand_n(2) === 0) {
              await k11_com_kojo['com-34-75']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-34-76']({ TARGET: target_name });
            }
          } else {
            await k11_com_kojo['com-34-77']();
            await k11_com_kojo['com-34-78']({ TARGET: target_name });
          }
          // CFLAG:335  = 5（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 5);
        } else if (
          EraChara.get(target).mark.get(2) === 3 &&
          EraChara.get(target).abl.get(2) >= 3 &&
          (EraChara.get(target).cflag.get(335) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-34-79']();
          if (rand_n(4) === 0) {
            await k11_com_kojo['com-34-80']();
          } else if (rand_n(3) === 0) {
            await k11_com_kojo['com-34-81']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-34-82']();
          } else {
            await k11_com_kojo['com-34-83']();
          }
          if (rand_n(4) === 0) {
            await k11_com_kojo['com-34-84']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (rand_n(3) === 0) {
            await k11_com_kojo['com-34-85']({ TARGET: target_name });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-34-86']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-34-87']({ TARGET: target_name });
          }
          // CFLAG:335  = 4（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 4);
        } else if (
          EraChara.get(target).mark.get(2) === 3 &&
          (EraChara.get(target).cflag.get(335) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-34-88']();
          await k11_com_kojo['com-34-89']({ TARGET: target_name });
          // CFLAG:335  = 3（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 3);
        } else if (
          EraChara.get(target).cflag.get(335) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-34-90']({ TARGET: target_name });
          // CFLAG:335  = 2（变量语义：CFLAG 族，335）
          EraChara.get(target).cflag.set(335, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM === 35（泡踊り／全身擦洗 CFLAG:336）

  /** COM 35：全身擦洗 */
  async com_35(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(336) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-35-1']();
      } else {
        if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-35-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-35-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:336  = 1（变量语义：CFLAG 族，TARGET:336）
      EraChara.get(target).cflag.set(336, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(336) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-35-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:336  = 5（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(336) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-35-5']();
          // CFLAG:336  = 4（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(336) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-35-6']();
          // CFLAG:336  = 3（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 3);
        } else if (
          EraChara.get(target).cflag.get(336) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-35-7']({ PLAYER: player_name });
          // CFLAG:336  = 2（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(336) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-35-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (rand_n(2)) {
            await k11_com_kojo['com-35-9']();
          } else {
            await k11_com_kojo['com-35-10']();
          }
          // CFLAG:336  = 5（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(336) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-35-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:336  = 4（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(336) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-35-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:336  = 3（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 3);
        } else if (
          EraChara.get(target).cflag.get(336) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-35-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:336  = 2（变量语义：CFLAG 族，336）
          EraChara.get(target).cflag.set(336, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM === 36（骑乘位肛交 CFLAG:337）

  /** COM 36：骑乘位肛交 */
  async com_36(rand) {
    const { rand_n, target, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(337) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-36-1']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          await k11_com_kojo['com-36-2']();
          await k11_com_kojo['com-36-3']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-36-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          await k11_com_kojo['com-36-5']();
          await k11_com_kojo['com-36-6']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-36-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          await k11_com_kojo['com-36-8']();
          await k11_com_kojo['com-36-9']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-36-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-36-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-36-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:337  = 1（变量语义：CFLAG 族，TARGET:337）
      EraChara.get(target).cflag.set(337, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(337) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-13']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-36-14']();
            await k11_com_kojo['com-36-15']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-16']({ TARGET: target_name });
            await k11_com_kojo['com-36-17']();
            await k11_com_kojo['com-36-18']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-36-19']({ TARGET: target_name });
            await k11_com_kojo['com-36-20']();
            await k11_com_kojo['com-36-21']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
          // CFLAG:337  = 7（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(337) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-36-22']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-23']();
            await k11_com_kojo['com-36-24']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-25']();
            await k11_com_kojo['com-36-26']();
          } else {
            await k11_com_kojo['com-36-27']();
            await k11_com_kojo['com-36-28']();
          }
          await k11_com_kojo['com-36-29']({ TARGET: target_name });
          // CFLAG:337  = 6（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(337) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-30']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-36-31']();
            await k11_com_kojo['com-36-32']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-33']({ TARGET: target_name });
            await k11_com_kojo['com-36-34']();
            await k11_com_kojo['com-36-35']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-36-36']({ TARGET: target_name });
            await k11_com_kojo['com-36-37']();
            await k11_com_kojo['com-36-38']({ TARGET: target_name });
          }
          // CFLAG:337  = 5（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(337) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-36-39']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-40']();
            await k11_com_kojo['com-36-41']();
            await k11_com_kojo['com-36-42']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-43']();
            await k11_com_kojo['com-36-44']();
            await k11_com_kojo['com-36-45']();
          } else {
            await k11_com_kojo['com-36-46']();
            await k11_com_kojo['com-36-47']();
          }
          await k11_com_kojo['com-36-48']({ TARGET: target_name });
          // CFLAG:337  = 4（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(337) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-49']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            await k11_com_kojo['com-36-50']({ TARGET: target_name });
            await k11_com_kojo['com-36-51']({ TARGET: target_name });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-52']();
            await k11_com_kojo['com-36-53']({ TARGET: target_name });
            await k11_com_kojo['com-36-54']();
            await k11_com_kojo['com-36-55']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-36-56']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            await k11_com_kojo['com-36-57']();
            await k11_com_kojo['com-36-58']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            await k11_com_kojo['com-36-59']();
            await k11_com_kojo['com-36-60']({ PLAYER: player_name });
          }
          // CFLAG:337  = 3（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 3);
        } else if (
          EraChara.get(target).cflag.get(337) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-36-61']({ TARGET: target_name });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-62']();
            await k11_com_kojo['com-36-63']();
            await k11_com_kojo['com-36-64']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-65']();
            await k11_com_kojo['com-36-66']();
            await k11_com_kojo['com-36-67']();
          } else {
            await k11_com_kojo['com-36-68']();
            await k11_com_kojo['com-36-69']();
            await k11_com_kojo['com-36-70']();
          }
          await k11_com_kojo['com-36-71']({ TARGET: target_name });
          // CFLAG:337  = 2（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(337) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-72']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-36-73']();
            await k11_com_kojo['com-36-74']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-75']();
            await k11_com_kojo['com-36-76']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-36-77']({ TARGET: target_name });
            await k11_com_kojo['com-36-78']();
            await k11_com_kojo['com-36-79']({ PLAYER: player_name });
          }
          // CFLAG:337  = 7（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 7);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(337) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-36-80']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-81']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-82']();
          } else {
            await k11_com_kojo['com-36-83']();
          }
          await k11_com_kojo['com-36-84']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:337  = 6（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(337) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-85']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-36-86']();
            await k11_com_kojo['com-36-87']({ TARGET: target_name });
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-88']({ TARGET: target_name });
            await k11_com_kojo['com-36-89']();
            await k11_com_kojo['com-36-90']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-36-91']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            await k11_com_kojo['com-36-92']();
            await k11_com_kojo['com-36-93']({ TARGET: target_name });
          }
          // CFLAG:337  = 5（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(337) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-36-94']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-95']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-96']();
          } else {
            await k11_com_kojo['com-36-97']({ TARGET: target_name });
          }
          await k11_com_kojo['com-36-98']({ TARGET: target_name });
          // CFLAG:337  = 4（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 4);
        } else if (
          EraChara.get(target).abl.get(3) >= 3 &&
          (EraChara.get(target).cflag.get(337) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-36-99']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-100']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-101']();
          } else {
            await k11_com_kojo['com-36-102']();
          }
          await k11_com_kojo['com-36-103']({ TARGET: target_name });
          // CFLAG:337  = 3（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 3);
        } else if (
          EraChara.get(target).cflag.get(337) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-36-104']({ TARGET: target_name });
          if (rand_n(3) === 0) {
            await k11_com_kojo['com-36-105']();
          } else if (rand_n(2) === 0) {
            await k11_com_kojo['com-36-106']();
          } else {
            await k11_com_kojo['com-36-107']();
          }
          await k11_com_kojo['com-36-108']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:337  = 2（变量语义：CFLAG 族，337）
          EraChara.get(target).cflag.set(337, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM === 37（肛门侍奉 CFLAG:338）

  /** COM 37：肛门侍奉 */
  async com_37(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(338) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-37-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-37-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else {
          await k11_com_kojo['com-37-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:338  = 1（变量语义：CFLAG 族，TARGET:338）
      EraChara.get(target).cflag.set(338, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(338) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-37-4']({ PLAYER: player_name });
          // CFLAG:338  = 5（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(338) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-37-5']({ PLAYER: player_name });
          // CFLAG:338  = 4（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(338) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-37-6']();
          // CFLAG:338  = 3（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 3);
        } else if (
          EraChara.get(target).cflag.get(338) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-37-7']({ PLAYER: player_name });
          // CFLAG:338  = 2（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(338) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-37-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:338  = 5（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(338) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-37-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:338  = 4（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(338) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-37-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:338  = 3（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 3);
        } else if (
          EraChara.get(target).cflag.get(338) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-37-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:338  = 2（变量语义：CFLAG 族，338）
          EraChara.get(target).cflag.set(338, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 40（打屁股 CFLAG:341）

  /** COM 40：打屁股 */
  async com_40(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(341) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-40-1']({ TARGET: target_name });
      } else {
        await k11_com_kojo['com-40-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:341  = 1（变量语义：CFLAG 族，TARGET:341）
      EraChara.get(target).cflag.set(341, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(341) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-40-3']();
          // CFLAG:TARGET:341  = 5（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(341) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-40-4']();
          // CFLAG:TARGET:341  = 4（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 4);
        } else if (
          EraChara.get(target).mark.get(0) === 3 &&
          EraChara.get(target).mark.get(2) === 3 &&
          (EraChara.get(target).cflag.get(341) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-40-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:341  = 3（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 3);
        } else if (
          EraChara.get(target).cflag.get(341) <= 1 &&
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-40-6']({ TARGET: target_name });
          // CFLAG:TARGET:341  = 2（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(341) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-40-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:341  = 5（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(341) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-40-8']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:341  = 4（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 4);
        } else if (
          EraChara.get(target).mark.get(0) === 3 &&
          EraChara.get(target).mark.get(2) === 3 &&
          (EraChara.get(target).cflag.get(341) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-40-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:341  = 3（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 3);
        } else if (
          EraChara.get(target).cflag.get(341) <= 1 &&
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-40-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:341  = 2（变量语义：CFLAG 族，TARGET:341）
          EraChara.get(target).cflag.set(341, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 41（鞭 CFLAG:342）

  /** COM 41：鞭 */
  async com_41(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(342) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-41-1']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-41-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-41-3']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-41-4']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:342  = 1（变量语义：CFLAG 族，TARGET:342）
      EraChara.get(target).cflag.set(342, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(342) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-5']({ TARGET: target_name });
          // CFLAG:TARGET:342  = 9（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(342) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 8（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(342) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 7（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(342) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-8']({ PLAYER: player_name });
          // CFLAG:TARGET:342  = 6（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(342) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-9']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 5（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(342) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-10']({ PLAYER: player_name });
          // CFLAG:TARGET:342  = 4（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(342) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-11']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 3（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 3);
        } else if (
          EraChara.get(target).cflag.get(335) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-41-12']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 2（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(342) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:342  = 9（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(342) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-14']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 8（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(342) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:342  = 7（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(342) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:342  = 6（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(342) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:342  = 5（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(342) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:342  = 4（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(342) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-41-19']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 3（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 3);
        } else if (
          EraChara.get(target).cflag.get(335) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-41-20']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:342  = 2（变量语义：CFLAG 族，TARGET:342）
          EraChara.get(target).cflag.set(342, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 42（针 CFLAG:343）

  /** COM 42：针 */
  async com_42(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(343) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-42-1']({ TARGET: target_name });
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-42-2']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-42-3']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-42-4']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:343  = 1（变量语义：CFLAG 族，TARGET:343）
      EraChara.get(target).cflag.set(343, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(343) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-5']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 9（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(343) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-6']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 8（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(343) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-7']();
          // CFLAG:TARGET:343  = 7（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(343) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-8']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 6（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(343) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-9']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 5（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(343) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-10']();
          // CFLAG:TARGET:343  = 4（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(343) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-11']();
          // CFLAG:TARGET:343  = 3（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 3);
        } else if (
          EraChara.get(target).cflag.get(343) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-42-12']();
          // CFLAG:TARGET:343  = 2（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(343) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-13']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:343  = 9（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(343) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-14']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 8（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(343) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-15']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 7（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(343) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-16']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:343  = 6（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(343) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-17']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 5（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(343) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-18']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 4（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(343) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-42-19']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 3（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 3);
        } else if (
          EraChara.get(target).cflag.get(343) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-42-20']({ TARGET: target_name });
          // CFLAG:TARGET:343  = 2（变量语义：CFLAG 族，TARGET:343）
          EraChara.get(target).cflag.set(343, 2);
        }
      }
      return 0;
    }
  }

  // SELECTCOM 43（眼罩 CFLAG:344 / CFLAG:380）

  /** COM 43：眼罩 */
  async com_43(rand) {
    const { target, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(43) !== 0) {
      if (EraChara.get(target).cflag.get(344) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-43-1']();
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-43-2']();
        } else {
          await k11_com_kojo['com-43-3']();
        }
        // CFLAG:TARGET:344  = 1（变量语义：CFLAG 族，TARGET:344）
        EraChara.get(target).cflag.set(344, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-43-4']({ PLAYER: player_name });
          // CFLAG:TARGET:344  = 9（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-43-5']();
          // CFLAG:TARGET:344  = 8（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-43-6']();
          // CFLAG:TARGET:344  = 7（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(344) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-43-7']();
          // CFLAG:TARGET:344  = 6（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-43-8']();
          // CFLAG:TARGET:344  = 5（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(344) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-43-9']();
          // CFLAG:TARGET:344  = 4（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(344) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-43-10']();
          // CFLAG:TARGET:344  = 3（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 3);
        } else if (
          EraChara.get(target).cflag.get(344) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-43-11']();
          // CFLAG:TARGET:344  = 2（变量语义：CFLAG 族，TARGET:344）
          EraChara.get(target).cflag.set(344, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(43) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(380) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-43-12']();
        // CFLAG:380  = 3（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(380) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-43-13']({ PLAYER: player_name });
        // CFLAG:380  = 2（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 2);
      } else if (
        EraChara.get(target).cflag.get(380) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k11_com_kojo['com-43-14']();
        // CFLAG:380  = 1（变量语义：CFLAG 族，380）
        EraChara.get(target).cflag.set(380, 1);
      }
      return 0;
    }
    return 0;
  }

  // SELECTCOM 44（绳 CFLAG:345 / CFLAG:385）

  /** COM 44：绳子 */
  async com_44(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(44) !== 0) {
      if (EraChara.get(target).cflag.get(345) === 0) {
        if (assi_mao) {
          await k11_com_kojo['com-44-1']();
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-44-2']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-44-3']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-44-4']({ TARGET: target_name });
          }
        }
        // CFLAG:TARGET:345  = 1（变量语义：CFLAG 族，TARGET:345）
        EraChara.get(target).cflag.set(345, 1);
        return 0;
      } else {
        if (assi_mao) {
          if (
            EraChara.get(target).talent.get(76) === 1 &&
            EraChara.get(target).abl.get(21) >= 5 &&
            (EraChara.get(target).cflag.get(345) <= 8 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-5']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            // CFLAG:TARGET:345  = 9（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 9);
          } else if (
            EraChara.get(target).talent.get(76) === 1 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(345) <= 7 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-6']();
            // CFLAG:TARGET:345  = 8（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 8);
          } else if (
            EraChara.get(target).talent.get(76) === 1 &&
            (EraChara.get(target).cflag.get(345) <= 6 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-7']({ PLAYER: player_name });
            // CFLAG:TARGET:345  = 7（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 7);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).abl.get(21) >= 5 &&
            (EraChara.get(target).cflag.get(345) <= 5 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-8']();
            // CFLAG:TARGET:345  = 6（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 6);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(345) <= 4 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-9']();
            // CFLAG:TARGET:345  = 5（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 5);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            (EraChara.get(target).cflag.get(345) <= 3 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-10']();
            // CFLAG:TARGET:345  = 4（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 4);
          } else if (
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(345) <= 2 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-11']();
            // CFLAG:TARGET:345  = 3（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 3);
          } else if (
            EraChara.get(target).cflag.get(345) <= 1 ||
            era_flag.kojo_switch === 2
          ) {
            await k11_com_kojo['com-44-12']();
            // CFLAG:TARGET:345  = 2（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 2);
          }
        } else {
          if (
            EraChara.get(target).talent.get(76) === 1 &&
            EraChara.get(target).abl.get(21) >= 5 &&
            (EraChara.get(target).cflag.get(345) <= 8 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-13']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            // CFLAG:TARGET:345  = 9（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 9);
          } else if (
            EraChara.get(target).talent.get(76) === 1 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(345) <= 7 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-14']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            // CFLAG:TARGET:345  = 8（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 8);
          } else if (
            EraChara.get(target).talent.get(76) === 1 &&
            (EraChara.get(target).cflag.get(345) <= 6 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-15']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            // CFLAG:TARGET:345  = 7（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 7);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).abl.get(21) >= 5 &&
            (EraChara.get(target).cflag.get(345) <= 5 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-16']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            // CFLAG:TARGET:345  = 6（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 6);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(345) <= 4 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-17']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            // CFLAG:TARGET:345  = 5（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 5);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            (EraChara.get(target).cflag.get(345) <= 3 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-18']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            // CFLAG:TARGET:345  = 4（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 4);
          } else if (
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(345) <= 2 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-44-19']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            // CFLAG:TARGET:345  = 3（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 3);
          } else if (
            EraChara.get(target).cflag.get(345) <= 1 ||
            era_flag.kojo_switch === 2
          ) {
            await k11_com_kojo['com-44-20']({
              TARGET: target_name,
              PLAYER: player_name,
            });
            // CFLAG:TARGET:345  = 2（变量语义：CFLAG 族，TARGET:345）
            EraChara.get(target).cflag.set(345, 2);
          }
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(44) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-44-21']();
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(385) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-44-22']();
        // CFLAG:385  = 2（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 2);
      } else if (
        EraChara.get(target).cflag.get(385) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k11_com_kojo['com-44-23']();
        // CFLAG:385  = 1（变量语义：CFLAG 族，385）
        EraChara.get(target).cflag.set(385, 1);
      }
      return 0;
    }
    return 0;
  }

  // SELECTCOM 45（口塞 CFLAG:346 / CFLAG:386）

  /** COM 45：口塞 */
  async com_45(rand) {
    const { target, target_name, player_name } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(45) !== 0) {
      if (EraChara.get(target).cflag.get(346) === 0) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-45-1']({ TARGET: target_name });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-45-2']({ TARGET: target_name });
        } else {
          await k11_com_kojo['com-45-3']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
        // CFLAG:TARGET:346  = 1（变量语义：CFLAG 族，TARGET:346）
        EraChara.get(target).cflag.set(346, 1);
        return 0;
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-45-4']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:346  = 9（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-45-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:346  = 8（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-45-6']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 7（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 5 &&
          (EraChara.get(target).cflag.get(346) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-45-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:346  = 6（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-45-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:346  = 5（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(346) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-45-9']({ TARGET: target_name });
          // CFLAG:TARGET:346  = 4（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 4);
        } else if (
          EraChara.get(target).abl.get(21) >= 3 &&
          (EraChara.get(target).cflag.get(346) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-45-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:346  = 3（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 3);
        } else if (
          EraChara.get(target).cflag.get(346) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-45-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:346  = 2（变量语义：CFLAG 族，TARGET:346）
          EraChara.get(target).cflag.set(346, 2);
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(45) === 0) {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(386) < 3 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-45-12']({ TARGET: target_name });
        // CFLAG:386  = 3（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 3);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(386) < 2 || era_flag.kojo_switch === 2)
      ) {
        await k11_com_kojo['com-45-13']({ TARGET: target_name });
        // CFLAG:386  = 2（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 2);
      } else if (
        EraChara.get(target).cflag.get(386) < 1 ||
        era_flag.kojo_switch === 2
      ) {
        await k11_com_kojo['com-45-14']({ TARGET: target_name });
        // CFLAG:386  = 1（变量语义：CFLAG 族，386）
        EraChara.get(target).cflag.set(386, 1);
      }
      return 0;
    }
    return 0;
  }

  // SELECTCOM 46（灌肠肛塞 CFLAG:347）

  /** COM 46：灌肠+肛塞 */
  async com_46(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).tequip.get(46) !== 0) {
      if (EraChara.get(target).cflag.get(347) === 0) {
        if (assi_mao) {
          await k11_com_kojo['com-46-1']();
          if (EraChara.get(era_flag.assi).cflag.get(347) >= 1) {
            await k11_com_kojo['com-46-2']();
          } else {
            await k11_com_kojo['com-46-3']();
          }
          await k11_com_kojo['com-46-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-46-5']({ TARGET: target_name });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-46-6']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-46-7']({ TARGET: target_name });
          }
        }
        // CFLAG:TARGET:347  = 1（变量语义：CFLAG 族，TARGET:347）
        EraChara.get(target).cflag.set(347, 1);
        return 0;
      } else {
        if (assi_mao) {
          if (
            EraChara.get(target).talent.get(76) === 1 &&
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(347) <= 6 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-8']({ TARGET: target_name });
            // CFLAG:347  = 7（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 7);
          } else if (
            EraChara.get(target).talent.get(76) === 1 &&
            (EraChara.get(target).cflag.get(347) <= 5 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-9']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            // CFLAG:347  = 6（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 6);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(347) <= 4 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-10']({ TARGET: target_name });
            // CFLAG:347  = 5（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 5);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            (EraChara.get(target).cflag.get(347) <= 3 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-11']({
              PLAYER: player_name,
              TARGET: target_name,
            });
            // CFLAG:347  = 4（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 4);
          } else if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(347) <= 2 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-12']({ TARGET: target_name });
            // CFLAG:347  = 3（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 3);
          } else if (
            EraChara.get(target).cflag.get(347) <= 1 ||
            era_flag.kojo_switch === 2
          ) {
            await k11_com_kojo['com-46-13']();
            // CFLAG:347  = 2（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 2);
          }
        } else {
          if (
            EraChara.get(target).talent.get(76) === 1 &&
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(347) <= 6 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-14']({ TARGET: target_name });
            // CFLAG:347  = 7（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 7);
          } else if (
            EraChara.get(target).talent.get(76) === 1 &&
            (EraChara.get(target).cflag.get(347) <= 5 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-15']({ TARGET: target_name });
            // CFLAG:347  = 6（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 6);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(347) <= 4 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-16']({ TARGET: target_name });
            // CFLAG:347  = 5（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 5);
          } else if (
            EraChara.get(target).talent.get(85) === 1 &&
            (EraChara.get(target).cflag.get(347) <= 3 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-17']({ TARGET: target_name });
            // CFLAG:347  = 4（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 4);
          } else if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3 &&
            (EraChara.get(target).cflag.get(347) <= 2 ||
              era_flag.kojo_switch === 2)
          ) {
            await k11_com_kojo['com-46-18']({ TARGET: target_name });
            // CFLAG:347  = 3（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 3);
          } else if (
            EraChara.get(target).cflag.get(347) <= 1 ||
            era_flag.kojo_switch === 2
          ) {
            await k11_com_kojo['com-46-19']({ TARGET: target_name });
            // CFLAG:347  = 2（变量语义：CFLAG 族，347）
            EraChara.get(target).cflag.set(347, 2);
          }
        }
        return 0;
      }
    } else if (EraChara.get(target).tequip.get(46) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3
          ) {
            await k11_com_kojo['com-46-20']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-46-21']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3
          ) {
            await k11_com_kojo['com-46-22']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-46-23']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          }
        } else {
          if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3
          ) {
            await k11_com_kojo['com-46-24']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else {
            await k11_com_kojo['com-46-25']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3
          ) {
            await k11_com_kojo['com-46-26']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-46-27']({ TARGET: target_name });
          }
        } else if (EraChara.get(target).talent.get(85) === 1) {
          if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3
          ) {
            await k11_com_kojo['com-46-28']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-46-29']({ TARGET: target_name });
          }
        } else {
          if (
            EraChara.get(target).abl.get(3) >= 3 &&
            EraChara.get(target).abl.get(21) >= 3
          ) {
            await k11_com_kojo['com-46-30']({ TARGET: target_name });
          } else {
            await k11_com_kojo['com-46-31']({ TARGET: target_name });
          }
        }
      }
      return 0;
    }
    return 0;
  }

  // IF SELECTCOM == 55（放置PLAY CFLAG:356）

  /** COM 55：放置ＰＬＡＹ */
  async com_55(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(356) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-55-1']();
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-55-2']();
      } else {
        await k11_com_kojo['com-55-3']();
      }

      if (EraChara.get(target).tequip.get(11)) {
        await k11_com_kojo['com-55-4']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k11_com_kojo['com-55-5']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k11_com_kojo['com-55-6']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k11_com_kojo['com-55-7']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k11_com_kojo['com-55-8']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k11_com_kojo['com-55-9']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k11_com_kojo['com-55-10']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k11_com_kojo['com-55-11']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k11_com_kojo['com-55-12']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k11_com_kojo['com-55-13']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k11_com_kojo['com-55-14']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k11_com_kojo['com-55-15']({ TARGET: target_name });
      }
      // CFLAG:356  = 1（变量语义：CFLAG 族，356）
      EraChara.get(target).cflag.set(356, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).param.get(5) >= PALAMLV[3] &&
          (EraChara.get(target).cflag.get(356) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-16']({ TARGET: target_name });
          // CFLAG:356  = 6（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 6);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(356) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-17']();
          // CFLAG:356  = 5（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).param.get(5) >= PALAMLV[3] &&
          (EraChara.get(target).cflag.get(356) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-18']({ TARGET: target_name });
          // CFLAG:356  = 4（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(356) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-19']({ PLAYER: player_name });
          // CFLAG:356  = 3（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 3);
        } else if (
          EraChara.get(target).cflag.get(356) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-55-20']();
          // CFLAG:356  = 2（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).param.get(5) >= PALAMLV[3] &&
          (EraChara.get(target).cflag.get(356) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-21']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:356  = 6（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 6);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(356) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-22']();
          // CFLAG:356  = 5（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).param.get(5) >= PALAMLV[3] &&
          (EraChara.get(target).cflag.get(356) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-23']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:356  = 4（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 4);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(356) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-55-24']();
          // CFLAG:356  = 3（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 3);
        } else if (
          EraChara.get(target).cflag.get(356) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-55-25']();
          // CFLAG:356  = 2（变量语义：CFLAG 族，356）
          EraChara.get(target).cflag.set(356, 2);
        }
      }

      if (EraChara.get(target).tequip.get(11)) {
        await k11_com_kojo['com-55-26']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(13)) {
        await k11_com_kojo['com-55-27']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(19)) {
        await k11_com_kojo['com-55-28']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(14)) {
        await k11_com_kojo['com-55-29']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(15)) {
        await k11_com_kojo['com-55-30']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(16)) {
        await k11_com_kojo['com-55-31']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(17)) {
        await k11_com_kojo['com-55-32']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(43)) {
        await k11_com_kojo['com-55-33']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(44)) {
        await k11_com_kojo['com-55-34']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(46)) {
        await k11_com_kojo['com-55-35']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(49)) {
        await k11_com_kojo['com-55-36']({ TARGET: target_name });
      }

      if (EraChara.get(target).tequip.get(53)) {
        await k11_com_kojo['com-55-37']({ TARGET: target_name });
      }
      return 0;
    }
  }

  // IF SELECTCOM == 56（交谈 CFLAG:357）

  /** COM 56：交谈 */
  async com_56(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(357) === 0) {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k11_com_kojo['com-56-1']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (
          EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5
        ) {
          // 同一行输出：无后缀 PRINTFORM 不换行，
          // 是 SIF 的插入段，末行 PRINTFORML 才收行（#623）
          const masturbation_talk = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}介绍了自己的名字和迄今为止的性经验` +
              (masturbation_talk
                ? '、自慰的时候幻想的内容和对象也说出来了'
                : '') +
              `说得自己都兴奋起来了……`,
          );
          await k11_com_kojo['com-56-2']();
          await k11_com_kojo['com-56-3']();
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k11_com_kojo['com-56-4']({ TARGET: target_name });
          await k11_com_kojo['com-56-5']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k11_com_kojo['com-56-6']({ TARGET: target_name });
          await k11_com_kojo['com-56-7']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k11_com_kojo['com-56-8']({ TARGET: target_name });
        }
      } else {
        if (assi_mao) {
          // 同一行输出：PRINTFORM 不换行，六支的
          // PRINTFORML 各自收行。前缀提到语句外共用，
          // 前缀留在里面会多出一段不属于本支的插值记号（#623）
          const faced_first =
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(85) ||
              EraChara.get(target).abl.get(10) >= 5) &&
            era_tflag.get(60);
          const line_head = `面对${player_name}`;
          if (faced_first) {
            await era.print(
              line_head +
                `的语言调戏、${target_name}扭着腰，边自慰边发出一声声享受的娇喘。`,
            );
            await k11_com_kojo['com-56-9']();
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5) &&
            era_tflag.get(60)
          ) {
            await era.print(
              line_head +
                `边侵犯边用语言调戏、${target_name}弯着腰，不顾廉耻地边娇喘边大声说着`,
            );
            await k11_com_kojo['com-56-10']();
          } else if (
            (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
              EraChara.get(target).abl.get(10) >= 5 ||
              EraChara.get(target).talent.get(76) ||
              EraChara.get(target).talent.get(85)) &&
            EraChara.get(target).param.get(5) >= PALAMLV[4]
          ) {
            // 同一行输出：无后缀 PRINTFORM 链，
            // 是两个互斥插入段（IF/ELSEIF 收支），PRINTFORML 收行（#623）
            const excited =
              EraChara.get(target).tequip.get(11) ||
              EraChara.get(target).tequip.get(13) ||
              EraChara.get(target).tequip.get(14) ||
              EraChara.get(target).tequip.get(15) ||
              EraChara.get(target).tequip.get(16) ||
              EraChara.get(target).tequip.get(17);
            const painful =
              EraChara.get(target).tequip.get(44) ||
              EraChara.get(target).tequip.get(49);
            await era.print(
              line_head +
                `的语言调戏，${target_name}` +
                (excited ? '却乐在其中' : painful ? '无比痛苦' : '') +
                `地回应着。`,
            );
            await k11_com_kojo['com-56-11']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5
          ) {
            await era.print(
              line_head +
                `的语言调戏、${target_name}一点也不生气，看来姐妹关系已经很融洽了。`,
            );
            await k11_com_kojo['com-56-12']({ PLAYER: player_name });
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[2] ||
            EraChara.get(target).abl.get(10) >= 3
          ) {
            await era.print(
              line_head + `的语言调戏、${target_name}小声地回答着`,
            );
            await k11_com_kojo['com-56-13']();
          } else {
            await era.print(
              line_head + `的语言羞辱，${target_name}只是红着脸，低着头听着…`,
            );
            await k11_com_kojo['com-56-14']({ PLAYER: player_name });
          }
        } else {
          // 与上面同型：六支的 PRINTFORML 各自收行，
          // 前缀提到语句外共用（#623）
          const faced_first =
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(85) ||
              EraChara.get(target).abl.get(10) >= 5) &&
            era_tflag.get(60);
          const line_head = `${player_name}`;
          if (faced_first) {
            await era.print(
              line_head +
                `的语言挑逗、${target_name}扭着腰，边自慰边诉说着对你的爱慕。`,
            );
            await k11_com_kojo['com-56-15']();
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5) &&
            era_tflag.get(60)
          ) {
            await era.print(
              line_head +
                `的语言挑逗、${target_name}弯着腰，不顾廉耻地边娇喘边大声说着`,
            );
            await k11_com_kojo['com-56-16']();
          } else if (
            (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
              EraChara.get(target).abl.get(10) >= 5 ||
              EraChara.get(target).talent.get(76) ||
              EraChara.get(target).talent.get(85)) &&
            EraChara.get(target).param.get(5) >= PALAMLV[4]
          ) {
            // 同一行输出：无后缀 PRINTFORM 链，
            // 是两个互斥插入段（IF/ELSEIF 收支），PRINTFORML 收行（#623）
            const excited =
              EraChara.get(target).tequip.get(11) ||
              EraChara.get(target).tequip.get(13) ||
              EraChara.get(target).tequip.get(14) ||
              EraChara.get(target).tequip.get(15) ||
              EraChara.get(target).tequip.get(16) ||
              EraChara.get(target).tequip.get(17);
            const painful =
              EraChara.get(target).tequip.get(44) ||
              EraChara.get(target).tequip.get(49);
            await era.print(
              line_head +
                `的语言调戏，${target_name}` +
                (excited ? '乐在其中' : painful ? '无比痛苦' : '') +
                `地努力回答着`,
            );
            await k11_com_kojo['com-56-17']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5
          ) {
            await era.print(
              line_head + `的语言挑逗、${target_name}有些害羞地应答着`,
            );
            await k11_com_kojo['com-56-18']({ TARGET: target_name });
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[2] ||
            EraChara.get(target).abl.get(10) >= 3
          ) {
            await era.print(
              line_head + `的语言挑逗、${target_name}结结巴巴地回答着`,
            );
            await k11_com_kojo['com-56-19']();
          } else {
            await era.print(
              line_head + `的语言挑逗、${target_name}听清楚了吗…`,
            );
            await k11_com_kojo['com-56-20']();
          }
        }
      }
      // CFLAG:357  = 1（变量语义：CFLAG 族，357）
      EraChara.get(target).cflag.set(357, 1);
      return 0;
    } else {
      if (EraChara.get(target).tequip.get(53) === 1) {
        await k11_com_kojo['com-56-21']({
          PLAYER: player_name,
          TARGET: target_name,
        });
        if (
          EraChara.get(target).talent.get(89) ||
          EraChara.get(target).abl.get(17) >= 5
        ) {
          // 与初回同型（#623）
          const masturbation_talk = EraChara.get(target).abl.get(31) >= 3;
          await era.print(
            `${target_name}介绍了自己的名字和迄今为止的性经验` +
              (masturbation_talk
                ? '、自慰的时候幻想的内容和对象也说出来了'
                : '') +
              `说得自己都兴奋起来了……`,
          );
          await k11_com_kojo['com-56-22']();
          await k11_com_kojo['com-56-23']();
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).param.get(5) >= PALAMLV[4] &&
          (EraChara.get(target).talent.get(76) ||
            EraChara.get(target).abl.get(11) >= 5)
        ) {
          await k11_com_kojo['com-56-24']({ TARGET: target_name });
          await k11_com_kojo['com-56-25']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else if (
          EraChara.get(target).talent.get(85) ||
          EraChara.get(target).abl.get(10) >= 3 ||
          EraChara.get(target).abl.get(11) >= 4 ||
          EraChara.get(target).abl.get(17) >= 2
        ) {
          await k11_com_kojo['com-56-26']({ TARGET: target_name });
          await k11_com_kojo['com-56-27']({ TARGET: target_name });
          // TFLAG:32 | = 2（变量语义：TFLAG 族，32 |）
          era_tflag.set(32, era_tflag.get(32) | 2);
        } else {
          await k11_com_kojo['com-56-28']({ TARGET: target_name });
        }
      } else {
        if (assi_mao) {
          // 与初回同型：六支的 PRINTFORML 各自收行，
          // 前缀提到语句外共用（#623）
          const faced_first =
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(85) ||
              EraChara.get(target).abl.get(10) >= 5) &&
            era_tflag.get(60);
          const line_head = `面对${player_name}`;
          if (faced_first) {
            await era.print(
              line_head +
                `的语言调戏、${target_name}扭着腰，边自慰边发出一声声享受的娇喘。`,
            );
            await k11_com_kojo['com-56-29']();
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5) &&
            era_tflag.get(60)
          ) {
            await era.print(
              line_head +
                `的语言调戏、${target_name}弯着腰，不顾廉耻地边娇喘边大声说着`,
            );
            await k11_com_kojo['com-56-30']();
          } else if (
            (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
              EraChara.get(target).abl.get(10) >= 5 ||
              EraChara.get(target).talent.get(76) ||
              EraChara.get(target).talent.get(85)) &&
            EraChara.get(target).param.get(5) >= PALAMLV[4]
          ) {
            // 同一行输出（与上面互斥插入段同型，#623）
            const excited =
              EraChara.get(target).tequip.get(11) ||
              EraChara.get(target).tequip.get(13) ||
              EraChara.get(target).tequip.get(14) ||
              EraChara.get(target).tequip.get(15) ||
              EraChara.get(target).tequip.get(16) ||
              EraChara.get(target).tequip.get(17);
            const painful =
              EraChara.get(target).tequip.get(44) ||
              EraChara.get(target).tequip.get(49);
            await era.print(
              line_head +
                `的语言调戏，${target_name}` +
                (excited ? '害羞' : painful ? '无比痛苦' : '') +
                `地回应着`,
            );
            await k11_com_kojo['com-56-31']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5
          ) {
            await era.print(
              line_head +
                `的语言调戏、${target_name}一点也不生气，看来姐妹关系已经很融洽了。`,
            );
            await k11_com_kojo['com-56-32']({ PLAYER: player_name });
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[2] ||
            EraChara.get(target).abl.get(10) >= 3
          ) {
            await era.print(
              line_head + `的语言调戏、${target_name}小声地回答着`,
            );
            await k11_com_kojo['com-56-33']();
          } else {
            await era.print(
              line_head + `的语言羞辱，${target_name}只是红着脸，低着头听着…`,
            );
            await k11_com_kojo['com-56-34']({ PLAYER: player_name });
          }
        } else {
          // 与初回同型：六支的 PRINTFORML 各自收行，
          // 前缀提到语句外共用（#623）
          const faced_first =
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(85) ||
              EraChara.get(target).abl.get(10) >= 5) &&
            era_tflag.get(60);
          const line_head = `面对${player_name}`;
          if (faced_first) {
            await era.print(
              line_head +
                `的语言挑逗、${target_name}扭着腰，边自慰边诉说着对你的爱慕。`,
            );
            await k11_com_kojo['com-56-35']();
          } else if (
            EraChara.get(target).param.get(5) >= PALAMLV[4] &&
            (EraChara.get(target).talent.get(76) ||
              EraChara.get(target).abl.get(11) >= 5) &&
            era_tflag.get(60)
          ) {
            await era.print(
              line_head +
                `的语言挑逗、${target_name}弯着腰，不顾廉耻地边娇喘边大声说着`,
            );
            await k11_com_kojo['com-56-36']();
          } else if (
            (EraChara.get(target).param.get(4) >= PALAMLV[4] ||
              EraChara.get(target).abl.get(10) >= 5 ||
              EraChara.get(target).talent.get(76) ||
              EraChara.get(target).talent.get(85)) &&
            EraChara.get(target).param.get(5) >= PALAMLV[4]
          ) {
            // 同一行输出（与上面互斥插入段同型，#623）
            const excited =
              EraChara.get(target).tequip.get(11) ||
              EraChara.get(target).tequip.get(13) ||
              EraChara.get(target).tequip.get(14) ||
              EraChara.get(target).tequip.get(15) ||
              EraChara.get(target).tequip.get(16) ||
              EraChara.get(target).tequip.get(17);
            const painful =
              EraChara.get(target).tequip.get(44) ||
              EraChara.get(target).tequip.get(49);
            await era.print(
              line_head +
                `的语言调戏，${target_name}` +
                (excited ? '乐在其中' : painful ? '无比痛苦' : '') +
                `地努力回答着`,
            );
            await k11_com_kojo['com-56-37']();
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[4] ||
            EraChara.get(target).talent.get(85) ||
            EraChara.get(target).abl.get(10) >= 5
          ) {
            await era.print(
              line_head + `的语言挑逗、${target_name}有些害羞地应答着`,
            );
            await k11_com_kojo['com-56-38']({ TARGET: target_name });
          } else if (
            EraChara.get(target).param.get(4) >= PALAMLV[2] ||
            EraChara.get(target).abl.get(10) >= 3
          ) {
            await era.print(
              line_head + `的语言挑逗、${target_name}结结巴巴地回答着`,
            );
            await k11_com_kojo['com-56-39']();
          } else {
            await era.print(
              line_head + `的语言挑逗、${target_name}听清楚了吗…`,
            );
            await k11_com_kojo['com-56-40']();
          }
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 63（贝合 CFLAG:364）

  /** COM 63：磨镜 */
  async com_63(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(364) === 0) {
      if (assi_mao) {
        await k11_com_kojo['com-63-1']({
          PLAYER: player_name,
          TARGET: target_name,
        });

        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-63-2']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-63-3']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-63-4']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-63-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-63-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        } else {
          await k11_com_kojo['com-63-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
        }
      }
      // CFLAG:TARGET:364  = 1（变量语义：CFLAG 族，TARGET:364）
      EraChara.get(target).cflag.set(364, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(22) >= 5 &&
          (EraChara.get(target).cflag.get(364) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-8']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 9（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(364) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-9']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 8（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(364) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-10']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 7（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(22) >= 5 &&
          (EraChara.get(target).cflag.get(364) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-11']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 6（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(364) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-12']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 5（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(364) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-13']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 4（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 4);
        } else if (
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(364) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-14']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 3（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 3);
        } else if (
          EraChara.get(target).cflag.get(364) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-63-15']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 2（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(22) >= 5 &&
          (EraChara.get(target).cflag.get(364) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-16']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 9（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(364) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-17']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 8（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(364) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-18']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 7（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(22) >= 5 &&
          (EraChara.get(target).cflag.get(364) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-19']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 6（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(364) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-20']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 5（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(364) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-21']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 4（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 4);
        } else if (
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(364) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-63-22']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 3（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 3);
        } else if (
          EraChara.get(target).cflag.get(364) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-63-23']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:364  = 2（变量语义：CFLAG 族，TARGET:364）
          EraChara.get(target).cflag.set(364, 2);
        }
      }
      return 0;
    }
  }

  // IF SELECTCOM == 64（3P CFLAG:391）

  /** COM 64：３Ｐ */
  async com_64(rand) {
    const { target, target_name, master_name, assi_name, assi_mao } =
      bind_ctx(rand);
    if (era_flag.assi > 0 && era_flag.assi !== 17) {
      return 0;
    }

    const assi_weapon =
      era_flag.assi > 0 &&
      EraChara.get(era_flag.assi).talent.get(121) === 0 &&
      EraChara.get(era_flag.assi).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';
    const master_weapon =
      EraChara.get(MASTER).talent.get(121) === 0 &&
      EraChara.get(MASTER).talent.get(122) === 0
        ? '电动假阳具'
        : '阴茎';

    if (EraChara.get(target).cflag.get(391) === 0) {
      if (EraChara.get(target).talent.get(0) === 1) {
        if (assi_mao) {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            await k11_com_kojo['com-64-1']({
              MASTER: master_name,
              TARGET: target_name,
              ASSISTANT: assi_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-2']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-3']();
              await k11_com_kojo['com-64-4']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-5']({ TARGET: target_name });
              await k11_com_kojo['com-64-6']();
              await k11_com_kojo['com-64-7']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-8']({ TARGET: target_name });
              await k11_com_kojo['com-64-9']();
              await k11_com_kojo['com-64-10']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            await k11_com_kojo['com-64-11']({
              ASSISTANT: assi_name,
              TARGET: target_name,
              MASTER: master_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-12']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-13']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-14']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-15']({ TARGET: target_name });
              await k11_com_kojo['com-64-16']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-17']({ ASSISTANT: assi_name });
            } else {
              await k11_com_kojo['com-64-18']();
              await k11_com_kojo['com-64-19']({ TARGET: target_name });
              await k11_com_kojo['com-64-20']();
              await k11_com_kojo['com-64-21']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-22']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-23']();
              await k11_com_kojo['com-64-24']({
                MASTER: master_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-25']();
              await k11_com_kojo['com-64-26']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-27']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-28']();
              await k11_com_kojo['com-64-29']({
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-30']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-31']();
              await k11_com_kojo['com-64-32']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-33']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-34']();
              await k11_com_kojo['com-64-35']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-36']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-37']();
              await k11_com_kojo['com-64-38']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-39']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-40']();
              await k11_com_kojo['com-64-41']({
                MASTER: master_name,
                TARGET: target_name,
                ASSISTANT: assi_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-42']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-43']();
              await k11_com_kojo['com-64-44']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-45']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-46']();
              await k11_com_kojo['com-64-47']({
                ASSISTANT: assi_name,
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-48']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-49']();
              await k11_com_kojo['com-64-50']({
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-51']();
              await k11_com_kojo['com-64-52']({
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-53']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-54']();
              await k11_com_kojo['com-64-55']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-56']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-57']();
              await k11_com_kojo['com-64-58']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-59']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-60']();
              await k11_com_kojo['com-64-61']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-62']();
              await k11_com_kojo['com-64-63']({
                TARGET: target_name,
                MASTER: master_name,
              });
            }
          } else {
            await k11_com_kojo['com-64-64']();
          }
        } else {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            await k11_com_kojo['com-64-65']({
              MASTER: master_name,
              TARGET: target_name,
              ASSISTANT: assi_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-66']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-67']();
              await k11_com_kojo['com-64-68']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-69']({ TARGET: target_name });
              await k11_com_kojo['com-64-70']();
              await k11_com_kojo['com-64-71']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-72']({ TARGET: target_name });
              await k11_com_kojo['com-64-73']();
              await k11_com_kojo['com-64-74']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            await k11_com_kojo['com-64-75']({
              ASSISTANT: assi_name,
              TARGET: target_name,
              MASTER: master_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-76']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-77']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-78']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-79']({ TARGET: target_name });
              await k11_com_kojo['com-64-80']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-81']({ ASSISTANT: assi_name });
            } else {
              await k11_com_kojo['com-64-82']();
              await k11_com_kojo['com-64-83']({ TARGET: target_name });
              await k11_com_kojo['com-64-84']();
              await k11_com_kojo['com-64-85']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-86']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-87']();
              await k11_com_kojo['com-64-88']({
                MASTER: master_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-89']();
              await k11_com_kojo['com-64-90']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-91']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-92']();
              await k11_com_kojo['com-64-93']({
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-94']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-95']();
              await k11_com_kojo['com-64-96']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-97']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-98']();
              await k11_com_kojo['com-64-99']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-100']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-101']();
              await k11_com_kojo['com-64-102']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-103']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-104']();
              await k11_com_kojo['com-64-105']({
                MASTER: master_name,
                TARGET: target_name,
                ASSISTANT: assi_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-106']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-107']();
              await k11_com_kojo['com-64-108']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-109']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-110']();
              await k11_com_kojo['com-64-111']({
                ASSISTANT: assi_name,
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-112']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-113']();
              await k11_com_kojo['com-64-114']({
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-115']();
              await k11_com_kojo['com-64-116']({
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-117']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-118']();
              await k11_com_kojo['com-64-119']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-120']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-121']();
              await k11_com_kojo['com-64-122']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-123']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-124']();
              await k11_com_kojo['com-64-125']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-126']();
              await k11_com_kojo['com-64-127']({
                TARGET: target_name,
                MASTER: master_name,
              });
            }
          }
        }
      } else {
        if (assi_mao) {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-128']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-129']();
              await k11_com_kojo['com-64-130']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-131']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-132']();
              await k11_com_kojo['com-64-133']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-134']({ TARGET: target_name });
              await k11_com_kojo['com-64-135']();
              await k11_com_kojo['com-64-136']({
                ASSISTANT: assi_name,
                MASTER: master_name,
                TARGET: target_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-137']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-138']();
              await k11_com_kojo['com-64-139']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-140']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-141']();
              await k11_com_kojo['com-64-142']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-143']();
              await k11_com_kojo['com-64-144']({ TARGET: target_name });
              await k11_com_kojo['com-64-145']();
              await k11_com_kojo['com-64-146']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-147']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-148']();
              await k11_com_kojo['com-64-149']({
                MASTER: master_name,
                TARGET: target_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-150']();
              await k11_com_kojo['com-64-151']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-152']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-153']();
              await k11_com_kojo['com-64-154']({
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-155']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-156']();
              await k11_com_kojo['com-64-157']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                ASSI_WEAPON: assi_weapon,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-158']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-159']();
              await k11_com_kojo['com-64-160']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-161']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-162']();
              await k11_com_kojo['com-64-163']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-164']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-165']();
              await k11_com_kojo['com-64-166']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-167']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-168']();
              await k11_com_kojo['com-64-169']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-170']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-171']();
              await k11_com_kojo['com-64-172']({
                ASSISTANT: assi_name,
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-173']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-174']();
              await k11_com_kojo['com-64-175']({
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-176']();
              await k11_com_kojo['com-64-177']({
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-178']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-179']();
              await k11_com_kojo['com-64-180']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-181']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-182']();
              await k11_com_kojo['com-64-183']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-184']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-185']();
              await k11_com_kojo['com-64-186']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-187']();
              await k11_com_kojo['com-64-188']({
                TARGET: target_name,
                MASTER: master_name,
              });
            }
          } else {
            await k11_com_kojo['com-64-189']();
          }
        } else {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-190']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-191']();
              await k11_com_kojo['com-64-192']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-193']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-194']();
              await k11_com_kojo['com-64-195']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-196']({ TARGET: target_name });
              await k11_com_kojo['com-64-197']();
              await k11_com_kojo['com-64-198']({
                ASSISTANT: assi_name,
                MASTER: master_name,
                TARGET: target_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-199']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-200']();
              await k11_com_kojo['com-64-201']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-202']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-203']();
              await k11_com_kojo['com-64-204']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-205']();
              await k11_com_kojo['com-64-206']({ TARGET: target_name });
              await k11_com_kojo['com-64-207']();
              await k11_com_kojo['com-64-208']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-209']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-210']();
              await k11_com_kojo['com-64-211']({
                MASTER: master_name,
                TARGET: target_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-212']();
              await k11_com_kojo['com-64-213']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-214']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-215']();
              await k11_com_kojo['com-64-216']({
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-217']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-218']();
              await k11_com_kojo['com-64-219']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                ASSI_WEAPON: assi_weapon,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-220']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-221']();
              await k11_com_kojo['com-64-222']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-223']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-224']();
              await k11_com_kojo['com-64-225']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-226']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-227']();
              await k11_com_kojo['com-64-228']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-229']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-230']();
              await k11_com_kojo['com-64-231']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-232']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-233']();
              await k11_com_kojo['com-64-234']({
                ASSISTANT: assi_name,
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-235']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-236']();
              await k11_com_kojo['com-64-237']({
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-238']();
              await k11_com_kojo['com-64-239']({
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-240']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-241']();
              await k11_com_kojo['com-64-242']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-243']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-244']();
              await k11_com_kojo['com-64-245']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-246']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
                ASSI_WEAPON: assi_weapon,
              });
              await k11_com_kojo['com-64-247']();
              await k11_com_kojo['com-64-248']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-249']();
              await k11_com_kojo['com-64-250']({
                TARGET: target_name,
                MASTER: master_name,
              });
            }
          }
        }
      }
      // CFLAG:TARGET:391  = 1（变量语义：CFLAG 族，TARGET:391）
      EraChara.get(target).cflag.set(391, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            await k11_com_kojo['com-64-251']({
              MASTER: master_name,
              TARGET: target_name,
              ASSISTANT: assi_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-252']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-253']();
              await k11_com_kojo['com-64-254']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-255']({ TARGET: target_name });
              await k11_com_kojo['com-64-256']();
              await k11_com_kojo['com-64-257']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-258']({ TARGET: target_name });
              await k11_com_kojo['com-64-259']();
              await k11_com_kojo['com-64-260']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            await k11_com_kojo['com-64-261']({
              ASSISTANT: assi_name,
              TARGET: target_name,
              MASTER: master_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-262']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-263']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-264']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-265']({ TARGET: target_name });
              await k11_com_kojo['com-64-266']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-267']({ ASSISTANT: assi_name });
            } else {
              await k11_com_kojo['com-64-268']();
              await k11_com_kojo['com-64-269']({ TARGET: target_name });
              await k11_com_kojo['com-64-270']();
              await k11_com_kojo['com-64-271']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-272']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-273']();
              await k11_com_kojo['com-64-274']({
                MASTER: master_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-275']();
              await k11_com_kojo['com-64-276']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-277']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-278']();
              await k11_com_kojo['com-64-279']({
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-280']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-281']();
              await k11_com_kojo['com-64-282']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-283']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-284']();
              await k11_com_kojo['com-64-285']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-286']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-287']();
              await k11_com_kojo['com-64-288']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-289']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-290']();
              await k11_com_kojo['com-64-291']({
                MASTER: master_name,
                TARGET: target_name,
                ASSISTANT: assi_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-292']();
                await k11_com_kojo['com-64-293']();
                await k11_com_kojo['com-64-294']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-295']();
                await k11_com_kojo['com-64-296']();
                await k11_com_kojo['com-64-297']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-298']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-299']();
                await k11_com_kojo['com-64-300']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-301']({ TARGET: target_name });
                await k11_com_kojo['com-64-302']();
                await k11_com_kojo['com-64-303']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-304']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-305']();
                await k11_com_kojo['com-64-306']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-307']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-308']();
                await k11_com_kojo['com-64-309']({ TARGET: target_name });
              }
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-310']({ TARGET: target_name });
                await k11_com_kojo['com-64-311']();
                await k11_com_kojo['com-64-312']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                  MASTER_WEAPON: master_weapon,
                });
              } else {
                await k11_com_kojo['com-64-313']();
                await k11_com_kojo['com-64-314']();
                await k11_com_kojo['com-64-315']({
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-316']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-317']();
                await k11_com_kojo['com-64-318']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-319']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-320']();
                await k11_com_kojo['com-64-321']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-322']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-323']();
                await k11_com_kojo['com-64-324']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-325']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-326']();
                await k11_com_kojo['com-64-327']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            }
          }
        } else {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-328']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-329']();
                await k11_com_kojo['com-64-330']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-331']({ TARGET: target_name });
                await k11_com_kojo['com-64-332']();
                await k11_com_kojo['com-64-333']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-334']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-335']();
                await k11_com_kojo['com-64-336']({ ASSISTANT: assi_name });
              } else {
                await k11_com_kojo['com-64-337']({ TARGET: target_name });
                await k11_com_kojo['com-64-338']();
                await k11_com_kojo['com-64-339']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-340']();
                await k11_com_kojo['com-64-341']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-342']();
                await k11_com_kojo['com-64-343']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-344']({ TARGET: target_name });
                await k11_com_kojo['com-64-345']();
                await k11_com_kojo['com-64-346']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              }
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-347']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-348']();
                await k11_com_kojo['com-64-349']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-350']({ ASSISTANT: assi_name });
                await k11_com_kojo['com-64-351']();
                await k11_com_kojo['com-64-352']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-353']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-354']();
                await k11_com_kojo['com-64-355']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-356']({ TARGET: target_name });
                await k11_com_kojo['com-64-357']();
                await k11_com_kojo['com-64-358']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-359']();
                await k11_com_kojo['com-64-360']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-361']();
                await k11_com_kojo['com-64-362']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-363']({ TARGET: target_name });
                await k11_com_kojo['com-64-364']();
                await k11_com_kojo['com-64-365']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              }
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-366']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-367']();
                await k11_com_kojo['com-64-368']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
              } else {
                await k11_com_kojo['com-64-369']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-370']();
                await k11_com_kojo['com-64-371']({
                  MASTER: master_name,
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-372']();
                await k11_com_kojo['com-64-373']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-374']();
                await k11_com_kojo['com-64-375']();
                await k11_com_kojo['com-64-376']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-377']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-378']();
                await k11_com_kojo['com-64-379']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-380']({ TARGET: target_name });
              }
            } else {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-381']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-382']();
                await k11_com_kojo['com-64-383']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
              } else {
                await k11_com_kojo['com-64-384']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-385']();
                await k11_com_kojo['com-64-386']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              }
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-387']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-388']();
                await k11_com_kojo['com-64-389']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-390']({
                  MASTER: master_name,
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-391']();
                await k11_com_kojo['com-64-392']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-393']({
                  MASTER: master_name,
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-394']();
                await k11_com_kojo['com-64-395']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-396']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-397']();
                await k11_com_kojo['com-64-398']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-399']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-400']();
                await k11_com_kojo['com-64-401']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-402']();
                await k11_com_kojo['com-64-403']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-64-404']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-405']();
                await k11_com_kojo['com-64-406']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-407']();
                await k11_com_kojo['com-64-408']({ TARGET: target_name });
              }
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-409']();
                await k11_com_kojo['com-64-410']();
                await k11_com_kojo['com-64-411']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                });
              } else {
                await k11_com_kojo['com-64-412']();
                await k11_com_kojo['com-64-413']();
                await k11_com_kojo['com-64-414']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-415']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-416']();
                await k11_com_kojo['com-64-417']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-418']({ TARGET: target_name });
                await k11_com_kojo['com-64-419']();
                await k11_com_kojo['com-64-420']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-421']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-422']();
                await k11_com_kojo['com-64-423']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-424']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-425']();
                await k11_com_kojo['com-64-426']({ TARGET: target_name });
              }
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-427']({ TARGET: target_name });
                await k11_com_kojo['com-64-428']();
                await k11_com_kojo['com-64-429']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                  MASTER_WEAPON: master_weapon,
                });
              } else {
                await k11_com_kojo['com-64-430']();
                await k11_com_kojo['com-64-431']();
                await k11_com_kojo['com-64-432']({
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-433']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-434']();
                await k11_com_kojo['com-64-435']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-436']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-437']();
                await k11_com_kojo['com-64-438']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-439']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-440']();
                await k11_com_kojo['com-64-441']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-442']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-443']();
                await k11_com_kojo['com-64-444']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            }
          }
        }
        return 0;
      } else {
        if (EraChara.get(target).talent.get(0) === 1) {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            await k11_com_kojo['com-64-445']({
              MASTER: master_name,
              TARGET: target_name,
              ASSISTANT: assi_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-446']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-447']();
              await k11_com_kojo['com-64-448']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-449']({ TARGET: target_name });
              await k11_com_kojo['com-64-450']();
              await k11_com_kojo['com-64-451']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-452']({ TARGET: target_name });
              await k11_com_kojo['com-64-453']();
              await k11_com_kojo['com-64-454']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            await k11_com_kojo['com-64-455']({
              ASSISTANT: assi_name,
              TARGET: target_name,
              MASTER: master_name,
            });
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-456']({
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-457']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-458']({ ASSISTANT: assi_name });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-459']({ TARGET: target_name });
              await k11_com_kojo['com-64-460']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-64-461']({ ASSISTANT: assi_name });
            } else {
              await k11_com_kojo['com-64-462']();
              await k11_com_kojo['com-64-463']({ TARGET: target_name });
              await k11_com_kojo['com-64-464']();
              await k11_com_kojo['com-64-465']({ ASSISTANT: assi_name });
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-466']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-467']();
              await k11_com_kojo['com-64-468']({
                MASTER: master_name,
                TARGET: target_name,
              });
              await k11_com_kojo['com-64-469']();
              await k11_com_kojo['com-64-470']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-471']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-472']();
              await k11_com_kojo['com-64-473']({
                MASTER: master_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-64-474']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-475']();
              await k11_com_kojo['com-64-476']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                ASSI_WEAPON: assi_weapon,
                MASTER: master_name,
              });
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              await k11_com_kojo['com-64-477']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-64-478']();
              await k11_com_kojo['com-64-479']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else if (EraChara.get(target).talent.get(76)) {
              await k11_com_kojo['com-64-480']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-481']();
              await k11_com_kojo['com-64-482']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
            } else {
              await k11_com_kojo['com-64-483']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-64-484']();
              await k11_com_kojo['com-64-485']({
                MASTER: master_name,
                TARGET: target_name,
                ASSISTANT: assi_name,
              });
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-486']();
                await k11_com_kojo['com-64-487']();
                await k11_com_kojo['com-64-488']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-489']();
                await k11_com_kojo['com-64-490']();
                await k11_com_kojo['com-64-491']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-492']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-493']();
                await k11_com_kojo['com-64-494']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-495']({ TARGET: target_name });
                await k11_com_kojo['com-64-496']();
                await k11_com_kojo['com-64-497']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-498']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-499']();
                await k11_com_kojo['com-64-500']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-501']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-502']();
                await k11_com_kojo['com-64-503']({ TARGET: target_name });
              }
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-504']({ TARGET: target_name });
                await k11_com_kojo['com-64-505']();
                await k11_com_kojo['com-64-506']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                  MASTER_WEAPON: master_weapon,
                });
              } else {
                await k11_com_kojo['com-64-507']();
                await k11_com_kojo['com-64-508']();
                await k11_com_kojo['com-64-509']({
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-510']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-511']();
                await k11_com_kojo['com-64-512']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-513']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-514']();
                await k11_com_kojo['com-64-515']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-516']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-517']();
                await k11_com_kojo['com-64-518']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-519']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-520']();
                await k11_com_kojo['com-64-521']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            }
          }
        } else {
          if (era_tflag.get(40) === 1 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-522']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-523']();
                await k11_com_kojo['com-64-524']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-525']({ TARGET: target_name });
                await k11_com_kojo['com-64-526']();
                await k11_com_kojo['com-64-527']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-528']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-529']();
                await k11_com_kojo['com-64-530']({ ASSISTANT: assi_name });
              } else {
                await k11_com_kojo['com-64-531']({ TARGET: target_name });
                await k11_com_kojo['com-64-532']();
                await k11_com_kojo['com-64-533']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-534']();
                await k11_com_kojo['com-64-535']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-536']();
                await k11_com_kojo['com-64-537']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-538']({ TARGET: target_name });
                await k11_com_kojo['com-64-539']();
                await k11_com_kojo['com-64-540']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              }
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-541']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-542']();
                await k11_com_kojo['com-64-543']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-544']({ ASSISTANT: assi_name });
                await k11_com_kojo['com-64-545']();
                await k11_com_kojo['com-64-546']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-547']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-548']();
                await k11_com_kojo['com-64-549']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-550']({ TARGET: target_name });
                await k11_com_kojo['com-64-551']();
                await k11_com_kojo['com-64-552']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              }
            } else {
              if (
                EraChara.get(target).abl.get(2) >= 3 &&
                EraChara.get(target).abl.get(3) >= 3
              ) {
                await k11_com_kojo['com-64-553']();
                await k11_com_kojo['com-64-554']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-555']();
                await k11_com_kojo['com-64-556']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-557']({ TARGET: target_name });
                await k11_com_kojo['com-64-558']();
                await k11_com_kojo['com-64-559']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              }
            }
          } else if (era_tflag.get(40) === 1 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-560']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-561']();
                await k11_com_kojo['com-64-562']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
              } else {
                await k11_com_kojo['com-64-563']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-564']();
                await k11_com_kojo['com-64-565']({
                  MASTER: master_name,
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-566']();
                await k11_com_kojo['com-64-567']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-568']();
                await k11_com_kojo['com-64-569']();
                await k11_com_kojo['com-64-570']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-571']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-572']();
                await k11_com_kojo['com-64-573']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-574']({ TARGET: target_name });
              }
            } else {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-575']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-576']();
                await k11_com_kojo['com-64-577']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
              } else {
                await k11_com_kojo['com-64-578']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-579']();
                await k11_com_kojo['com-64-580']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              }
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 1) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-581']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-582']();
                await k11_com_kojo['com-64-583']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-584']({
                  MASTER: master_name,
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-585']();
                await k11_com_kojo['com-64-586']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-587']({
                  MASTER: master_name,
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-588']();
                await k11_com_kojo['com-64-589']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-590']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-591']();
                await k11_com_kojo['com-64-592']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(2) >= 3) {
                await k11_com_kojo['com-64-593']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-594']();
                await k11_com_kojo['com-64-595']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-596']();
                await k11_com_kojo['com-64-597']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-64-598']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-599']();
                await k11_com_kojo['com-64-600']({
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-64-601']();
                await k11_com_kojo['com-64-602']({ TARGET: target_name });
              }
            }
          } else if (era_tflag.get(40) === 2 && era_tflag.get(41) === 3) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-603']();
                await k11_com_kojo['com-64-604']();
                await k11_com_kojo['com-64-605']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-606']();
                await k11_com_kojo['com-64-607']();
                await k11_com_kojo['com-64-608']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-609']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-610']();
                await k11_com_kojo['com-64-611']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-612']({ TARGET: target_name });
                await k11_com_kojo['com-64-613']();
                await k11_com_kojo['com-64-614']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-615']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-616']();
                await k11_com_kojo['com-64-617']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-64-618']({
                  TARGET: target_name,
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-64-619']();
                await k11_com_kojo['com-64-620']({ TARGET: target_name });
              }
            }
          } else if (era_tflag.get(40) === 3 && era_tflag.get(41) === 2) {
            if (EraChara.get(target).talent.get(85)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-621']({ TARGET: target_name });
                await k11_com_kojo['com-64-622']();
                await k11_com_kojo['com-64-623']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  ASSI_WEAPON: assi_weapon,
                  MASTER: master_name,
                  MASTER_WEAPON: master_weapon,
                });
              } else {
                await k11_com_kojo['com-64-624']();
                await k11_com_kojo['com-64-625']();
                await k11_com_kojo['com-64-626']({
                  ASSISTANT: assi_name,
                  ASSI_WEAPON: assi_weapon,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else if (EraChara.get(target).talent.get(76)) {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-627']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-628']();
                await k11_com_kojo['com-64-629']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-630']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-631']();
                await k11_com_kojo['com-64-632']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            } else {
              if (EraChara.get(target).abl.get(3) >= 3) {
                await k11_com_kojo['com-64-633']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-634']();
                await k11_com_kojo['com-64-635']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              } else {
                await k11_com_kojo['com-64-636']({
                  TARGET: target_name,
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-64-637']();
                await k11_com_kojo['com-64-638']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
              }
            }
          }
        }
      }
      return 0;
    }
  }

  /** COM 65：逆侵犯助手 */
  async com_65(rand) {
    const { target, player, target_name, player_name, master_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(366) === 0) {
      if (assi_mao) {
        if (EraChara.get(player).cflag.get(15) === 305) {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-65-1']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-65-2']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-65-3']({
              PLAYER: player_name,
              MASTER: master_name,
              TARGET: target_name,
            });
          }
        } else {
          if (EraChara.get(target).talent.get(76) === 1) {
            await k11_com_kojo['com-65-4']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else if (EraChara.get(target).talent.get(85) === 1) {
            await k11_com_kojo['com-65-5']({
              PLAYER: player_name,
              TARGET: target_name,
            });
          } else {
            await k11_com_kojo['com-65-6']({
              TARGET: target_name,
              PLAYER: player_name,
            });
          }
        }
      }
      // CFLAG:TARGET:366  = 1（变量语义：CFLAG 族，TARGET:366）
      EraChara.get(target).cflag.set(366, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(22) >= 5 &&
          (EraChara.get(target).cflag.get(366) <= 8 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-65-7']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:366  = 9（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 9);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(366) <= 7 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-65-8']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:366  = 8（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 8);
        } else if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(366) <= 6 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-65-9']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:366  = 7（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 7);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(22) >= 5 &&
          (EraChara.get(target).cflag.get(366) <= 5 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-65-10']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:366  = 6（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 6);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(366) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-65-11']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:366  = 5（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(366) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-65-12']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:366  = 4（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 4);
        } else if (
          EraChara.get(target).abl.get(22) >= 3 &&
          (EraChara.get(target).cflag.get(366) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-65-13']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:TARGET:366  = 3（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 3);
        } else if (
          EraChara.get(target).cflag.get(366) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-65-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:TARGET:366  = 2（变量语义：CFLAG 族，TARGET:366）
          EraChara.get(target).cflag.set(366, 2);
        }
      }
      return 0;
    }
  }

  /** COM 66：双枪口交 */
  async com_66(rand) {
    const { rand_n, target, target_name, master_name, assi_name, assi_mao } =
      bind_ctx(rand);
    if (EraChara.get(target).cflag.get(367) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-66-1']({
            ASSISTANT: assi_name,
            MASTER: master_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-66-2']({
            TARGET: target_name,
            MASTER: master_name,
            ASSISTANT: assi_name,
          });
        } else {
          await k11_com_kojo['com-66-3']({
            MASTER: master_name,
            ASSISTANT: assi_name,
            TARGET: target_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:TARGET:367  = 1（变量语义：CFLAG 族，TARGET:367）
      EraChara.get(target).cflag.set(367, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(367) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          switch (rand_n(3)) {
            case 2: {
              await k11_com_kojo['com-66-4']({
                ASSISTANT: assi_name,
                TARGET: target_name,
                MASTER: master_name,
              });
              await k11_com_kojo['com-66-5']();
              await k11_com_kojo['com-66-6']({
                TARGET: target_name,
                ASSISTANT: assi_name,
                MASTER: master_name,
              });
              break;
            }
            case 1: {
              await k11_com_kojo['com-66-7']({ TARGET: target_name });
              await k11_com_kojo['com-66-8']();
              await k11_com_kojo['com-66-9']({ TARGET: target_name });
              break;
            }
            case 0: {
              await k11_com_kojo['com-66-10']({ ASSISTANT: assi_name });
              await k11_com_kojo['com-66-11']();
              await k11_com_kojo['com-66-12']({ TARGET: target_name });
              await k11_com_kojo['com-66-13']();
              await k11_com_kojo['com-66-14']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
          }
          // CFLAG:367  = 5（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(367) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          switch (rand_n(3)) {
            case 2: {
              await k11_com_kojo['com-66-15']({ TARGET: target_name });
              await k11_com_kojo['com-66-16']();
              await k11_com_kojo['com-66-17']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              break;
            }
            case 1: {
              await k11_com_kojo['com-66-18']({
                TARGET: target_name,
                MASTER: master_name,
                ASSISTANT: assi_name,
              });
              await k11_com_kojo['com-66-19']();
              await k11_com_kojo['com-66-20']({
                TARGET: target_name,
                ASSISTANT: assi_name,
              });
              break;
            }
            case 0: {
              await k11_com_kojo['com-66-21']();
              await k11_com_kojo['com-66-22']();
              await k11_com_kojo['com-66-23']({ TARGET: target_name });
              await k11_com_kojo['com-66-24']();
              await k11_com_kojo['com-66-25']({ TARGET: target_name });
              break;
            }
          }
          // CFLAG:367  = 4（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(367) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          switch (rand_n(3)) {
            case 2: {
              await k11_com_kojo['com-66-26']();
              await k11_com_kojo['com-66-27']();
              await k11_com_kojo['com-66-28']();
              break;
            }
            case 1: {
              await k11_com_kojo['com-66-29']();
              await k11_com_kojo['com-66-30']();
              await k11_com_kojo['com-66-31']();
              break;
            }
            case 0: {
              await k11_com_kojo['com-66-32']();
              await k11_com_kojo['com-66-33']();
              await k11_com_kojo['com-66-34']({ TARGET: target_name });
              break;
            }
          }
          // CFLAG:367  = 3（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 3);
        } else if (
          EraChara.get(target).cflag.get(367) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          switch (rand_n(3)) {
            case 2: {
              await k11_com_kojo['com-66-35']();
              await k11_com_kojo['com-66-36']();
              await k11_com_kojo['com-66-37']();
              break;
            }
            case 1: {
              await k11_com_kojo['com-66-38']();
              await k11_com_kojo['com-66-39']();
              await k11_com_kojo['com-66-40']();
              break;
            }
            case 0: {
              await k11_com_kojo['com-66-41']();
              await k11_com_kojo['com-66-42']();
              await k11_com_kojo['com-66-43']();
              break;
            }
          }
          // CFLAG:367  = 2（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(367) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:367  = 5（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(367) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:367  = 4（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(367) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:367  = 3（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 3);
        } else if (
          EraChara.get(target).cflag.get(367) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
          // CFLAG:367  = 2（变量语义：CFLAG 族，367）
          EraChara.get(target).cflag.set(367, 2);
        }
      }
      return 0;
    }
  }

  /** COM 68：双人口交 */
  async com_68(rand) {
    const {
      rand_n,
      target,
      target_name,
      player_name,
      master_name,
      assi_name,
      assi_mao,
    } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(369) === 0) {
      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-68-1']({
            MASTER: master_name,
            ASSISTANT: assi_name,
            TARGET: target_name,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-68-2']({ MASTER: master_name });
        } else {
          await k11_com_kojo['com-68-3']({
            MASTER: master_name,
            ASSISTANT: assi_name,
            TARGET: target_name,
          });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await era.printAndWait('');
        } else if (EraChara.get(target).abl.get(16) >= 3) {
          await era.printAndWait('');
        } else {
          await era.printAndWait('');
        }
      }
      // CFLAG:TARGET:369  = 1（变量语义：CFLAG 族，TARGET:369）
      EraChara.get(target).cflag.set(369, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(369) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(era_flag.assi).talent.get(85)) {
            switch (rand_n(3)) {
              case 2: {
                await k11_com_kojo['com-68-4']();
                await k11_com_kojo['com-68-5']();
                await k11_com_kojo['com-68-6']({
                  MASTER: master_name,
                  ASSISTANT: assi_name,
                });
                await k11_com_kojo['com-68-7']();
                await k11_com_kojo['com-68-8']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                break;
              }
              case 1: {
                await k11_com_kojo['com-68-9']();
                await k11_com_kojo['com-68-10']({ TARGET: target_name });
                await k11_com_kojo['com-68-11']();
                await k11_com_kojo['com-68-12']({ TARGET: target_name });
                break;
              }
              case 0: {
                await k11_com_kojo['com-68-13']();
                await k11_com_kojo['com-68-14']();
                await k11_com_kojo['com-68-15']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  PLAYER: player_name,
                });
                await k11_com_kojo['com-68-16']();
                await k11_com_kojo['com-68-17']({ TARGET: target_name });
                break;
              }
            }
          } else if (EraChara.get(era_flag.assi).talent.get(76)) {
            switch (rand_n(3)) {
              case 2: {
                await k11_com_kojo['com-68-18']({ ASSISTANT: assi_name });
                await k11_com_kojo['com-68-19']({ MASTER: master_name });
                await k11_com_kojo['com-68-20']();
                await k11_com_kojo['com-68-21']({ MASTER: master_name });
                break;
              }
              case 1: {
                await k11_com_kojo['com-68-22']();
                await k11_com_kojo['com-68-23']({
                  ASSISTANT: assi_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-68-24']();
                await k11_com_kojo['com-68-25']();
                break;
              }
              case 0: {
                await k11_com_kojo['com-68-26']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-68-27']();
                await k11_com_kojo['com-68-28']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-68-29']();
                await k11_com_kojo['com-68-30']();
                break;
              }
            }
          }
          // CFLAG:369  = 5（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(369) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          if (EraChara.get(era_flag.assi).talent.get(85)) {
            switch (rand_n(3)) {
              case 2: {
                await k11_com_kojo['com-68-31']();
                await k11_com_kojo['com-68-32']();
                await k11_com_kojo['com-68-33']({ MASTER: master_name });
                await k11_com_kojo['com-68-34']();
                await k11_com_kojo['com-68-35']();
                break;
              }
              case 1: {
                await k11_com_kojo['com-68-36']();
                await k11_com_kojo['com-68-37']();
                await k11_com_kojo['com-68-38']();
                await k11_com_kojo['com-68-39']();
                await k11_com_kojo['com-68-40']({ MASTER: master_name });
                break;
              }
              case 0: {
                await k11_com_kojo['com-68-41']();
                await k11_com_kojo['com-68-42']({ MASTER: master_name });
                await k11_com_kojo['com-68-43']();
                await k11_com_kojo['com-68-44']();
                break;
              }
            }
          } else if (EraChara.get(era_flag.assi).talent.get(76)) {
            switch (rand_n(3)) {
              case 2: {
                await k11_com_kojo['com-68-45']();
                await k11_com_kojo['com-68-46']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
                await k11_com_kojo['com-68-47']();
                await k11_com_kojo['com-68-48']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                });
                break;
              }
              case 1: {
                await k11_com_kojo['com-68-49']();
                await k11_com_kojo['com-68-50']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
                break;
              }
              case 0: {
                await k11_com_kojo['com-68-51']({
                  TARGET: target_name,
                  MASTER: master_name,
                });
                await k11_com_kojo['com-68-52']();
                await k11_com_kojo['com-68-53']({
                  ASSISTANT: assi_name,
                  MASTER: master_name,
                  TARGET: target_name,
                });
                break;
              }
            }
          }
          // CFLAG:369  = 4（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(369) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          switch (rand_n(3)) {
            case 2: {
              await k11_com_kojo['com-68-54']();
              await k11_com_kojo['com-68-55']({
                TARGET: target_name,
                MASTER: master_name,
              });
              break;
            }
            case 1: {
              await k11_com_kojo['com-68-56']();
              await k11_com_kojo['com-68-57']();
              await k11_com_kojo['com-68-58']();
              break;
            }
            case 0: {
              await k11_com_kojo['com-68-59']();
              await k11_com_kojo['com-68-60']();
              await k11_com_kojo['com-68-61']({ MASTER: master_name });
              break;
            }
          }
          // CFLAG:369  = 3（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 3);
        } else if (
          EraChara.get(target).cflag.get(369) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          switch (rand_n(3)) {
            case 2: {
              await k11_com_kojo['com-68-62']();
              await k11_com_kojo['com-68-63']({
                ASSISTANT: assi_name,
                TARGET: target_name,
              });
              break;
            }
            case 1: {
              await k11_com_kojo['com-68-64']();
              await k11_com_kojo['com-68-65']();
              await k11_com_kojo['com-68-66']();
              break;
            }
            case 0: {
              await k11_com_kojo['com-68-67']();
              await k11_com_kojo['com-68-68']();
              await k11_com_kojo['com-68-69']();
              break;
            }
          }
          // CFLAG:369  = 2（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(369) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:369  = 5（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(369) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:369  = 4（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(369) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await era.printAndWait('');
          // CFLAG:369  = 3（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 3);
        } else if (
          EraChara.get(target).cflag.get(369) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await era.printAndWait('');
          // CFLAG:369  = 2（变量语义：CFLAG 族，369）
          EraChara.get(target).cflag.set(369, 2);
        }
      }
      return 0;
    }
  }

  /** COM 123：乳夹口交 */
  async com_123(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(360) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-123-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-123-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k11_com_kojo['com-123-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-123-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:360  = 1（变量语义：CFLAG 族，TARGET:360）
      EraChara.get(target).cflag.set(360, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(360) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-123-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:360  = 5（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(360) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-123-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 4（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(360) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-123-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 3（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 3);
        } else if (
          EraChara.get(target).cflag.get(360) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-123-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 2（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(360) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-123-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 5（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(360) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-123-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 4（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(360) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-123-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 3（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 3);
        } else if (
          EraChara.get(target).cflag.get(360) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-123-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:360  = 2（变量语义：CFLAG 族，360）
          EraChara.get(target).cflag.set(360, 2);
        }
      }
      return 0;
    }
  }

  /** COM 125：口交时自慰 */
  async com_125(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(361) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-125-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-125-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k11_com_kojo['com-125-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-125-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:361  = 1（变量语义：CFLAG 族，TARGET:361）
      EraChara.get(target).cflag.set(361, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(361) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-125-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:361  = 5（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(361) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-125-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:361  = 4（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(361) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-125-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await k11_com_kojo['com-125-8']();
          await k11_com_kojo['com-125-9']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          await k11_com_kojo['com-125-10']({ PLAYER: player_name });
          await k11_com_kojo['com-125-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:361  = 3（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 3);
        } else if (
          EraChara.get(target).cflag.get(361) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-125-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:361  = 2（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(361) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-125-13']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:361  = 5（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(361) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-125-14']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:361  = 4（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(361) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-125-15']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          await k11_com_kojo['com-125-16']();
          await k11_com_kojo['com-125-17']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:361  = 3（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 3);
        } else if (
          EraChara.get(target).cflag.get(361) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-125-18']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:361  = 2（变量语义：CFLAG 族，361）
          EraChara.get(target).cflag.set(361, 2);
        }
      }
      return 0;
    }
  }

  /** COM 126：手搓口交 */
  async com_126(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(362) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-126-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-126-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k11_com_kojo['com-126-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-126-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:362  = 1（变量语义：CFLAG 族，TARGET:362）
      EraChara.get(target).cflag.set(362, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(362) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-126-5']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:362  = 5（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(362) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-126-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:362  = 4（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(362) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-126-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:362  = 3（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 3);
        } else if (
          EraChara.get(target).cflag.get(362) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-126-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:362  = 2（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(362) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-126-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:362  = 5（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(362) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-126-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:362  = 4（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(362) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-126-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:362  = 3（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 3);
        } else if (
          EraChara.get(target).cflag.get(362) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-126-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:362  = 2（变量语义：CFLAG 族，362）
          EraChara.get(target).cflag.set(362, 2);
        }
      }
      return 0;
    }
  }

  /** COM 127：真空口交 */
  async com_127(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(363) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-127-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-127-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k11_com_kojo['com-127-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-127-4']({ TARGET: target_name });
      }
      // CFLAG:TARGET:363  = 1（变量语义：CFLAG 族，TARGET:363）
      EraChara.get(target).cflag.set(363, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(363) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-127-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:363  = 5（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(363) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-127-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:363  = 4（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(363) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-127-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:363  = 3（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 3);
        } else if (
          EraChara.get(target).cflag.get(363) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-127-8']({ TARGET: target_name });
          // CFLAG:363  = 2（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(363) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-127-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:363  = 5（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(363) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-127-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:363  = 4（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(363) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-127-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:363  = 3（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 3);
        } else if (
          EraChara.get(target).cflag.get(363) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-127-12']({ TARGET: target_name });
          // CFLAG:363  = 2（变量语义：CFLAG 族，363）
          EraChara.get(target).cflag.set(363, 2);
        }
      }
      return 0;
    }
  }

  // LOCALS:3，莉莉敏感部位
  // K11 把 CFLAG:370 复用于六九式口上计数；该角色的魔族化另存 CFLAG:400。

  /** COM 69：六九式 */
  async com_69(rand) {
    const { target, player, target_name, player_name, assi_mao } =
      bind_ctx(rand);
    let locals_0 = '';
    let locals_1 = '';
    let locals_2 = '';
    let locals_3 = '';
    if (EraChara.get(target).cflag.get(370) === 0) {
      if (
        EraChara.get(player).talent.get(121) === 1 ||
        EraChara.get(player).talent.get(122) === 1
      ) {
        locals_0 = '阴茎';
        locals_1 = '阴茎';
      } else {
        locals_0 = '蜜穴';
        locals_1 = '阴蒂';
      }

      if (
        EraChara.get(target).talent.get(121) === 1 ||
        EraChara.get(target).talent.get(122) === 1
      ) {
        locals_2 = '阴茎';
        locals_3 = '阴茎';
      } else {
        locals_2 = '蜜穴';
        locals_3 = '阴蒂';
      }

      if (assi_mao) {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-69-1']({
            PLAYER: player_name,
            LOCAL_1: locals_1,
            LOCAL_3: locals_3,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-69-2']({ PLAYER: player_name });
        } else if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-69-3']();
        } else {
          await k11_com_kojo['com-69-4']({ LOCAL_1: locals_1 });
        }
      } else {
        if (EraChara.get(target).talent.get(76) === 1) {
          await k11_com_kojo['com-69-5']({
            TARGET: target_name,
            LOCAL_2: locals_2,
            PLAYER: player_name,
            LOCAL_0: locals_0,
          });
        } else if (EraChara.get(target).talent.get(85) === 1) {
          await k11_com_kojo['com-69-6']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        } else if (EraChara.get(target).abl.get(16) >= 3) {
          await k11_com_kojo['com-69-7']({
            TARGET: target_name,
            PLAYER: player_name,
            LOCAL_0: locals_0,
          });
        } else {
          await k11_com_kojo['com-69-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
        }
      }
      // CFLAG:TARGET:370  = 1（变量语义：CFLAG 族，TARGET:370）
      EraChara.get(target).cflag.set(370, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(370) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-69-9']({
            PLAYER: player_name,
            LOCAL_1: locals_1,
            TARGET: target_name,
            LOCAL_2: locals_2,
            LOCAL_0: locals_0,
          });
          // CFLAG:370  = 5（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(370) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-69-10']({
            PLAYER: player_name,
            TARGET: target_name,
            LOCAL_2: locals_2,
            LOCAL_0: locals_0,
          });
          // CFLAG:370  = 4（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(370) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-69-11']({
            TARGET: target_name,
            LOCAL_2: locals_2,
            PLAYER: player_name,
            LOCAL_0: locals_0,
          });
          // CFLAG:370  = 3（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 3);
        } else if (
          EraChara.get(target).cflag.get(370) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-69-12']({
            LOCAL_1: locals_1,
            TARGET: target_name,
            LOCAL_2: locals_2,
            PLAYER: player_name,
            LOCAL_0: locals_0,
          });
          // CFLAG:370  = 2（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(370) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-69-13']({
            TARGET: target_name,
            LOCAL_2: locals_2,
            PLAYER: player_name,
            LOCAL_0: locals_0,
          });
          // CFLAG:370  = 5（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(370) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-69-14']({
            TARGET: target_name,
            PLAYER: player_name,
            LOCAL_2: locals_2,
            LOCAL_0: locals_0,
          });
          // CFLAG:370  = 4（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(370) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-69-15']({
            TARGET: target_name,
            PLAYER: player_name,
            LOCAL_0: locals_0,
            LOCAL_2: locals_2,
          });
          // CFLAG:370  = 3（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 3);
        } else if (
          EraChara.get(target).cflag.get(370) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-69-16']({
            TARGET: target_name,
            PLAYER: player_name,
            LOCAL_2: locals_2,
            LOCAL_0: locals_0,
          });
          // CFLAG:370  = 2（变量语义：CFLAG 族，370）
          EraChara.get(target).cflag.set(370, 2);
        }
      }
      return 0;
    }
  }

  /** COM 124：深喉 */
  async com_124(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(365) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-124-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-124-2']({
          PLAYER: player_name,
          TARGET: target_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k11_com_kojo['com-124-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-124-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:365  = 1（变量语义：CFLAG 族，TARGET:365）
      EraChara.get(target).cflag.set(365, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(365) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-124-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:365  = 5（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(365) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-124-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:365  = 4（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(365) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-124-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:365  = 3（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 3);
        } else if (
          EraChara.get(target).cflag.get(365) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-124-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:365  = 2（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(365) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-124-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:365  = 5（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(365) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-124-10']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:365  = 4（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(365) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-124-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:365  = 3（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 3);
        } else if (
          EraChara.get(target).cflag.get(365) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-124-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:365  = 2（变量语义：CFLAG 族，365）
          EraChara.get(target).cflag.set(365, 2);
        }
      }
      return 0;
    }
  }

  /** COM 80：强制口交 */
  async com_80(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    if (EraChara.get(target).cflag.get(381) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        await k11_com_kojo['com-80-1']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).talent.get(85) === 1) {
        await k11_com_kojo['com-80-2']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else if (EraChara.get(target).abl.get(16) >= 3) {
        await k11_com_kojo['com-80-3']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      } else {
        await k11_com_kojo['com-80-4']({
          TARGET: target_name,
          PLAYER: player_name,
        });
      }
      // CFLAG:TARGET:381  = 1（变量语义：CFLAG 族，TARGET:381）
      EraChara.get(target).cflag.set(381, 1);
      return 0;
    } else {
      if (assi_mao) {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(381) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-80-5']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:381  = 5（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          (EraChara.get(target).cflag.get(381) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-80-6']({
            PLAYER: player_name,
            TARGET: target_name,
          });
          // CFLAG:381  = 4（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(381) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-80-7']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:381  = 3（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 3);
        } else if (
          EraChara.get(target).cflag.get(381) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-80-8']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:381  = 2（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 2);
        }
      } else {
        if (
          EraChara.get(target).talent.get(76) === 1 &&
          (EraChara.get(target).cflag.get(381) <= 4 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-80-9']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:381  = 5（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 5);
        } else if (
          EraChara.get(target).talent.get(85) === 1 &&
          EraChara.get(target).abl.get(16) >= 5 &&
          (EraChara.get(target).cflag.get(381) <= 3 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-80-10']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:381  = 4（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 4);
        } else if (
          EraChara.get(target).abl.get(16) >= 3 &&
          (EraChara.get(target).cflag.get(381) <= 2 ||
            era_flag.kojo_switch === 2)
        ) {
          await k11_com_kojo['com-80-11']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:381  = 3（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 3);
        } else if (
          EraChara.get(target).cflag.get(381) <= 1 ||
          era_flag.kojo_switch === 2
        ) {
          await k11_com_kojo['com-80-12']({
            TARGET: target_name,
            PLAYER: player_name,
          });
          // CFLAG:381  = 2（变量语义：CFLAG 族，381）
          EraChara.get(target).cflag.set(381, 2);
        }
      }
      return 0;
    }
  }

  /** COM 87：穿环 */
  async com_87(rand) {
    const { target, target_name, player_name, assi_mao } = bind_ctx(rand);
    const p = piercing_state.p; // COM111 穿环着脱写入的跨模块位掩码 P

    if (EraChara.get(target).cflag.get(348) === 0) {
      if (EraChara.get(target).talent.get(76) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k11_com_kojo['com-87-1']({ TARGET: target_name });

          if (p === 1) {
            if (assi_mao) {
              await k11_com_kojo['com-87-2']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-3']({ TARGET: target_name });
            }
          } else if (p === 2) {
            if (assi_mao) {
              await k11_com_kojo['com-87-4']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-5']({ TARGET: target_name });
            }
          } else if (p === 4) {
            if (assi_mao) {
              await k11_com_kojo['com-87-6']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-7']({ TARGET: target_name });
            }
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              if (assi_mao) {
                await k11_com_kojo['com-87-8']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-9']({ TARGET: target_name });
              }
            } else {
              if (assi_mao) {
                await k11_com_kojo['com-87-10']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-11']({ TARGET: target_name });
              }
            }
          } else if (p === 16) {
            if (assi_mao) {
              await k11_com_kojo['com-87-12']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-13']({ TARGET: target_name });
            }
          } else if (p === 32) {
            if (assi_mao) {
              await k11_com_kojo['com-87-14']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-15']({ TARGET: target_name });
            }
          } else if (p === 64) {
            if (assi_mao) {
              await k11_com_kojo['com-87-16']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-17']({ TARGET: target_name });
            }
          }
        } else {
          await k11_com_kojo['com-87-18']({ TARGET: target_name });
        }
      } else if (EraChara.get(target).talent.get(85) === 1) {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k11_com_kojo['com-87-19']({ TARGET: target_name });

          if (p === 1) {
            if (assi_mao) {
              await k11_com_kojo['com-87-20']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-21']({ TARGET: target_name });
            }
          } else if (p === 2) {
            if (assi_mao) {
              await k11_com_kojo['com-87-22']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-23']({ TARGET: target_name });
            }
          } else if (p === 4) {
            if (assi_mao) {
              await k11_com_kojo['com-87-24']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-25']({ TARGET: target_name });
            }
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              if (assi_mao) {
                await k11_com_kojo['com-87-26']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-27']({ TARGET: target_name });
              }
            } else {
              if (assi_mao) {
                await k11_com_kojo['com-87-28']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-29']({ TARGET: target_name });
              }
            }
          } else if (p === 16) {
            if (assi_mao) {
              await k11_com_kojo['com-87-30']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-31']({ TARGET: target_name });
            }
          } else if (p === 32) {
            if (assi_mao) {
              await k11_com_kojo['com-87-32']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-33']({ TARGET: target_name });
            }
          } else if (p === 64) {
            if (assi_mao) {
              await k11_com_kojo['com-87-34']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-35']({ TARGET: target_name });
            }
          }
        } else {
          await k11_com_kojo['com-87-36']({ TARGET: target_name });
        }
      } else {
        if (EraChara.get(target).cflag.get(7) & p) {
          await k11_com_kojo['com-87-37']({ TARGET: target_name });

          if (p === 1) {
            if (assi_mao) {
              await k11_com_kojo['com-87-38']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-39']({ TARGET: target_name });
            }
          } else if (p === 2) {
            if (assi_mao) {
              await k11_com_kojo['com-87-40']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-41']({ TARGET: target_name });
            }
          } else if (p === 4) {
            if (assi_mao) {
              await k11_com_kojo['com-87-42']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-43']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            }
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              if (assi_mao) {
                await k11_com_kojo['com-87-44']({
                  PLAYER: player_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-87-45']({
                  PLAYER: player_name,
                  TARGET: target_name,
                });
              }
            } else {
              if (assi_mao) {
                await k11_com_kojo['com-87-46']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-47']({ TARGET: target_name });
              }
            }
          } else if (p === 16) {
            if (assi_mao) {
              await k11_com_kojo['com-87-48']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k11_com_kojo['com-87-49']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else if (p === 32) {
            if (assi_mao) {
              await k11_com_kojo['com-87-50']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-51']({ TARGET: target_name });
            }
          } else if (p === 64) {
            if (assi_mao) {
              await k11_com_kojo['com-87-52']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-53']({ TARGET: target_name });
            }
          }
        } else {
          await k11_com_kojo['com-87-54']({ TARGET: target_name });
        }
      }
      // CFLAG:TARGET:348  = 1（变量语义：CFLAG 族，TARGET:348）
      EraChara.get(target).cflag.set(348, 1);
      return 0;
    } else {
      if (
        EraChara.get(target).talent.get(76) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 3 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            if (assi_mao) {
              await k11_com_kojo['com-87-55']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-56']({ TARGET: target_name });
            }
          } else if (p === 2) {
            if (assi_mao) {
              await k11_com_kojo['com-87-57']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-58']({ TARGET: target_name });
            }
          } else if (p === 4) {
            if (assi_mao) {
              await k11_com_kojo['com-87-59']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-60']({ TARGET: target_name });
            }
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              if (assi_mao) {
                await k11_com_kojo['com-87-61']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-62']({ TARGET: target_name });
              }
            } else {
              if (assi_mao) {
                await k11_com_kojo['com-87-63']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-64']({ TARGET: target_name });
              }
            }
          } else if (p === 16) {
            if (assi_mao) {
              await k11_com_kojo['com-87-65']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-66']({ TARGET: target_name });
            }
          } else if (p === 32) {
            if (assi_mao) {
              await k11_com_kojo['com-87-67']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-68']({ TARGET: target_name });
            }
          } else if (p === 64) {
            if (assi_mao) {
              await k11_com_kojo['com-87-69']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-70']({ TARGET: target_name });
            }
          }
        } else {
          await k11_com_kojo['com-87-71']({ TARGET: target_name });
        }
        // CFLAG:348  = 4（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 4);
      } else if (
        EraChara.get(target).talent.get(85) === 1 &&
        (EraChara.get(target).cflag.get(348) <= 2 || era_flag.kojo_switch === 2)
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            if (assi_mao) {
              await k11_com_kojo['com-87-72']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-73']({ TARGET: target_name });
            }
          } else if (p === 2) {
            if (assi_mao) {
              await k11_com_kojo['com-87-74']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-75']({ TARGET: target_name });
            }
          } else if (p === 4) {
            if (assi_mao) {
              await k11_com_kojo['com-87-76']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-77']({ TARGET: target_name });
            }
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              if (assi_mao) {
                await k11_com_kojo['com-87-78']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-79']({ TARGET: target_name });
              }
            } else {
              if (assi_mao) {
                await k11_com_kojo['com-87-80']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-81']({ TARGET: target_name });
              }
            }
          } else if (p === 16) {
            if (assi_mao) {
              await k11_com_kojo['com-87-82']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-83']({ TARGET: target_name });
            }
          } else if (p === 32) {
            if (assi_mao) {
              await k11_com_kojo['com-87-84']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-85']({ TARGET: target_name });
            }
          } else if (p === 64) {
            if (assi_mao) {
              await k11_com_kojo['com-87-86']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-87']({ TARGET: target_name });
            }
          }
        } else {
          await k11_com_kojo['com-87-88']({ TARGET: target_name });
        }
        // CFLAG:348  = 3（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 3);
      } else if (
        EraChara.get(target).cflag.get(348) <= 1 ||
        era_flag.kojo_switch === 2
      ) {
        if (EraChara.get(target).cflag.get(7) & p) {
          if (p === 1) {
            if (assi_mao) {
              await k11_com_kojo['com-87-89']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-90']({ TARGET: target_name });
            }
          } else if (p === 2) {
            if (assi_mao) {
              await k11_com_kojo['com-87-91']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-92']({ TARGET: target_name });
            }
          } else if (p === 4) {
            if (assi_mao) {
              await k11_com_kojo['com-87-93']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            } else {
              await k11_com_kojo['com-87-94']({
                PLAYER: player_name,
                TARGET: target_name,
              });
            }
          } else if (p === 8) {
            if (
              EraChara.get(target).talent.get(121) ||
              EraChara.get(target).talent.get(122)
            ) {
              if (assi_mao) {
                await k11_com_kojo['com-87-95']({
                  PLAYER: player_name,
                  TARGET: target_name,
                });
              } else {
                await k11_com_kojo['com-87-96']({
                  PLAYER: player_name,
                  TARGET: target_name,
                });
              }
            } else {
              if (assi_mao) {
                await k11_com_kojo['com-87-97']({ TARGET: target_name });
              } else {
                await k11_com_kojo['com-87-98']({ TARGET: target_name });
              }
            }
          } else if (p === 16) {
            if (assi_mao) {
              await k11_com_kojo['com-87-99']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            } else {
              await k11_com_kojo['com-87-100']({
                TARGET: target_name,
                PLAYER: player_name,
              });
            }
          } else if (p === 32) {
            if (assi_mao) {
              await k11_com_kojo['com-87-101']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-102']({ TARGET: target_name });
            }
          } else if (p === 64) {
            if (assi_mao) {
              await k11_com_kojo['com-87-103']({ TARGET: target_name });
            } else {
              await k11_com_kojo['com-87-104']({ TARGET: target_name });
            }
          }
        } else {
          await k11_com_kojo['com-87-105']({ TARGET: target_name });
        }
        // CFLAG:348  = 2（变量语义：CFLAG 族，348）
        EraChara.get(target).cflag.set(348, 2);
      }
    }
    return 0;
  }
}

/**
 * 兼容导出（#863）：口上测试直调本函数驱动头部检查与指令分支。
 * 与工厂入口同一条路径：基类模板方法 → header_checks → select_com。
 * 适配器不是口上本体——指令口上的接线由工厂的 run_select_com 完成。
 * @param {(n: number) => number} [rand] RAND:N 的随机源
 * @returns {Promise<number>} 0（调用方不读）
 */
const kojo_message_com_11 = async (rand) =>
  new KojoK11(11).kojo_message_com(rand);

// 模块装载即登记口上类（#859 起这是本模块唯一的启动副作用：分发按键查工厂，
// 事件接线在 kojo-system.js 一处完成）。
register_kojo(11, KojoK11);

module.exports = {
  KojoK11,
  aegi_k11,
  colosseum_kojo_11,
  dungeon_attack_k11,
  dungeon_ryouzyoku_after_k11,
  dungeon_ryouzyoku_k11,
  dungeon_victory_k11,
  enterenemy_koujo_k11,
  gohoubi_after_koujo_k11,
  gohoubi_request_koujo_k11,
  k11_kojo2,
  kojo_message_com_11,
  kojo_message_markcng_11,
  kojo_message_palamcng_11,
  ntr_koujo_k11,
  osioki_koujo_k11,
  self_kojo_k11,
};
