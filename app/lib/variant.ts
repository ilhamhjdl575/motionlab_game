// =========================================================================
// ตัวสุ่มที่ "คงที่ต่อผู้เล่น": ผู้เล่นคนเดิมได้ตัวเลข/ข้อสอบชุดเดิมเสมอ (รีเฟรช/ย้ายเครื่องก็เหมือนเดิม)
// แต่ผู้เล่นต่างคนได้ชุดต่างกัน และเมื่อกดรีเซ็ตความคืบหน้าจะได้ชุดใหม่ (รอบใหม่)
// seed = hash(playerId, รอบ, ...ส่วนอื่น ๆ)
// =========================================================================
import { getPlayerId } from "@/app/lib/api";

const ROUND_KEY = "motionlab_round_v1";
export const VARIANT_CHANGED_EVENT = "motionlab:variant-changed";

/** FNV-1a 32-bit ของข้อความที่ต่อกันจากทุกส่วน */
export function hashSeed(...parts: (string | number)[]): number {
  const s = parts.join("|");
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** PRNG แบบ mulberry32 คืนค่า [0, 1) */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = () => number;

export function pick<T>(rng: Rng, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** เลือก n ตัวไม่ซ้ำ (ลำดับตามการสุ่ม) */
export function sample<T>(rng: Rng, arr: readonly T[], n: number): T[] {
  return shuffle(rng, arr).slice(0, Math.min(n, arr.length));
}

/** รอบของการเล่น (เพิ่มทุกครั้งที่รีเซ็ตความคืบหน้า) */
export function getRound(): number {
  if (typeof window === "undefined") return 0;
  try {
    const n = Number(window.localStorage.getItem(ROUND_KEY) ?? "0");
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

/** ตั้งรอบตามที่เซิร์ฟเวอร์เก็บไว้ (ใช้ตอนซิงก์/สลับบัญชี ให้ทุกเครื่องของผู้เล่นคนเดียวกันได้ชุดเดียวกัน) */
export function setRound(n: number): void {
  if (typeof window === "undefined" || !Number.isFinite(n) || n < 0) return;
  if (getRound() === Math.floor(n)) return;
  try {
    window.localStorage.setItem(ROUND_KEY, String(Math.floor(n)));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(VARIANT_CHANGED_EVENT));
}

export function bumpRound(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ROUND_KEY, String(getRound() + 1));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(VARIANT_CHANGED_EVENT));
}

/** กุญแจของชุดสุ่มปัจจุบัน ("" = ยังไม่พร้อม เช่นระหว่าง render ฝั่งเซิร์ฟเวอร์) */
export function getVariantKey(): string {
  if (typeof window === "undefined") return "";
  const id = getPlayerId();
  return id ? id + ":" + getRound() : "";
}

/** ตัวสุ่มของส่วนที่ระบุ ภายใต้ผู้เล่นและรอบปัจจุบัน */
export function variantRng(...parts: (string | number)[]): Rng {
  return mulberry32(hashSeed(getVariantKey(), ...parts));
}
