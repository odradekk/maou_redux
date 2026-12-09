/**
 * @file 服装类型的取串函数：get_clothtype_main2 与 get_clothtype_special
 * （PRINT_/GET_ 分法见 三：GET_ → ere/system/
 * PRINT_ → ere/utils/clothtype-utils.js。
 *
 * == 取值函数直接返回串 ==
 *
 * 引擎的 era.print 每次调用即结束一行，行内拼接必须由调用方合成一次
 * 输出——本模块的取值函数因此直接返回名字串，供调用方并入一次
 * era.print（ere/system/dungeon/monster-data.js 的 monster_name 同款写法）。
 *
 * 动词参数的渲染序是「名字 → 动词」：get_clothtype_main2(cid, '身穿')
 * 返回「紧身衣＆裙甲身穿」而非「身穿紧身衣＆裙甲」。带参调用都在
 * ere/page/page-tailor.js 的换装流程（身穿 / 脱下 / 换上三处），
 * **已随 tailor_core 实现**——三处都按「名字 → 动词」的
 * 渲染序取本函数的返回值（页面上即「日常服装……脱下了。」）。
 *
 * == 名字表只有这一份 ==
 *
 * MAIN2_TABLE（CFLAG:41）与 SPECIAL_TABLE（CFLAG:42）在这里定义，
 * 页面版的 clothtype_main2_text / clothtype_special_text 直接读它们——
 * 一次改动同时作用于两版，不会再有「改一份忘另一份」的分叉。
 * 两版出口只在未知编号的缺省上分叉（见各自的函数注释）。
 */

'use strict';

const EraChara = require('#/era-utils/era-chara');

/** CFLAG:41（上衣类型）的读数缺省处理（未声明下标 undefined → 0）*/
function cloth_main_type(cid) {
  return EraChara.get(cid).cflag.get(41) || 0;
}

/** CFLAG:42（特别服装类型）的读数缺省处理 */
function cloth_special_type(cid) {
  return EraChara.get(cid).cflag.get(42) || 0;
}

/**
 * 两版出口共用的上衣名表（get_clothtype_main2 与 clothtype_main2_text
 * 同读这一份；未知编号两版都落「服」。键 = CFLAG:41。
 */
const MAIN2_TABLE = {
  0: '全裸',
  1: '日常服装',
  2: '护胸＆裙甲',
  3: '锁甲',
  4: '皮甲＆裙甲',
  5: '紧身衣＆裙甲',
  6: '胸甲＆裙子',
  7: '尖刺铠＆裙子',
  8: '乳贴＆迷你短裙铠甲',
  9: '胸甲＆透视裙子',
  17: '高中制服',
  18: '初中制服',
  19: '水手服',
  20: '私立贵族学院制服',
  21: '西装',
  22: '童装',
  23: '名牌服装',
  24: '护士服',
  25: '女性用军服',
  26: '女侍制服',
  27: '便利店制服',
  28: '事务员制服',
  29: '岛屿女孩服装',
  30: '演出服',
  31: '运动服',
  32: '丧服',
  33: '拉拉队服',
  34: '网球服',
  35: '女警服',
  101: '日常服装',
  102: '狩衣',
  103: '冒险服',
  104: '巫女装束',
  105: '骑士铠',
  106: '军服',
  108: '护胸＆短裙式护甲',
  109: '体操服＆运动短裤',
  110: '忍者装束',
  111: '胸甲＆南瓜裙',
  112: '骑马服',
  113: '冒险服＆丁字裤',
  114: '袒胸露乳的巫女装',
  115: '暴露的女忍者装',
  116: '胸甲＆丁字裤',
  120: '滑雪服',
  122: '童装',
  131: '睡衣',
  191: '超小比基尼',
  192: '兜裆布',
  193: '比基尼铠甲',
  194: '性感内衣',
  195: '梦魔式比基尼',
  196: '分体泳装',
  201: '连衣裙',
  202: '和服',
  203: '妓女裙装',
  204: '浴衣',
  205: '孕妇装',
  206: '长袍',
  207: '神官服',
  208: '晚礼服',
  209: '女仆装',
  210: '挂满避孕套的妓女服装',
  211: '淫荡暴露的神官服',
  212: '露出乳头与私处的紧身衣',
  213: '挂满避孕套的圣女服',
  214: '旗袍',
  221: '幼稚园服',
  222: '幼儿连衣裙',
  240: '婚礼裙装',
  241: '拘束衣',
  251: '紧身护甲',
  252: '全覆式护甲',
  253: '混沌护甲',
  254: '兔女郎装',
  291: '学校泳装',
  292: '贴身甲',
  293: '吊带装',
  294: '恶魔紧身衣',
  295: '连身泳装',
  [-1]: '内衣',
};

/**
 * 两版出口共用的特别服装名表（get_clothtype_special 与
 * clothtype_special_text 同读这一份；98/99 取简体名。键 = CFLAG:42。
 */
const SPECIAL_TABLE = {
  1: '围裙',
  2: '大衣',
  3: '白大褂',
  4: '男装衬衣',
  10: '颜色朴素的背心',
  11: '史莱姆',
  12: '斗篷',
  13: '长袍',
  51: '拉拉队彩球',
  52: '护额',
  53: '护士帽',
  54: '女警帽',
  55: '牛仔帽',
  56: '土著头饰',
  57: '腕带',
  58: '串珠手环',
  59: '长手套',
  60: '阶级章',
  61: '名牌',
  62: '蝴蝶结',
  69: '尿布',
  71: '狗项圈',
  72: '龟甲缚',
  73: '牛铃铛＆鼻环',
  74: '手铐',
  75: '脚镣',
  76: '颈枷',
  77: '涂鸦',
  78: '魔法刺青',
  79: '贞操带',
  80: '绳印',
  81: '宝冠',
  82: '发簪',
  83: '眼镜',
  84: '太阳镜',
  85: '护身符',
  86: '银手镯',
  87: '银吊坠',
  88: '珍珠项链',
  89: '勾玉项链',
  90: '项链',
  91: '头环',
  92: '戒指',
  98: '神秘的尿道导管',
  99: '附有神秘尿道导管的贞操带',
  101: '黑丝袜',
};

/**
 * get_clothtype_main2。渲染序「名字 → 动词」（见文件头），动词缺省空串。
 * @param {number} cid 角色 ID
 * @param {string} [verb] 衣服前的动词（渲染在名字之后）
 * @returns {string} 服装名（未知编号 →「服」）
 */
function get_clothtype_main2(cid, verb = '') {
  const name = MAIN2_TABLE[cloth_main_type(cid)] ?? '服';
  return name + verb;
}

/**
 * get_clothtype_special。
 * @param {number} cid 角色 ID
 * @returns {string} 特别服装名（未知编号 → 'ERROR'，RETURNF "ERROR"
 *   哨兵——aftertrain_cloth 等消费方以空串
 *   判定，ERROR 与未装备的区分由调用方自理
 */
function get_clothtype_special(cid) {
  return SPECIAL_TABLE[cloth_special_type(cid)] ?? 'ERROR';
}

module.exports = {
  MAIN2_TABLE,
  SPECIAL_TABLE,
  get_clothtype_main2,
  get_clothtype_special,
};
