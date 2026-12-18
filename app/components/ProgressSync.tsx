"use client";

import { useEffect } from "react";
import { fetchServerProgress, fetchServerQuests, saveQuest } from "@/app/lib/api";
import { PROGRESS_UPDATED_EVENT } from "@/app/lib/progress";
import { getDoneQuestIds, mergeDoneQuests } from "@/app/lib/quests";

/** โหลดความคืบหน้าจากฐานข้อมูลมาผสานกับ localStorage ตอนเปิดเว็บ (และอัปโหลดส่วนที่ขาด) */
export function ProgressSync() {
  useEffect(() => {
    void (async () => {
      const [progress, quests] = await Promise.all([fetchServerProgress(), fetchServerQuests()]);
      // ไม่ผสานความคืบหน้าระดับหัวข้อจากเซิร์ฟเวอร์: เลขหัวข้อเปลี่ยนลำดับตามหลักสูตรแล้ว
      // (เซิร์ฟเวอร์ยังเก็บตามลำดับเดิม) จะกลับมาผสานเมื่อปรับ API ให้ตรงกัน
      void progress;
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
