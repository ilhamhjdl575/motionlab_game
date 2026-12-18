import { useMemo, useSyncExternalStore } from "react";
import { STAGE_IDS, StageId } from "@/app/lib/stages";
import { LEVELS, replaceDoneQuests, resetQuests } from "@/app/lib/quests";
import { resetLevelState } from "@/app/lib/levelStore";
import {
  clearOutbox,
  fetchPlayerSnapshot,
  parseTransferInput,
  resetServerProgress,
  resolveTransferCode,
  saveLevel,
  saveStage,
  setPlayerId,
} from "@/app/lib/api";

// v3: สลับลำดับหัวข้อ 3 (โมเมนต์ของแรง) และหัวข้อ 4 (ความดันและแรงพยุง) ตามสารบัญหลักสูตร ว 2.2
const STORAGE_KEY = "motionlab_progress_v3";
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
      (id): id is StageId => STAGE_IDS.includes(id as StageId)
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

const LEVEL_KEY = "motionlab_level_progress_v3";

/** รายการด่านย่อยที่ผ่านแล้ว รูปแบบ "หัวข้อ-ด่านย่อย" เช่น "3-2" (ด่านย่อยเริ่มที่ 0) */
export function getCompletedLevelKeys(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LEVEL_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

export function levelKey(stage: StageId, level: number): string {
  return stage + "-" + level;
}

/** ผู้เล่นที่เคยผ่านทั้งหัวข้อ (ระบบเดิม) ถือว่าผ่านทุกด่านย่อยของหัวข้อนั้น */
export function isLevelCompleted(
  stage: StageId,
  level: number,
  levelKeys: string[],
  completedStages: StageId[]
): boolean {
  return (
    completedStages.includes(stage) || levelKeys.includes(levelKey(stage, level))
  );
}

/** ด่านย่อยแรกเปิดเสมอ (ถ้าหัวข้อปลดล็อก) ด่านถัดไปเปิดเมื่อผ่านแบบทดสอบด่านก่อนหน้า */
export function isLevelUnlocked(
  stage: StageId,
  level: number,
  levelKeys: string[],
  completedStages: StageId[]
): boolean {
  if (!isStageUnlocked(stage, completedStages)) return false;
  if (level === 0) return true;
  return isLevelCompleted(stage, level - 1, levelKeys, completedStages);
}

/** บันทึกว่าผ่านแบบทดสอบของด่านย่อยนี้ และถ้าผ่านครบทุกด่านย่อยก็นับว่าผ่านทั้งหัวข้อ */
export function markLevelCompleted(stage: StageId, level: number): void {
  if (typeof window === "undefined") return;
  const keys = getCompletedLevelKeys();
  const key = levelKey(stage, level);
  const updated = keys.includes(key) ? keys : [...keys, key];
  if (updated !== keys) {
    saveLevel(stage, level);
    try {
      window.localStorage.setItem(LEVEL_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  }
  const allDone = LEVELS[stage].every((_, i) => updated.includes(levelKey(stage, i)));
  if (allDone) markStageCompleted(stage);
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
}

/** แทนที่แคชด่านย่อยที่ผ่านด้วยข้อมูลจากเซิร์ฟเวอร์ (ไม่ยิง event) */
export function replaceCompletedLevels(serverKeys: string[]): void {
  if (typeof window === "undefined") return;
  const next = Array.from(new Set(serverKeys.filter((k) => /^[1-9]-\d$/.test(k))));
  try {
    window.localStorage.setItem(LEVEL_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export interface ProgressSnapshot {
  stages: StageId[];
  levels: string[];
}

const EMPTY_PROGRESS = JSON.stringify({ stages: [], levels: [] });

function subscribeProgress(cb: () => void) {
  window.addEventListener(PROGRESS_UPDATED_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PROGRESS_UPDATED_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** อ่านความคืบหน้า (หัวข้อ + ด่านย่อย) แบบ reactive; ก่อน hydrate = ยังไม่ผ่านอะไรเลย */
export function useProgress(): ProgressSnapshot {
  const raw = useSyncExternalStore(
    subscribeProgress,
    () =>
      JSON.stringify({
        stages: getCompletedStages(),
        levels: getCompletedLevelKeys(),
      }),
    () => EMPTY_PROGRESS
  );
  return useMemo(() => JSON.parse(raw) as ProgressSnapshot, [raw]);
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
  try {
    window.localStorage.removeItem(LEVEL_KEY);
  } catch {
    // ignore
  }
  resetQuests();
  resetLevelState();
  resetServerProgress();
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
}

/** แทนที่แคชหัวข้อที่ผ่านด้วยข้อมูลจากเซิร์ฟเวอร์ (ไม่ยิง event) */
export function replaceCompletedStages(serverStages: number[]): void {
  if (typeof window === "undefined") return;
  const next = Array.from(new Set(serverStages))
    .filter((id): id is StageId => STAGE_IDS.includes(id as StageId))
    .sort();
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ completedStages: next }));
  } catch {
    // ignore
  }
}

/**
 * สลับรหัสผู้เล่นไปยังอุปกรณ์เดิม (รองรับรหัสสั้น 8 หลัก, UUID หรือลิงก์)
 * โดยดึงความคืบหน้าจากเซิร์ฟเวอร์มาก่อน แล้วค่อยแทนที่ข้อมูลในเครื่อง
 */
export async function switchPlayerAccount(
  input: string
): Promise<{ ok: true; playerId: string } | { ok: false; message: string }> {
  const target = parseTransferInput(input);
  if (!target) {
    return {
      ok: false,
      message: "รูปแบบรหัสไม่ถูกต้อง กรุณากรอกรหัส 8 หลัก (เช่น AB3K-9M2P) หรือลิงก์สลับเครื่อง",
    };
  }

  let targetPlayerId: string;
  if (target.kind === "code") {
    const resolved = await resolveTransferCode(target.code);
    if (resolved.kind === "not_found") {
      return { ok: false, message: "ไม่พบรหัสย้ายเครื่องนี้ หรือรหัสหมดอายุแล้ว" };
    }
    if (resolved.kind === "failed") {
      return {
        ok: false,
        message: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบว่าเปิด API และเชื่อมต่ออินเทอร์เน็ตอยู่",
      };
    }
    targetPlayerId = resolved.playerId;
  } else {
    targetPlayerId = target.id;
  }

  const snapshot = await fetchPlayerSnapshot(targetPlayerId);
  if (!snapshot) {
    return {
      ok: false,
      message: "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบว่าเปิด API และเชื่อมต่ออินเทอร์เน็ตอยู่",
    };
  }
  clearOutbox();
  setPlayerId(targetPlayerId);
  replaceCompletedStages(snapshot.completedStages);
  replaceCompletedLevels(snapshot.completedLevels);
  replaceDoneQuests(snapshot.doneQuestIds);
  resetLevelState();
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
  return { ok: true, playerId: targetPlayerId };
}
