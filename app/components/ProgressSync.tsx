"use client";

import { useEffect } from "react";
import {
  checkApi,
  fetchRewards,
  fetchServerLevels,
  fetchServerProgress,
  fetchServerQuests,
  getApiStatus,
  getPlayerId,
  getPendingOps,
  pumpOutbox,
  saveLevel,
  saveQuest,
  saveStage,
  subscribeApiStatus,
} from "@/app/lib/api";
import {
  PROGRESS_UPDATED_EVENT,
  getCompletedLevelKeys,
  LAYOUT_V2_MAP,
  getCompletedStages,
  migrateLevelKeysV2,
  replaceCompletedLevels,
  replaceCompletedStages,
} from "@/app/lib/progress";
import { getDoneQuestIds, replaceDoneQuests } from "@/app/lib/quests";
import { remapRows, resetLevelState } from "@/app/lib/levelStore";
import { setRound } from "@/app/lib/variant";
import { isTeacherMode } from "@/app/lib/teacherMode";
import { clearStars, mergeStars } from "@/app/lib/stars";
import { clearBosses, mergeBosses } from "@/app/lib/bossStore";
import { mergeStreak } from "@/app/lib/streak";

// ฐานข้อมูลเป็นแหล่งความจริงหลัก (แนวทางใหม่) — ผู้เล่นที่มีความคืบหน้าในเครื่องมาก่อนหน้านี้
// ต้องส่งขึ้นเซิร์ฟเวอร์ให้ครบหนึ่งครั้งก่อน ไม่เช่นนั้นจะถูกข้อมูลบนเซิร์ฟเวอร์ (ที่ยังว่าง) ทับ
const MIGRATED_KEY = "motionlab_db_primary_v1";

function queueLocalProgressOnce(): void {
  if (isTeacherMode()) return;
  try {
    if (window.localStorage.getItem(MIGRATED_KEY)) return;
    getCompletedStages().forEach(saveStage);
    getCompletedLevelKeys().forEach((k) => {
      const [s, l] = k.split("-").map(Number);
      saveLevel(s, l);
    });
    getDoneQuestIds().forEach(saveQuest);
    window.localStorage.setItem(MIGRATED_KEY, "1");
  } catch {
    // ignore storage errors
  }
}

/**
 * ซิงก์ความคืบหน้ากับฐานข้อมูล:
 * 1) ส่งรายการค้างใน outbox (ที่เก็บไว้ตอนเชื่อมต่อไม่ได้) ให้หมดก่อน
 * 2) ดึงข้อมูลจากเซิร์ฟเวอร์มา "แทนที่" แคชใน localStorage (ไม่ใช่ผสาน)
 * ถ้าขั้นใดเชื่อมต่อไม่ได้ จะคงข้อมูลในเครื่องไว้และลองใหม่เมื่อกลับมาออนไลน์
 */
export function ProgressSync() {
  useEffect(() => {
    let running = false;

    const sync = async () => {
      if (running || isTeacherMode()) return;
      running = true;
      try {
        if (!(await pumpOutbox())) return;
        const playerId = getPlayerId();

        const [progress, levels, quests] = await Promise.all([
          fetchServerProgress(),
          fetchServerLevels(),
          fetchServerQuests(),
        ]);
        if (!progress || !levels || !quests) return;
        // เปลี่ยนผู้เล่นระหว่างดึงข้อมูล → ข้อมูลชุดนี้เป็นของคนเก่า ห้ามทับของคนใหม่
        if (getPlayerId() !== playerId) return;

        // รายการที่เพิ่งเกิดระหว่างดึงข้อมูลยังไม่ถึงเซิร์ฟเวอร์ → ซ้อนทับไว้ไม่ให้หาย
        const pending = getPendingOps();
        if (pending.some((o) => o.t === "reset")) return;
        const stageSet = new Set(progress.completedStages);
        const levelSet = new Set(levels.completedLevels);
        const questSet = new Set(quests.doneQuestIds);
        for (const op of pending) {
          if (op.t === "stage") stageSet.add(op.stage);
          else if (op.t === "level") levelSet.add(`${op.stage}-${op.level}`);
          else if (op.t === "quest") questSet.add(op.quest);
        }

        // หัวข้อ 4/6 เพิ่มเป็น 7 ด่านย่อย: ย้ายลำดับด่านที่ผ่านแล้วของผู้เล่นเดิมครั้งเดียวต่อผู้เล่น
        const migKey = "motionlab_layout_v2_" + getPlayerId();
        let migrated = false;
        try {
          migrated = !!window.localStorage.getItem(migKey);
        } catch {
          migrated = true;
        }
        if (!migrated) {
          const moved = migrateLevelKeysV2([...levelSet]);
          levelSet.clear();
          moved.forEach((k) => {
            levelSet.add(k);
            const [s, l] = k.split("-").map(Number);
            saveLevel(s, l);
          });
          remapRows(LAYOUT_V2_MAP);
          try {
            window.localStorage.setItem(migKey, "1");
          } catch {
            // ignore
          }
        }
        const hadLocal =
          getCompletedStages().length > 0 ||
          getCompletedLevelKeys().length > 0 ||
          getDoneQuestIds().length > 0;
        if (typeof progress.round === "number") setRound(progress.round);
        replaceCompletedStages([...stageSet]);
        replaceCompletedLevels([...levelSet]);
        replaceDoneQuests([...questSet]);
        // เซิร์ฟเวอร์ว่างทั้งที่เครื่องเคยมีความคืบหน้า = ถูกรีเซ็ต → ล้างโจทย์คำนวณ/ตารางที่ค้างด้วย
        if (hadLocal && stageSet.size === 0 && levelSet.size === 0 && questSet.size === 0) {
          resetLevelState();
        }
        // ดาว/streak: ผสาน (ไม่ใช่แทนที่) เพราะดาวเดิมเคยเก็บในเครื่องอย่างเดียว; ถ้าถูกรีเซ็ตจากเครื่องอื่นให้ล้างดาวด้วย
        const rewards = await fetchRewards();
        if (rewards && getPlayerId() === playerId) {
          if (hadLocal && stageSet.size === 0 && levelSet.size === 0 && questSet.size === 0) {
            clearStars();
            clearBosses();
          }
          mergeStars(rewards.stars);
          mergeBosses(rewards.bosses ?? []);
          mergeStreak(rewards.streak);
        }
        window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
      } finally {
        running = false;
      }
    };

    // กลับมาออนไลน์เมื่อไรให้ซิงก์ทันที
    let wasOnline = false;
    const unsubscribe = subscribeApiStatus(() => {
      const online = getApiStatus() === "online";
      if (online && !wasOnline) void sync();
      wasOnline = online;
    });

    queueLocalProgressOnce();
    void checkApi();
    const tick = async () => {
      // ออนไลน์อยู่แต่ outbox ยังค้าง (เช่นส่งไม่สำเร็จชั่วคราว) → ลองซิงก์ซ้ำ
      if ((await checkApi()) && getPendingOps().length > 0) void sync();
    };
    const timer = window.setInterval(() => void tick(), 30000);
    const onBrowserOnline = () => void checkApi();
    window.addEventListener("online", onBrowserOnline);

    return () => {
      unsubscribe();
      window.clearInterval(timer);
      window.removeEventListener("online", onBrowserOnline);
    };
  }, []);
  return null;
}
