/**
 * @file 处刑选择与迷你处刑（issue #348）。
 *
 * 同族异版：处刑入口另有一份批量实现（ere/event/event-execution-batch.js，
 * 主菜单 [103] 与自动处刑走那边）。两份各自保真移植了原作的一个源版本，
 * 处分分支存在有意保留的行为差异——录像书架写入、释放分支的金钱与好感度、
 * 肉便器段的人称与 C 敏感文案；逐条清单与两侧断言在
 * test/event-execution-variant-diff.test.js 里，不要按「合并重复实现」处理。
 *
 * 移植说明（有意偏离，注明依据）：
 *   - 处置菜单（[0]-[7]/[100]/[101]）升格为 `era.printButton`
 *     （PR #53 通则，正文不写 [编号]）；#710 起候选人列表（`[NN] 名字 …`
 *     拼行，行号即输入值）与候选人轮的 `[100] 返回` 也一并升格为按钮
 *     （整轮一起改的 reason 见下方 print_candidates 的注释）。
 */

'use strict';

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tstr = require('#/era-utils/era-tstr');

/** 处刑介面两键：停止 [100]、水晶球记录 [101] */
const EXECUTION_STOP_KEY = 100;
const EXECUTION_VIDEO_KEY = 101;
const { exucution_koujo } = require('#/kojo/kojo-system');
const {
  video_maturo,
  video_maturo2,
} = require('#/system/stronghold/sell-video');
const era_exflag = require('#/era-utils/era-exflag');
const era_flag = require('#/era-utils/era-flag');
const { search_family } = require('#/system/chara/chara-family');
const { chara_callname } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const { banishment } = require('#/event/event-banishment');
const {
  apply_prestige,
  dispose_character,
  release_equipment,
} = require('#/event/event-execution-common');
const { grotesque } = require('#/event/event-grotesque');
const { museum } = require('#/event/event-museum');
const { public_execution } = require('#/event/event-public-execution');

// 数字槽沿用源定义：CFLAG:0/1/9/700 = 出售资格/当前状态/等级/收藏；
// TALENT:9/76/85/121/122 = 崩坏/淫乱/爱慕/扶她/男人，200–212 = 前职业，
// 230–233 = 淫核/淫乳/淫壶/淫肛，241/242/250 = 魔术/法术/咒术，
// 312/317/318 = 魅力点/喜好/阴茎状态；ABL:2/3/16/17/21/22/32/33 =
// 私处感觉/肛门感觉/侍奉精神/露出癖/抖M/百合/精液中毒/百合中毒。
function execution_candidates() {
  return era.getAddedCharacters().filter((cid) => {
    const state = EraChara.get(cid).cflag.get(1);
    return (
      cid !== 0 &&
      (state === 0 || state === 7) &&
      (!EraChara.get(cid).ex_talent.get(1) ||
        (EraChara.get(cid).ex_talent.get(2) &&
          (era_exflag.mod_switch_bits & 2) !== 0))
    );
  });
}

function job_name(cid) {
  const jobs = [
    '战士',
    '魔法师',
    '神官',
    '盗贼',
    '肉便器',
    '骑士',
    EraChara.get(cid).talent.get(122) ? '巫者' : '巫女',
    '忍者',
    '弓手',
    '苗床',
    '魔界将军',
    '魔导神官',
    '魔物使',
  ];
  const index = jobs.findIndex((_, offset) =>
    EraChara.get(cid).talent.get(200 + offset),
  );
  return index < 0 ? ' ' : jobs[index];
}

function print_candidates(candidates) {
  era.drawLine();
  era.print('请选择处刑对象');
  if (era_flag.exhibit_count < 20 && era_flag.day_count < 60) {
    era.print(
      `<${60 - era_flag.day_count}天以内再展出${20 - era_flag.exhibit_count}名勇者到博物馆将解锁实绩！>`,
    );
  } else {
    // IF/ELSE 两分支：ELSE 支原本只换行结束「请选择处刑对象」那一行
    // （不换行），**不是空行**——ere 的 print 自成一行，这里什么都不补
    // （#597）。IF 支的实绩提示原本与该行同属一行，ere 侧拆成两个 print，
    // 是既有写法差异（不在这张工单范围）。
  }
  era.drawLine();
  // #710：候选人行改成按钮（行号即快捷键），与 [100] 返回整轮一起改——
  // 只给返回打按钮会把候选人编号锁死。整轮的受理集就是按钮集，消费点用
  // 引擎白名单（见 execution）。
  // 按钮正文里的列补位会被引擎折叠（连续空白合成一个空格），原文本行的
  // 对齐规格随文本行一起去，正文只留「名字 职业 LV 等级」与两个标记。
  candidates.forEach((cid, index) => {
    let line = `${chara_callname(cid)} ${job_name(cid)} LV ${EraChara.get(cid).cflag.get(9)}`;
    if (EraChara.get(cid).cflag.get(700)) line += ' [☆]';
    if (EraChara.get(cid).cflag.get(0) > 0) line += ' [可卖掉]';
    era.printButton(line, index);
  });
}

function print_methods(cid) {
  // 处置菜单原是 `PRINTL [0]`…`[7]`、`PRINT [100] 停止`、`PRINTL [101] 水晶球记录`
  // 的纯文本选项 + INPUT，按 PR #53 通则升格为按钮（正文不写 [编号] 前缀，
  // 引擎按 showAcc 自动拼）。
  // 收藏列表里的 0-4（CFLAG:700）源是灰字，仍是可选项——检查按取值
  // 拒绝，故按钮只给灰色、**不设 disabled**（disabled 的编号不进输入集，
  // 会把检查文案那条路变成不可达）。
  [
    '流放出地下城',
    '公开处刑',
    '博物馆展品',
    '施行猎奇向处刑',
    '做成肉便器',
    '士兵化',
    '固定示众',
    '消除记忆后释放',
  ].forEach((label, index) => {
    if (index <= 4 && EraChara.get(cid).cflag.get(700)) {
      era.printButton(label, index, { color: '#646464' });
    } else {
      era.printButton(label, index);
    }
  });
  era.println(); // 空行：处置菜单与 [100]/[101] 按钮隔开
  era.printButton('停止', EXECUTION_STOP_KEY);
  era.printButton('水晶球记录', EXECUTION_VIDEO_KEY, {
    color: era_exflag.mod_switch_bits & 4 ? '#ffffff' : '#646464',
  });
}

/**
 * 处刑口上：处分方式编号作为实参传入，口上按它分档。
 * @param {number} cid 目标
 * @param {number} result 处分方式编号
 */
async function call_execution_kojo(cid, result) {
  await exucution_koujo(cid, result); // TRYCALLFORM EXUCUTION_KOUJO_K{N}
}

async function keep_as_soldier(cid) {
  // TALENT:254 = 魔之刻印（士兵化完成标记）。
  EraChara.get(cid).talent.set(254, 1);
  era.print(`在${chara_callname(cid)}的身体上刻上了服从的刻印，`);
  await era.printAndWait('只残留一点点的意识和记忆，');
  await era.printAndWait('命令其现在就去把勇者杀光。');
  EraChara.get(cid).cflag.set(
    13,
    Math.trunc(EraChara.get(cid).cflag.get(13) / 2),
  );
  EraChara.get(cid).cflag.set(
    14,
    Math.trunc(EraChara.get(cid).cflag.get(14) / 2),
  );
  await era.printAndWait('*法术的副作用导致其战斗力下降了*');
  const title = `魔王傀儡${chara_callname(cid)}`;
  EraChara.get(cid).cstr.set(30, title);
  era_tstr.set(30, title);
  video_maturo2(cid);
}

async function keep_on_display(cid) {
  EraChara.get(cid).cflag.set(1, 8);
  era.print(`把${chara_callname(cid)}的屁股抬高，扣在固定的枷锁上，`);
  await era.printAndWait('任由怪物们发泄性欲，');
  if (EraChara.get(cid).talent.get(9) === 1) {
    await era.printAndWait('被玩坏了的奴隶，什么都意识不到，在痴笑着。');
  } else if (EraChara.get(cid).talent.get(76) === 1) {
    await era.printAndWait('淫乱的奴隶，不如说，正在享受现在的样子。');
  } else {
    await era.printAndWait('悲哀的奴隶，对今后将发生的制裁害怕极了。');
  }
  const title = `魔族公厕${chara_callname(cid)}`;
  EraChara.get(cid).cstr.set(30, title);
  era_tstr.set(30, title);
  video_maturo2(cid);
}

function release_without_memory(cid) {
  era.print(
    `${chara_callname(cid)}被清除了关于地下城的所有记忆，被丢到地下城外了。`,
  );
  era.print(`${chara_callname(cid)}再次开始了冒险……`);
  EraChara.get(cid).cflag.set(501, 1);
  EraChara.get(cid).cflag.set(502, 0);
  EraChara.get(cid).cflag.set(1, 2);
  EraChara.get(cid).cflag.set(508, 3);
  if (EraChara.get(cid).cflag.get(151) < -50)
    EraChara.get(cid).cflag.set(151, -50);
  EraChara.get(cid).cflag.set(2, 20);
}

async function make_toilet(cid) {
  era_flag.meat_toilet_count += 1;
  apply_prestige(cid);
  const family_id = search_family(cid);
  const name = chara_callname(cid);
  const prelude = EraChara.get(cid).talent.get(85)
    ? `${name}不知道自己为什么要被做成肉便器，不停地高叫着你的名字，请求饶恕。`
    : '';
  // 肉便器段的四条输出语句里，前三条不等待（合成本轮输出），只有收尾一条
  // 等待。#561 第 3 条；event-execution-batch.js 的肉便器段同款
  era.print(
    `${prelude}但${chara_callname(0)}依然给${name}烙上了封锁所有力量的封印，`,
  );
  era.print('被吸收了全部力量的她，身体变成淫靡的肉块了。');
  era.print('作为地下城里怪物的慰问品被使用着，');
  await era.printAndWait('今后别说重新当勇者，就连看一眼阳光也不可能了吧。');

  if (EraChara.get(cid).talent.get('原种族') === 1) {
    await era.printAndWait(`精灵族的${name}在丑陋的兽人中广受好评。`);
  }
  if (
    EraChara.get(cid).abl.get(32) > 0 ||
    EraChara.get(cid).talent.get('擅用舌头')
  ) {
    await era.printAndWait(
      `${name}作为精液便器，每天都心怀欢喜地把精液喝光了。`,
    );
  }
  if (EraChara.get(cid).abl.get(33) > 0 || EraChara.get(cid).abl.get(22) > 2) {
    await era.printAndWait(
      `作为女子便器的${name}获得了很高的评价。阴部、肛门有污垢也毫不在意，老老实实地把她们舔高潮了。`,
    );
  }
  if (EraChara.get(cid).abl.get(21) > 0) {
    await era.printAndWait(
      `沐浴在骂声中的${name}腿间开始湿润，脸上浮现起恍惚的笑容。`,
    );
  }
  if (EraChara.get(cid).abl.get(17) > 0) {
    await era.printAndWait(
      `${name}在地下城的大街上展露痴态。不管是不是怪物，对所有路过的客人，均热情献媚。`,
    );
  }
  if (EraChara.get(cid).abl.get(16) > 0) {
    await era.printAndWait(
      `完全崩坏了的${name}连自我都失去了，只有在侍奉肉棒时能感觉到喜悦。`,
    );
  }
  if (EraChara.get(cid).abl.get(2) > 3) {
    await era.printAndWait(
      `被数之不尽的阴茎抽插，${name}的私处完全扩张，失去弹性了。最近的对象，全是巨魔和马这样有巨根的。`,
    );
  }
  if (EraChara.get(cid).abl.get(3) > 3) {
    await era.printAndWait(
      `已经算不上是性器官，${name}的肛门，被极限扩张，关都关不上了。可是哪怕这样，只要有肉棒在直肠射精，她还是兴奋得快疯了似得。`,
    );
  }
  if (EraChara.get(cid).talent.get(85)) {
    await era.printAndWait(`${name}把所有的阴茎都幻想成深爱的你的阴茎的模样。`);
  }
  if (EraChara.get(cid).talent.get(104) || EraChara.get(cid).talent.get(232)) {
    await era.printAndWait(
      `${name}对被什么东西插入并不在意，用卑微的话语哀求着打种。`,
    );
  }
  if (EraChara.get(cid).talent.get(106) || EraChara.get(cid).talent.get(233)) {
    await era.printAndWait(
      `${name}的肛门特别有感觉，恶魔们特意把她的肛门改造成能怀孕的样子。`,
    );
  }
  if (EraChara.get(cid).talent.get(102) || EraChara.get(cid).talent.get(230)) {
    await era.printAndWait(
      `${name}的阴蒂又大又肿，一鞭子下去，她就爱液四射，口水横流地绝顶了。`,
    );
  }
  if (EraChara.get(cid).talent.get(108) || EraChara.get(cid).talent.get(231)) {
    await era.printAndWait(
      `${name}的乳头被恶魔们改造过，现在可以插入乳头里性交了。`,
    );
  }
  if (EraChara.get(cid).talent.get(241) || EraChara.get(cid).talent.get(250)) {
    await era.printAndWait(
      `有魔力的${name}，头部完全被头罩包裹，强制地被削弱了魔力。`,
    );
  }
  if (EraChara.get(cid).talent.get(242)) {
    await era.printAndWait(
      `有神圣之力的${name}，被恶魔们强制肛交了无数次，完全堕落为恶魔的力量了。`,
    );
  }
  if (EraChara.get(cid).talent.get(121) && era_flag.meat_toilet_count >= 2) {
    const penis = EraChara.get(cid).talent.get(318);
    if (penis === 1) {
      era.print(`扶她巨根的${name}被改造成更大的阴茎，`);
      await era.printAndWait('奉命去侵犯其它的肉便器了。');
    } else if (penis === 2) {
      era.print(`扶她短小包茎的${name}为了发泄性欲压在其它肉便器身上。`);
      await era.printAndWait('但即使激烈地摆动腰身，也无法令对方满足。');
    } else if (penis === 3) {
      era.print(`扶她包茎的${name}哪怕洗澡，也不剥开包皮清洗里面的污垢。`);
      await era.printAndWait('而是让其它肉便器用口服侍清洁。');
    } else {
      era.print(`扶她的${name}积极地侵犯着其它肉便器，`);
      await era.printAndWait('巨大的阴囊生产了大量的精液，射到周围都是。');
    }
  }
  const charm = EraChara.get(cid).talent.get(312);
  const charm_lines = {
    12: '作为魅力点的美乳，现在变成一堆丑陋膨胀的肉块了。',
    14: '作为魅力点的臀部曲线，现在变成一团下流膨胀的肉块了。',
    21: '作为魅力点的性器，现在正变成奇怪的肉块。',
    22: '作为魅力点的光泽的头发，现在完全褪色了。',
    23: '作为魅力点的大屁股，现在变成了充满下流气息的成熟桃子。',
  };
  if (charm_lines[charm]) await era.printAndWait(charm_lines[charm]);
  if (
    EraChara.get(cid).talent.get(317) === 4 ||
    EraChara.get(cid).talent.get(317) === 11
  ) {
    await era.printAndWait(
      `${name}双眼空虚，在重复着谁的名字。也许正在妄想和爱人拥抱吧。`,
    );
  }
  // 这一行等待确认；#561 第 3 条（event-execution-batch.js 的同名一行同款）
  await era.printAndWait(`现在的肉便器数量：${era_flag.meat_toilet_count}`);
  const title = `肉便器${name}`;
  if (family_id >= 0) EraChara.get(family_id).cstr.set(5, title);
  era_tstr.set(30, title);
  video_maturo(cid);
  return dispose_character(cid, {
    experience_message: (experience) =>
      `《封印吸收了力量，使你获得了${experience}的经验值！》`,
  });
}

async function execution(rand_n = default_rand) {
  for (;;) {
    const candidates = execution_candidates();
    const unstarred_count = candidates.filter(
      (cid) => !EraChara.get(cid).cflag.get(700),
    ).length;
    print_candidates(candidates);
    if (candidates.length === 0) return 0;
    era.drawLine();
    // #710：候选人轮与 [100] 返回整轮按钮化（候选人行见 print_candidates）。
    // 按钮集就是受理集（候选人下标 + 100），白名单先一步拦下其余值。
    era.printButton('返回', EXECUTION_STOP_KEY);
    const selected = await era.input();
    if (selected === EXECUTION_STOP_KEY) return 0;
    const cid = candidates[selected];

    for (;;) {
      print_methods(cid);
      let result;
      do {
        // 处置菜单的编号（0-7、100、101）全在按钮上，白名单即本轮的按钮集，
        // 不再关掉校验（#572）。
        result = await era.input();
      } while (
        result < 0 ||
        (result >= 8 &&
          result !== EXECUTION_STOP_KEY &&
          result !== EXECUTION_VIDEO_KEY)
      );
      if (result === EXECUTION_VIDEO_KEY) {
        era_exflag.mod_switch_bits ^= 4;
        continue;
      }
      if (result === EXECUTION_STOP_KEY) {
        era_flag.target = era_flag.last_train_target;
        return 0;
      }
      if (result <= 4 && EraChara.get(cid).cflag.get(700)) {
        await era.printAndWait(
          `${chara_callname(cid)}在收藏列表之中，不能被处刑。`,
        );
        continue;
      }
      if (result === 5 && cid >= 17 && cid <= 40) {
        await era.printAndWait(
          `${chara_callname(cid)}拥有【不受洗脑】，无法进行士兵化洗脑。`,
        );
        continue;
      }

      era_flag.target = cid;
      await call_execution_kojo(cid, result);
      if (result === 0) {
        era.print(
          `${chara_callname(0)}把${chara_callname(cid)}从地下城里永久驱逐了。`,
        );
        return banishment(cid, rand_n);
      }
      if (result === 1) {
        era.print(`${chara_callname(0)}把${chara_callname(cid)}公开处刑了。`);
        return public_execution(cid, rand_n);
      }
      if (result === 2) {
        await era.printAndWait(`${chara_callname(cid)}被带到了工作室……`);
        return museum(cid, rand_n);
      }
      if (result === 3) {
        era.print(
          `${chara_callname(0)}决定让${chara_callname(cid)}品尝真正的痛苦…`,
        );
        await era.printAndWait('　　　　　　　　　　< ※ 注 意 ！ ※ >');
        await era.printAndWait('（之后将发生非常黄暴的事！！）');
        return grotesque(cid);
      }
      if (result === 4) {
        await make_toilet(cid);
        // 源只在仍有未收藏候选时重画列表；稳定 ID 下重新求候选等价。
        if (unstarred_count > 1) break;
        return 0;
      }
      if (result === 5) await keep_as_soldier(cid);
      else if (result === 6) await keep_on_display(cid);
      else release_without_memory(cid);
      era_flag.target = era_flag.last_train_target;
      era_flag.assi = era_flag.last_assistant;
      return 0;
    }
  }
}

async function execution_mini(cid = era_flag.target, note = '') {
  era_flag.target = cid;
  release_equipment(cid);
  era.drawLine();
  if (note === '') {
    era.print(`给${chara_callname(cid)}刻下了封印所有力量的烙印。`);
    await era.printAndWait('继续处刑');
    apply_prestige(cid);
  }
  await dispose_character(cid, {
    equipment: false,
    experience_message: (experience) =>
      `《封印把勇者的力量吸收了，你获得了${experience}的经验值！》`,
    medal: true,
    reset_names: false,
  });
  // 紧邻两次删除同一角色；ere 的角色键稳定，第二次同 ID 删除是
  // 幂等操作。保留第二次 API 调用，不把缺陷扩散成“删除下一个角色”。
  era.removeCharacter(cid);
  era.drawLine();
  return 0;
}

module.exports = { execution, execution_mini };
