import { getStore } from "@/app/lib/teacherMode";
// =========================================================================
// สถานะของด่านย่อยที่ไม่ใช่ "ติ๊กอัตโนมัติ": โจทย์คำนวณที่ตอบถูกแล้ว และแถวในตารางบันทึกผล
// เก็บใน localStorage (ล้างพร้อมรีเซ็ตความคืบหน้า)
// =========================================================================
export interface LevelRow {
  cells: string[];
  /** ค่าที่ใช้แยกว่าเป็นเงื่อนไขการทดลองคนละแบบ (เช่น ชื่อพื้นผิว, มวล) */
  key: string;
}

export interface LevelState {
  calc: string[];
  rows: Record<string, LevelRow[]>;
}

const STORAGE_KEY = "motionlab_levels_v1";
export const LEVELS_UPDATED_EVENT = "motionlab:levels-updated";

export const EMPTY_STATE: LevelState = { calc: [], rows: {} };
export const NO_ROWS: LevelRow[] = [];

let cache: { raw: string | null; state: LevelState } | null = null;

export function getLevelState(): LevelState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = getStore().getItem(STORAGE_KEY);
    if (cache && cache.raw === raw) return cache.state;
    const parsed = raw ? (JSON.parse(raw) as Partial<LevelState>) : {};
    const state: LevelState = {
      calc: Array.isArray(parsed.calc)
        ? parsed.calc.filter((x): x is string => typeof x === "string")
        : [],
      rows: parsed.rows && typeof parsed.rows === "object" ? parsed.rows : {},
    };
    cache = { raw, state };
    return state;
  } catch {
    return EMPTY_STATE;
  }
}

function write(state: LevelState): void {
  try {
    getStore().setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(LEVELS_UPDATED_EVENT));
}

export function isCalcSolved(questId: string): boolean {
  return getLevelState().calc.includes(questId);
}

export function markCalcSolved(questId: string): void {
  if (typeof window === "undefined") return;
  const s = getLevelState();
  if (s.calc.includes(questId)) return;
  write({ ...s, calc: [...s.calc, questId] });
}

/** key = "หัวข้อ-ด่านย่อย" เช่น "2-5" (แต่ละด่านย่อยมีตารางของตัวเอง) */
export function setRows(key: string, rows: LevelRow[]): void {
  if (typeof window === "undefined") return;
  const s = getLevelState();
  write({ ...s, rows: { ...s.rows, [key]: rows } });
}

/** ย้ายตารางบันทึกผลของหัวข้อที่เพิ่มด่านย่อย (map: หัวข้อ → ลำดับเดิม → ลำดับใหม่) */
export function remapRows(map: Record<number, number[]>): void {
  if (typeof window === "undefined") return;
  const s = getLevelState();
  const rows: Record<string, LevelRow[]> = {};
  for (const [k, v] of Object.entries(s.rows)) {
    const [st, lv] = k.split("-").map(Number);
    const to = map[st]?.[lv];
    if (map[st] && to === undefined) continue;
    rows[map[st] ? st + "-" + to : k] = v;
  }
  write({ ...s, rows });
}

export function resetLevelState(): void {
  if (typeof window === "undefined") return;
  try {
    getStore().removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(LEVELS_UPDATED_EVENT));
}

export function subscribeLevelState(cb: () => void) {
  window.addEventListener(LEVELS_UPDATED_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(LEVELS_UPDATED_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
