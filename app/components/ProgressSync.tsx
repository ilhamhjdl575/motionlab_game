"use client";

import { useEffect } from "react";
import {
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
    void (async () => {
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
    })();
  }, []);
  return null;
}
