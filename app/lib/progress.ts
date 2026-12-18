import { StageId } from "@/app/lib/stages";
import { resetQuests } from "@/app/lib/quests";
import { resetServerProgress, saveStage } from "@/app/lib/api";

const STORAGE_KEY = "motionlab_progress_v1";
export const PROGRESS_UPDATED_EVENT = "motionlab:progress-updated";

interface StoredProgress {
  completedStages: StageId[];
}

export function getCompletedStages(): StageId[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    if (!Array.isArray(parsed.completedStages)) return [];
    return parsed.completedStages.filter(
      (id): id is StageId => id === 1 || id === 2 || id === 3
    );
  } catch {
    return [];
  }
}

export function markStageCompleted(stageId: StageId): StageId[] {
  if (typeof window === "undefined") return [];
  const current = getCompletedStages();
  if (!current.includes(stageId)) {
    const updated = [...current, stageId].sort((a, b) => a - b) as StageId[];
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ completedStages: updated })
      );
    } catch {
      // ignore storage quota errors
    }
    saveStage(stageId);
    window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
    return updated;
  }
  return current;
}

export function isStageUnlocked(
  stageId: StageId,
  completedStages: StageId[]
): boolean {
  if (stageId === 1) return true;
  return completedStages.includes((stageId - 1) as StageId);
}

export function resetProgress(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  resetQuests();
  resetServerProgress();
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
}

/** ผสานด่านที่ผ่านจากเซิร์ฟเวอร์เข้ากับ localStorage (ไม่ยิง event) */
export function mergeCompletedStages(serverStages: number[]): void {
  if (typeof window === "undefined") return;
  const merged = Array.from(
    new Set([...getCompletedStages(), ...serverStages])
  ).filter((id): id is StageId => id === 1 || id === 2 || id === 3).sort();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ completedStages: merged }));
  } catch {
    // ignore
  }
}
