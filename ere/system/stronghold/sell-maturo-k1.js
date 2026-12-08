/**
 * @file 成熟奴隶出售后的异族市场末路（issue #337/#797）。
 *
 * 售价由调用方传入；独立调用时用 estimate_chara 重算。
 * K1 的随机源可注入，保证分支测试确定。CSTR 的家族角色下标 5 保存末路，
 * TSTR 下标 30 是 VIDEO_MATURO 消费的录像标题暂存。
 *
 * 变量语义：MARK 下标 3 = 反抗刻印；CFLAG 下标 9 = 等级；ABL 下标
 * 2/3/15 = 私处/肛门感觉/话术；TALENT 下标 61/62/75-77/85 = 不怕污臭/
 * 反感污臭/性爱狂/淫乱/尻穴狂/爱慕；110/114/119/121/124 = 巨乳/爆乳/
 * 超乳/扶她/动物耳朵；136 = 牝犬；200-207 = 八类职业；314/315 = 种族/
 * 成为勇者前的生活。CFLAG 下标 605 = 压缩家族关系；CSTR 下标 5 =
 * 家人的末路记录。
 */

const era = require('#/era-electron');
const EraChara = require('#/era-utils/era-chara');
const era_tstr = require('#/era-utils/era-tstr');
const { estimate_chara } = require('#/system/stronghold/sale');
const { video_maturo } = require('#/system/stronghold/sell-video');
const era_flag = require('#/era-utils/era-flag');
const { search_family } = require('#/system/chara/chara-family');
const { chara_name } = require('#/utils/callname-utils');
const { default_rand } = require('#/utils/numeric');
const k1_kojo = require('#/kojo/sell-maturo/k1.kojo');

async function sell_maturo_k1(cid = era_flag.target, { price, rand } = {}) {
  price ??= estimate_chara(cid).price;
  const rand_n = rand ?? default_rand;
  const target_name = chara_name(cid);
  const master_name = chara_name(0);
  const family_id = search_family(cid);
  let buyer = '';
  let route = 0;
  let ending = '';

  if (EraChara.get(cid).mark.resistance_mark == 3) {
    if (EraChara.get(cid).talent.race == 9) {
      if (price >= 100000) {
        if (rand_n(2) == 0) {
          buyer = '食脑魔的诸侯';
          route = 1;
        } else {
          buyer = '食脑魔的大神官';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_1']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 1) {
          if (EraChara.get(cid).cflag.level >= 50) {
            await k1_kojo['sell_maturo_k1_2']({ TARGET: String(target_name) });
            ending = '脑改造指挥官';
          } else {
            await k1_kojo['sell_maturo_k1_3']({ TARGET: String(target_name) });
            ending = '白痴';
          }
        } else if (route == 0) {
          if (
            EraChara.get(cid).talent.priest == 1 ||
            EraChara.get(cid).talent.shrine_maiden == 1
          ) {
            await k1_kojo['sell_maturo_k1_4']({ TARGET: String(target_name) });
            ending = '堕落神的神圣娼妇';
          } else {
            await k1_kojo['sell_maturo_k1_5']({ TARGET: String(target_name) });
            ending = '堕落神的神圣娼妇';
          }
        }
      } else {
        if (rand_n(2) == 0) {
          buyer = '恶魔的诸侯';
          route = 1;
        } else {
          buyer = '恶魔的大富豪';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_6']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });
        if (route == 1) {
          if (rand_n(2) == 0) {
            await k1_kojo['sell_maturo_k1_7']({ TARGET: String(target_name) });
            ending = '恶魔的玩具';
          } else {
            await k1_kojo['sell_maturo_k1_8']({ TARGET: String(target_name) });
            ending = '脱粪肥料装置';
          }
        } else if (route == 0) {
          // TALENT 110/114/119/121 = 巨乳/爆乳/超乳/扶她：任一成立走奶罐末路。
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.futanari == 1
          ) {
            await k1_kojo['sell_maturo_k1_9']({ TARGET: String(target_name) });
            ending = '奶罐';
          } else {
            await k1_kojo['sell_maturo_k1_10']({ TARGET: String(target_name) });
            ending = '无脑的牝犬';
          }
        }
      }
    } else {
      if (price >= 100000) {
        if (EraChara.get(cid).talent.race == 5) {
          buyer = '高阶魔法研究所';
          route = 2;
        } else if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '兽人的佣兵团';
          route = 1;
        } else {
          buyer = '吸血鬼的暗黑神殿';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_11']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 2) {
          await k1_kojo['sell_maturo_k1_12']({ TARGET: String(target_name) });
          ending = '排泄实验素材';
        } else if (route == 1) {
          await k1_kojo['sell_maturo_k1_13']({ TARGET: String(target_name) });

          if (EraChara.get(cid).cflag.level >= 100) {
            await k1_kojo['sell_maturo_k1_14']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_15']({ TARGET: String(target_name) });
          }
          ending = '护卫剑士';
        } else if (route == 0) {
          if (
            EraChara.get(cid).talent.priest == 1 ||
            EraChara.get(cid).talent.shrine_maiden == 1
          ) {
            await k1_kojo['sell_maturo_k1_16']({ TARGET: String(target_name) });
            ending = '暗黑神的信徒';
          } else {
            await k1_kojo['sell_maturo_k1_17']({ TARGET: String(target_name) });
            ending = '吸血鬼的饮料';
          }
        }
      } else {
        if (rand_n(2) == 0) {
          buyer = '巨魔佣兵团';
          route = 1;
        } else {
          buyer = '恶魔的人间牧场';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_18']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });
        if (route == 1) {
          if (rand_n(2) == 0) {
            await k1_kojo['sell_maturo_k1_19']({ TARGET: String(target_name) });
            ending = '巨魔的飞机杯';
          } else {
            await k1_kojo['sell_maturo_k1_20']({ TARGET: String(target_name) });
            ending = '巨魔的繁殖便器';
          }
        } else if (route == 0) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_21']({ TARGET: String(target_name) });
            ending = '奶罐';
          } else {
            await k1_kojo['sell_maturo_k1_22']({ TARGET: String(target_name) });
            ending = '繁殖用家畜奴隶';
          }
        }
      }
    }
  } else if (
    EraChara.get(cid).talent.in_love ||
    EraChara.get(cid).talent.lewd
  ) {
    if (EraChara.get(cid).talent.race == 9) {
      if (price >= 1000000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '暗黑龙';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '上级恶魔';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '异形之神的神殿';
          route = 1;
        } else {
          buyer = '魔兽的研究设施';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_23']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_24']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_25']({ TARGET: String(target_name) });
          }
          ending = '暗黑龙的新娘';
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_26']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_27']({ TARGET: String(target_name) });
          }
          ending = '上级恶魔的女仆';
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_28']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_29']({ TARGET: String(target_name) });
          }
          ending = '异形之神的干事';
        } else if (route == 0) {
          if (EraChara.get(cid).abl.talk_skill >= 5) {
            await k1_kojo['sell_maturo_k1_30']({ TARGET: String(target_name) });
            ending = '实验室的采购';
          } else {
            await k1_kojo['sell_maturo_k1_31']({ TARGET: String(target_name) });
            ending = '魔兽交配奴隶';
          }
        }
      } else if (price >= 500000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '食人魔佣兵团';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '半人马的骑士团';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '牛头人祭司';
          route = 1;
        } else {
          buyer = '兽人富商';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_32']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.thief == 1) {
            await k1_kojo['sell_maturo_k1_33']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_34']({ TARGET: String(target_name) });
          }
          ending = '食人魔佣兵团员';
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_35']({ TARGET: String(target_name) });
            ending = '半人马的奶妈';
          } else {
            await k1_kojo['sell_maturo_k1_36']({ TARGET: String(target_name) });
            ending = '半人马骑士侍从';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_37']({ TARGET: String(target_name) });
            ending = '牛头人圣女';
          } else {
            await k1_kojo['sell_maturo_k1_38']({ TARGET: String(target_name) });
            ending = '牛头人圣母';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_39']({ TARGET: String(target_name) });
            ending = '宴客肉便器';
          } else {
            await k1_kojo['sell_maturo_k1_40']({ TARGET: String(target_name) });
            ending = '兽人的爱人';
          }
        }
      } else if (price >= 100000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '六头海蛇的联防队';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.mage == 1
        ) {
          buyer = '黑暗精灵的学校';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '魔像的大农场';
          route = 1;
        } else {
          buyer = '狼人的赌场';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_41']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_42']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_43']({ TARGET: String(target_name) });
          }
          ending = '六头海蛇的联防队外籍战士';
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_44']({ TARGET: String(target_name) });
            ending = '黑暗精灵学校的淫行老师';
          } else {
            await k1_kojo['sell_maturo_k1_45']({ TARGET: String(target_name) });
            ending = '黑暗精灵学校的淫行老师';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_46']({ TARGET: String(target_name) });
            ending = '肥料生产奴隶';
          } else {
            await k1_kojo['sell_maturo_k1_47']({ TARGET: String(target_name) });
            ending = '魔像的生物部件';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_48']({ TARGET: String(target_name) });
            ending = '赌场的兽奸女优';
          } else {
            await k1_kojo['sell_maturo_k1_49']({ TARGET: String(target_name) });
            ending = '赌场的扶她玩具';
          }
        }
      } else {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '兽人佣兵团';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '巨魔的奴隶主';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '黑暗精灵的学者';
          route = 1;
        } else {
          buyer = '街角的杂耍小屋';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_50']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_51']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_52']({ TARGET: String(target_name) });
          }
          ending = '兽人佣兵团员';
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_53']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_54']({ TARGET: String(target_name) });
          }
          ending = '巨魔的慰安妇';
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_55']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_56']({ TARGET: String(target_name) });
          }
          ending = '黑暗精灵学者的实验体';
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_57']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_58']({ TARGET: String(target_name) });
          }
          ending = '杂耍小屋的扶她便器';
        }
      }
    } else {
      if (price >= 1000000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '堕天使的贵族';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '狮鹫快递';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '蛇妖的高级妓院';
          route = 1;
        } else {
          buyer = '哥布林的大剧场';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_59']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_60']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_61']({ TARGET: String(target_name) });
          }
          ending = '堕天使少年的私教';
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_62']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_63']({ TARGET: String(target_name) });
          }
          ending = '狮鹫骑士';
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_64']({ TARGET: String(target_name) });
            ending = '菊穴娼妇';
          } else {
            await k1_kojo['sell_maturo_k1_65']({ TARGET: String(target_name) });
            ending = '异种奸娼妇';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).abl.talk_skill >= 5) {
            await k1_kojo['sell_maturo_k1_66']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_67']({ TARGET: String(target_name) });
          }
          ending = '哥布林的偶像';
        }
      } else if (price >= 500000) {
        if (
          EraChara.get(cid).talent.ninja == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '黑暗精灵的暗杀公会';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.warrior == 1
        ) {
          buyer = '六头海蛇的海盗船';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '大富豪蛇妖';
          route = 1;
        } else {
          buyer = '暗黑兽人战士';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_68']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.thief == 1) {
            await k1_kojo['sell_maturo_k1_69']({ TARGET: String(target_name) });
            ending = '暗杀公会的情报员';
          } else {
            await k1_kojo['sell_maturo_k1_70']({ TARGET: String(target_name) });
            ending = '暗杀公会的刺客';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_71']({ TARGET: String(target_name) });
            ending = '女海贼团船长';
          } else {
            await k1_kojo['sell_maturo_k1_72']({ TARGET: String(target_name) });
            ending = '女海贼团船员';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_73']({ TARGET: String(target_name) });
            ending = '蛇妖的百合奴隶';
          } else {
            await k1_kojo['sell_maturo_k1_74']({ TARGET: String(target_name) });
            ending = '蛇妖的百合奴隶';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_75']({ TARGET: String(target_name) });
            ending = '蛮族兽人的一员';
          } else {
            await k1_kojo['sell_maturo_k1_76']({ TARGET: String(target_name) });
            ending = '蛮族兽人的一员';
          }
        }
      } else if (price >= 100000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '魔界的植物园';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.mage == 1
        ) {
          buyer = '兽人骑士团';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '鹰身女妖的奴隶中介';
          route = 1;
        } else {
          buyer = '花妖炼金术师';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_77']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_78']({ TARGET: String(target_name) });
            ending = '魔界植物的苗床';
          } else {
            await k1_kojo['sell_maturo_k1_79']({ TARGET: String(target_name) });
            ending = '魔界植物的苗床';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_80']({ TARGET: String(target_name) });
            ending = '兽人的幼教';
          } else {
            await k1_kojo['sell_maturo_k1_81']({ TARGET: String(target_name) });
            ending = '兽人骑士团员';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_82']({ TARGET: String(target_name) });
            ending = '鹰身女妖富豪的奴隶';
          } else {
            await k1_kojo['sell_maturo_k1_83']({ TARGET: String(target_name) });
            ending = '鹰身女妖的奴隶';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_84']({ TARGET: String(target_name) });
            ending = '公众肉便器';
          } else {
            await k1_kojo['sell_maturo_k1_85']({ TARGET: String(target_name) });
            ending = '生产精液的扶她奴隶';
          }
        }
      } else {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '兽人的高级战士';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '蜥蜴人骑士';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '黑暗精灵的女神官';
          route = 1;
        } else {
          buyer = '街边的公厕';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_86']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_87']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_88']({ TARGET: String(target_name) });
          }
          ending = '兽人高等战士的妻子';
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_89']({ TARGET: String(target_name) });
          } else {
            await k1_kojo['sell_maturo_k1_90']({ TARGET: String(target_name) });
          }
          ending = '蜥蜴人骑士的妻子';
        } else if (route == 1) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_91']({ TARGET: String(target_name) });
            ending = '邪教的姐妹信徒';
          } else {
            await k1_kojo['sell_maturo_k1_92']({ TARGET: String(target_name) });
            ending = '邪教的姐妹信徒';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_93']({ TARGET: String(target_name) });
            ending = '公众肉便器';
          } else {
            await k1_kojo['sell_maturo_k1_94']({ TARGET: String(target_name) });
            ending = '公众肉便器';
          }
        }
      }
    }
  } else {
    if (EraChara.get(cid).talent.race == 9) {
      if (price >= 500000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '食人魔佣兵团';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '半人马的骑士团';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '牛头人祭司';
          route = 1;
        } else {
          buyer = '兽人富商';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_95']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.thief == 1) {
            await k1_kojo['sell_maturo_k1_96']({ TARGET: String(target_name) });
            ending = '食人魔佣兵团顾问';
          } else {
            await k1_kojo['sell_maturo_k1_97']({ TARGET: String(target_name) });
            ending = '食人魔佣兵团保镖';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_98']({ TARGET: String(target_name) });
            ending = '半人马的幼教';
          } else {
            await k1_kojo['sell_maturo_k1_99']({ TARGET: String(target_name) });
            ending = '半人马的幼教';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_100']({
              TARGET: String(target_name),
            });
            ending = '牛头人神殿的贡品';
          } else {
            await k1_kojo['sell_maturo_k1_101']({
              TARGET: String(target_name),
            });

            ending = '牛头人神殿的圣母';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_102']({
              TARGET: String(target_name),
            });
            ending = '宴客肉便器';
          } else {
            await k1_kojo['sell_maturo_k1_103']({
              TARGET: String(target_name),
            });
            ending = '兽人商人的情人';
          }
        }
      } else if (price >= 100000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '六头海蛇的联防队';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '黑暗精灵的学校';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '魔像的大农场';
          route = 1;
        } else {
          buyer = '魔界的大监狱';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_104']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_105']({
              TARGET: String(target_name),
            });
            ending = '六头海蛇的联防队外籍战士';
          } else {
            await k1_kojo['sell_maturo_k1_106']({
              TARGET: String(target_name),
            });
            ending = '六头海蛇的联防队外籍战士';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_107']({
              TARGET: String(target_name),
            });
            ending = '黑暗精灵学校的保健老师';
          } else {
            await k1_kojo['sell_maturo_k1_108']({
              TARGET: String(target_name),
            });
            ending = '黑暗精灵学校的保健老师';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_109']({
              TARGET: String(target_name),
            });
            ending = '魔像的维护工';
          } else {
            await k1_kojo['sell_maturo_k1_110']({
              TARGET: String(target_name),
            });
            ending = '农场保安';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_111']({
              TARGET: String(target_name),
            });
            ending = '囚犯便器';
          } else {
            await k1_kojo['sell_maturo_k1_112']({
              TARGET: String(target_name),
            });
            ending = '兽人囚犯的妻子';
          }
        }
      } else {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '兽人佣兵团';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '巨魔的奴隶主';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '黑暗精灵的学者';
          route = 1;
        } else {
          buyer = '街角的杂耍小屋';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_113']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).abl.vagina_feeling >= 5) {
            await k1_kojo['sell_maturo_k1_114']({
              TARGET: String(target_name),
            });
            ending = '兽人佣兵团的备品';
          } else {
            await k1_kojo['sell_maturo_k1_115']({
              TARGET: String(target_name),
            });
            ending = '兽人佣兵团的性处理器';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_116']({
              TARGET: String(target_name),
            });
            ending = '苦力巨魔的慰安妇';
          } else {
            await k1_kojo['sell_maturo_k1_117']({
              TARGET: String(target_name),
            });
            ending = '苦力巨魔的慰安妇';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).abl.anal_feeling >= 3) {
            await k1_kojo['sell_maturo_k1_118']({
              TARGET: String(target_name),
            });
            ending = '媚药实验体';
          } else {
            await k1_kojo['sell_maturo_k1_119']({
              TARGET: String(target_name),
            });
            ending = '媚药实验体';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_120']({
              TARGET: String(target_name),
            });
            ending = '杂耍小屋的肉便器';
          } else {
            await k1_kojo['sell_maturo_k1_121']({
              TARGET: String(target_name),
            });
            ending = '杂耍小屋的肉便器';
          }
        }
      }
    } else {
      if (price >= 500000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '食人魔佣兵团';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '半人马的骑士团';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '牛头人祭司';
          route = 1;
        } else {
          buyer = '兽人富商';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_122']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).talent.sex_maniac == 1) {
            await k1_kojo['sell_maturo_k1_123']({
              TARGET: String(target_name),
            });
            ending = '食人魔佣兵团的高级性奴';
          } else {
            await k1_kojo['sell_maturo_k1_124']({
              TARGET: String(target_name),
            });
            ending = '食人魔佣兵团保镖';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_125']({
              TARGET: String(target_name),
            });
            ending = '半人马的幼教';
          } else {
            await k1_kojo['sell_maturo_k1_126']({
              TARGET: String(target_name),
            });
            ending = '半人马的幼教';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.anal_maniac == 1) {
            await k1_kojo['sell_maturo_k1_127']({
              TARGET: String(target_name),
            });
            ending = '牛头人的性祭品';
          } else {
            await k1_kojo['sell_maturo_k1_128']({
              TARGET: String(target_name),
            });

            ending = '牛头人的性祭品';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_129']({
              TARGET: String(target_name),
            });
            if (EraChara.get(cid).talent.futanari) {
              await k1_kojo['sell_maturo_k1_130']({
                TARGET: String(target_name),
              });
            } else {
              await k1_kojo['sell_maturo_k1_131']({
                TARGET: String(target_name),
              });
            }
            await k1_kojo['sell_maturo_k1_132']({});
            ending = '扶她便器';
          } else {
            await k1_kojo['sell_maturo_k1_133']({
              TARGET: String(target_name),
            });
            ending = '兽人的情人';
          }
        }
      } else if (price >= 100000) {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '六头海蛇的联防队';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '黑暗精灵的学校';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '魔像的大农场';
          route = 1;
        } else {
          buyer = '哥布林赌场';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_134']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).abl.vagina_feeling >= 5) {
            await k1_kojo['sell_maturo_k1_135']({
              TARGET: String(target_name),
            });
            ending = '六头海蛇的联防队外籍战士';
          } else {
            await k1_kojo['sell_maturo_k1_136']({
              TARGET: String(target_name),
            });
            ending = '六头海蛇的联防队的打杂';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.large_breasts == 1 ||
            EraChara.get(cid).talent.huge_breasts == 1 ||
            EraChara.get(cid).talent.massive_breasts == 1
          ) {
            await k1_kojo['sell_maturo_k1_137']({
              TARGET: String(target_name),
            });
            ending = '黑暗精灵中学的备品';
          } else {
            await k1_kojo['sell_maturo_k1_138']({
              TARGET: String(target_name),
            });
            ending = '黑暗精灵中学的备品';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.animal_ears) {
            await k1_kojo['sell_maturo_k1_139']({
              TARGET: String(target_name),
            });
            ending = '繁殖用家畜奴隶';
          } else {
            await k1_kojo['sell_maturo_k1_140']({
              TARGET: String(target_name),
            });
            ending = '家畜便器的管理员';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_141']({
              TARGET: String(target_name),
            });
            ending = '赌场的玩具';
          } else {
            await k1_kojo['sell_maturo_k1_142']({
              TARGET: String(target_name),
            });
            ending = '赌场的兔女郎';
          }
        }
      } else {
        if (
          EraChara.get(cid).talent.warrior == 1 ||
          EraChara.get(cid).talent.thief == 1
        ) {
          buyer = '兽人的公共澡堂';
          route = 3;
        } else if (
          EraChara.get(cid).talent.knight == 1 ||
          EraChara.get(cid).talent.ninja == 1
        ) {
          buyer = '巨魔的奴隶主';
          route = 2;
        } else if (
          EraChara.get(cid).talent.priest == 1 ||
          EraChara.get(cid).talent.shrine_maiden == 1
        ) {
          buyer = '黑暗精灵的大学生';
          route = 1;
        } else {
          buyer = '哥布林的村庄';
          route = 0;
        }
        await k1_kojo['sell_maturo_k1_143']({
          BUYER: String(buyer),
          TARGET: String(target_name),
        });

        if (route == 3) {
          if (EraChara.get(cid).abl.vagina_feeling >= 5) {
            await k1_kojo['sell_maturo_k1_144']({
              TARGET: String(target_name),
            });
            ending = '公共浴场的按摩师';
          } else {
            await k1_kojo['sell_maturo_k1_145']({
              TARGET: String(target_name),
            });
            ending = '公共浴场的按摩师';
          }
        } else if (route == 2) {
          if (
            EraChara.get(cid).talent.tolerates_stench == 1 ||
            EraChara.get(cid).talent.hates_stench == 1
          ) {
            await k1_kojo['sell_maturo_k1_146']({
              TARGET: String(target_name),
            });
            ending = '苦力巨魔的慰安妇';
          } else {
            await k1_kojo['sell_maturo_k1_147']({
              TARGET: String(target_name),
            });
            ending = '苦力巨魔的慰安妇';
          }
        } else if (route == 1) {
          if (EraChara.get(cid).talent.pre_hero_life == 1) {
            await k1_kojo['sell_maturo_k1_148']({
              TARGET: String(target_name),
            });
            ending = '黑暗精灵学生的妻子';
          } else {
            await k1_kojo['sell_maturo_k1_149']({
              TARGET: String(target_name),
            });
            ending = '黑暗精灵学生的宿舍便器';
          }
        } else if (route == 0) {
          if (EraChara.get(cid).talent.cum_dump == 1) {
            await k1_kojo['sell_maturo_k1_150']({
              TARGET: String(target_name),
            });
            ending = '哥布林的生育便器';
          } else {
            await k1_kojo['sell_maturo_k1_151']({
              TARGET: String(target_name),
            });
            ending = '哥布林的打杂';
          }
        }
      }
    }
  }

  if (family_id >= 0) {
    EraChara.get(family_id).cstr.family_fate = `${ending}${target_name}`;
  }
  era_tstr.set(30, `${ending}${target_name}`);

  await era.print('');
  await k1_kojo['sell_maturo_k1_152']({
    MASTER: String(master_name),
    TARGET: String(target_name),
  });
  await era.print('');
  video_maturo(cid);
  return 0;
}

module.exports = { sell_maturo_k1 };
