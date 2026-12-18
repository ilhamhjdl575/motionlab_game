"use client";

import { useEffect } from "react";
import {
  checkApi,
  getApiStatus,
  subscribeApiStatus,
  fetchServerLevels,
  fetchServerProgress,
  fetchServerQuests,
  saveLevel,
  saveQuest,
  saveStage,
} from "@/app/lib/api";
import {
  PROGRESS_UPDATED_EVENT,
  getCompletedLevelKeys,
  getCompletedStages,
  mergeCompletedLevels,
  mergeCompletedStages,
} from "@/app/lib/progress";
import { getDoneQuestIds, mergeDoneQuests } from "@/app/lib/quests";

/** โหลดความคืบหน้าจากฐานข้อมูลมาผสานกับ localStorage ตอนเปิดเว็บ (และอัปโหลดส่วนที่ขาด) */
export function ProgressSync() {
  useEffect(() => {
    let running = false;
    const sync = async () => {
      if (running) return;
      running = true;
      try {
      const [progress, levels, quests] = await Promise.all([
        fetchServerProgress(),
        fetchServerLevels(),
        fetchServerQuests(),
      ]);
      if (progress) {
        const local = getCompletedStages();
        mergeCompletedStages(progress.completedStages);
        local.filter((s) => !progress.completedStages.includes(s)).forEach(saveStage);
      }
      if (levels) {
        const local = getCompletedLevelKeys();
        mergeCompletedLevels(levels.completedLevels);
        local
          .filter((k) => !levels.completedLevels.includes(k))
          .forEach((k) => {
            const [s, l] = k.split("-").map(Number);
            saveLevel(s, l);
          });
      }
      if (quests) {
        const local = getDoneQuestIds();
        mergeDoneQuests(quests.doneQuestIds);
        local.filter((q) => !quests.doneQuestIds.includes(q)).forEach(saveQuest);
      }
      window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
      } finally {
        running = false;
      }
    };

    // ตรวจสถานะ API ตอนเปิดเว็บและทุก 30 วินาที — กลับมาออนไลน์เมื่อไรให้ซิงก์ความคืบหน้าที่ค้างอยู่ทันที
    let wasOnline = false;
    const unsubscribe = subscribeApiStatus(() => {
      const online = getApiStatus() === "online";
      if (online && !wasOnline) void sync();
      wasOnline = online;
    });
    void checkApi();
    const timer = window.setInterval(() => void checkApi(), 30000);
    return () => {
      unsubscribe();
      window.clearInterval(timer);
    };
  }, []);
  return null;
}
