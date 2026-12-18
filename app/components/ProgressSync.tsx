"use client";

import { useEffect } from "react";
import { fetchServerProgress, fetchServerQuests, saveQuest, saveStage } from "@/app/lib/api";
import { getCompletedStages, mergeCompletedStages, PROGRESS_UPDATED_EVENT } from "@/app/lib/progress";
import { getDoneQuestIds, mergeDoneQuests } from "@/app/lib/quests";

/** โหลดความคืบหน้าจากฐานข้อมูลมาผสานกับ localStorage ตอนเปิดเว็บ (และอัปโหลดส่วนที่ขาด) */
export function ProgressSync() {
  useEffect(() => {
    void (async () => {
      const [progress, quests] = await Promise.all([fetchServerProgress(), fetchServerQuests()]);
      if (progress) {
        const local = getCompletedStages();
        mergeCompletedStages(progress.completedStages);
        local.filter((s) => !progress.completedStages.includes(s)).forEach(saveStage);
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
