/**
 * @file 调教外的 SELF_KOJO 事件码载体（原门面手写区，随 #832 迁到本文件）。
 *
 * EraElectron 只在 beginTrain/endTrain 之间提供 tflag 表；但据点出售、
 * 次日处女献上、怀孕生产等调用链要借 TFLAG:13/14 向 SELF_KOJO 传事件码，
 * 而它们跑在调教期之外。直接读写 tflag 会抛 key error。这里用调用链内的
 * 临时值承载该调教外语义，避免为一句口上伪造一次会结算 gotjewel 的调教期。
 *
 * 闭包值为 undefined 时读写落到真实的 tflag 表（调教期内）；with_* 进入
 * 调用链后读写都落到闭包，链结束恢复原值。
 */

'use strict';

const era = require('#/era-electron');

let self_kojo_event;
let relation_event;

const self_kojo = {
  /** 初吻与自我口上（TFLAG:13） */
  get first_kiss_event() {
    return self_kojo_event ?? era.get('tflag:13') ?? 0;
  },
  /** @param {number} v */
  set first_kiss_event(v) {
    if (self_kojo_event === undefined) {
      era.set('tflag:13', v);
    } else {
      self_kojo_event = v;
    }
  },

  /** 近亲与自我口上（TFLAG:14） */
  get relation_event() {
    return relation_event ?? era.get('tflag:14') ?? 0;
  },
  /** @param {number} v */
  set relation_event(v) {
    if (relation_event === undefined) {
      era.set('tflag:14', v);
    } else {
      relation_event = v;
    }
  },

  /**
   * 在调教外调用 SELF_KOJO 时临时提供事件码。
   * @param {number} event 事件码（TFLAG:13）
   * @param {() => Promise<unknown>} callback 口上调用
   * @returns {Promise<unknown>}
   */
  async with_self_kojo_event(event, callback) {
    const previous = self_kojo_event;
    self_kojo_event = event;
    try {
      return await callback();
    } finally {
      self_kojo_event = previous;
    }
  },

  /**
   * 在调教外跑需要 TFLAG:14 的调用链（incest 的返回值载体）。
   * @param {() => unknown} callback 调用链
   * @returns {Promise<unknown>} callback 的返回值
   */
  async with_relation_event(callback) {
    const previous = relation_event;
    relation_event = 0;
    try {
      return await callback();
    } finally {
      relation_event = previous;
    }
  },
};

module.exports = self_kojo;
