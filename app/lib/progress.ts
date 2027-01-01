import { getStore, isTeacherMode } from "@/app/lib/teacherMode";
import { useMemo, useSyncExternalStore } from "react";
import { STAGE_IDS, StageId } from "@/app/lib/stages";
import { LEVELS, replaceDoneQuests, resetQuests } from "@/app/lib/quests";
import { resetLevelState } from "@/app/lib/levelStore";
import { resetQuizState } from "@/app/lib/quizStore";
import { bumpRound, setRound } from "@/app/lib/variant";
import { clearStars, replaceStars } from "@/app/lib/stars";
import { clearBosses, replaceBosses } from "@/app/lib/bossStore";
import { replaceStreak } from "@/app/lib/streak";
import { confirmDialog } from "@/app/lib/notify";
import {
  clearOutbox,
  fetchPlayerProfile,
  fetchPlayerSnapshot,
  fetchServerProgress,
  getApiUrl,
  getPendingOps,
  getPlayerId,
  loginWithGoogleToken,
  parseTransferInput,
  pumpOutbox,
  resetServerProgress,
  resolveTransferCode,
  saveLevel,
  savePlayerProfile,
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
    const raw = getStore().getItem(STORAGE_KEY);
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
      getStore().setItem(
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
    const raw = getStore().getItem(LEVEL_KEY);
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
  if (isTeacherMode()) return true;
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
      getStore().setItem(LEVEL_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
  }
  const allDone = LEVELS[stage].every((_, i) => updated.includes(levelKey(stage, i)));
  if (allDone) markStageCompleted(stage);
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
}

/**
 * v2: หัวข้อ 4 (โมเมนต์) และ 6 (งาน) เพิ่มจาก 5 เป็น 7 ด่านย่อย
 * ลำดับเดิม 0..4 → ลำดับใหม่ (ด่านที่เพิ่มใหม่ยังไม่ผ่าน)
 */
export const LAYOUT_V2_MAP: Record<number, number[]> = {
  4: [0, 2, 4, 5, 6],
  6: [0, 1, 3, 5, 6],
};

export function migrateLevelKeysV2(keys: string[]): string[] {
  return keys.map((k) => {
    const [s, l] = k.split("-").map(Number);
    const to = LAYOUT_V2_MAP[s]?.[l];
    return to === undefined ? k : s + "-" + to;
  });
}

/** แทนที่แคชด่านย่อยที่ผ่านด้วยข้อมูลจากเซิร์ฟเวอร์ (ไม่ยิง event) */
export function replaceCompletedLevels(serverKeys: string[]): void {
  if (typeof window === "undefined") return;
  const next = Array.from(new Set(serverKeys.filter((k) => /^[1-9]-\d$/.test(k))));
  try {
    getStore().setItem(LEVEL_KEY, JSON.stringify(next));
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
  if (isTeacherMode() || stageId === 1) return true;
  return completedStages.includes((stageId - 1) as StageId);
}

export function resetProgress(): void {
  if (typeof window === "undefined") return;
  try {
    getStore().removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  try {
    getStore().removeItem(LEVEL_KEY);
  } catch {
    // ignore
  }
  resetQuests();
  resetLevelState();
  resetQuizState();
  clearStars();
  clearBosses();
  bumpRound();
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
    getStore().setItem(STORAGE_KEY, JSON.stringify({ completedStages: next }));
  } catch {
    // ignore
  }
}

const PROFILE_KEY = "motionlab_profile_v1";
export const PROFILE_UPDATED_EVENT = "motionlab:profile-updated";

export interface LocalProfile {
  fullName: string | null;
  authType: "guest" | "google" | null;
  email?: string | null;
}

const EMPTY_PROFILE_JSON = JSON.stringify({ fullName: null, authType: null, email: null });

export function getStoredProfile(): LocalProfile {
  if (typeof window === "undefined") return { fullName: null, authType: null, email: null };
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return { fullName: null, authType: null, email: null };
    const parsed = JSON.parse(raw) as Partial<LocalProfile>;
    return {
      fullName: typeof parsed.fullName === "string" && parsed.fullName.trim() ? parsed.fullName : null,
      authType: parsed.authType === "google" || parsed.authType === "guest" ? parsed.authType : null,
      email: typeof parsed.email === "string" ? parsed.email : null,
    };
  } catch {
    return { fullName: null, authType: null, email: null };
  }
}

export function setStoredProfile(profile: LocalProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(PROFILE_UPDATED_EVENT));
}

function subscribeProfile(cb: () => void) {
  window.addEventListener(PROFILE_UPDATED_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(PROFILE_UPDATED_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useProfile(): LocalProfile {
  const raw = useSyncExternalStore(
    subscribeProfile,
    () => JSON.stringify(getStoredProfile()),
    () => EMPTY_PROFILE_JSON
  );
  return useMemo(() => JSON.parse(raw) as LocalProfile, [raw]);
}

const SWITCH_CANCELLED = "ยกเลิกแล้ว ข้อมูลของผู้เล่นเดิมยังอยู่ในเครื่องนี้";

/**
 * ก่อนเปลี่ยนผู้เล่น: ส่งข้อมูลที่ค้างของผู้เล่นเดิมขึ้นเซิร์ฟเวอร์ให้หมดก่อน
 * ถ้าส่งไม่ได้จะถามผู้เล่น คืน false เมื่อเลือกไม่เปลี่ยน
 */
async function flushBeforeSwitch(): Promise<boolean> {
  if (getPendingOps().length === 0) return true;
  if (await pumpOutbox()) return true;
  return confirmDialog({
    title: "มีข้อมูลที่ยังไม่ได้ส่ง",
    text: "ความคืบหน้าล่าสุดของผู้เล่นเดิมยังส่งขึ้นเซิร์ฟเวอร์ไม่ได้ ถ้าเปลี่ยนผู้เล่นตอนนี้ ข้อมูลส่วนนั้นจะหายถาวร",
    confirmText: "เปลี่ยนผู้เล่นเลย",
    cancelText: "ยังไม่เปลี่ยน",
  });
}

/**
 * สลับรหัสผู้เล่นไปยังอุปกรณ์เดิม (รองรับรหัสสั้น 8 หลัก, UUID หรือลิงก์)
 * โดยดึงความคืบหน้าจากเซิร์ฟเวอร์มาก่อน แล้วค่อยแทนที่ข้อมูลในเครื่อง
 */
export async function switchPlayerAccount(
  input: string
): Promise<{ ok: true; playerId: string; needsName: boolean } | { ok: false; message: string }> {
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

  if (!(await flushBeforeSwitch())) return { ok: false, message: SWITCH_CANCELLED };

  const [snapshot, profile] = await Promise.all([
    fetchPlayerSnapshot(targetPlayerId),
    fetchPlayerProfile(targetPlayerId),
  ]);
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
  replaceStars(snapshot.rewards?.stars);
  replaceBosses(snapshot.rewards?.bosses);
  replaceStreak(snapshot.rewards?.streak);
  setRound(snapshot.round);
  resetLevelState();
  resetQuizState();
  setStoredProfile({
    fullName: profile?.fullName ?? null,
    authType: profile?.authType ?? "guest",
    email: profile?.email ?? null,
  });
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
  return { ok: true, playerId: targetPlayerId, needsName: !profile?.fullName };
}

export async function completeGoogleLogin(
  idToken: string
): Promise<{ ok: true; needsName: boolean } | { ok: false; message: string }> {
  if (!(await flushBeforeSwitch())) return { ok: false, message: SWITCH_CANCELLED };

  const authRes = await loginWithGoogleToken(idToken);
  if (authRes.kind === "rejected") {
    return {
      ok: false,
      message: `การยืนยันบัญชี Google ไม่ถูกต้องหรือหมดอายุ (HTTP ${authRes.status ?? 401})`,
    };
  }
  if (authRes.kind === "failed") {
    return {
      ok: false,
      message: `ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ (${getApiUrl()}) ได้: ${authRes.reason ?? "ไม่ทราบสาเหตุ"}`,
    };
  }

  const { playerId, fullName, email, completedStages, completedLevels, doneQuestIds, stars, bosses, streak } = authRes.data;

  clearOutbox();
  setPlayerId(playerId);
  replaceCompletedStages(completedStages ?? []);
  replaceCompletedLevels(completedLevels ?? []);
  replaceDoneQuests(doneQuestIds ?? []);
  replaceStars(stars);
  replaceBosses(bosses);
  replaceStreak(streak);
  resetLevelState();
  resetQuizState();
  // รอบการสุ่มของบัญชีนี้ (ดึงจากเซิร์ฟเวอร์ ไม่ทิ้งไว้เป็นของบัญชีเดิม)
  void fetchServerProgress().then((p) => {
    if (p && typeof p.round === "number") setRound(p.round);
  });
  setStoredProfile({
    fullName,
    authType: "google",
    email,
  });
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
  return { ok: true, needsName: !fullName };
}

export async function saveFullName(
  fullName: string,
  authType: "guest" | "google"
): Promise<boolean> {
  const trimmed = fullName.trim();
  if (!trimmed) return false;
  getPlayerId(); // ensure playerId exists
  const current = getStoredProfile();
  setStoredProfile({
    fullName: trimmed,
    authType,
    email: current.email ?? null,
  });
  return savePlayerProfile(trimmed, authType);
}

/** เริ่มเล่นแบบ Guest ใหม่บนเครื่อง คืน false เมื่อผู้เล่นเลือกไม่เปลี่ยน */
export async function startFreshGuest(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (!(await flushBeforeSwitch())) return false;
  const newId = crypto.randomUUID();
  clearOutbox();
  setPlayerId(newId);
  replaceCompletedStages([]);
  replaceCompletedLevels([]);
  replaceDoneQuests([]);
  clearStars();
  clearBosses();
  replaceStreak(null);
  setRound(0);
  resetLevelState();
  resetQuizState();
  setStoredProfile({ fullName: null, authType: "guest", email: null });
  window.dispatchEvent(new CustomEvent(PROGRESS_UPDATED_EVENT));
  return true;
}
