"use client";

import { useSyncExternalStore } from "react";
import { getStore } from "@/app/lib/teacherMode";
import type { StageId } from "@/app/lib/stages";
import { saveStars } from "@/app/lib/api";
import { BOSS_EVENT, getBossXp } from "@/app/lib/bossStore";

/** ดาว (1–3) ต่อด่านย่อย เก็บคะแนนดีที่สุด — เก็บในเครื่องเท่านั้น (ไม่ซิงก์เซิร์ฟเวอร์) */
const KEY = "motionlab_stars_v1";
export const STARS_EVENT = "motionlab:stars-updated";

export const XP_PER_STAR = 10;
export const XP_PER_LEVEL = 50;

export function calcStars(score: number, total: number): 1 | 2 | 3 {
  if (score >= total) return 3;
  if (score >= total - 1) return 2;
  return 1;
}

function read(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const raw = getStore().getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

const k = (stage: StageId, level: number) => `${stage}-${level}`;

/** บันทึกดาวถ้าดีกว่าเดิม คืนค่าดาวที่ดีที่สุด */
export function recordStars(stage: StageId, level: number, stars: number): number {
  const all = read();
  const best = Math.max(all[k(stage, level)] ?? 0, stars);
  all[k(stage, level)] = best;
  try {
    getStore().setItem(KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(STARS_EVENT));
  saveStars(stage, level, best);
  return best;
}

function write(all: Record<string, number>): void {
  try {
    getStore().setItem(KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(STARS_EVENT));
}

/** แทนที่ดาวในเครื่องด้วยของเซิร์ฟเวอร์ (ใช้ตอนสลับบัญชี/เครื่อง) */
export function replaceStars(server: Record<string, number> | null | undefined): void {
  if (typeof window === "undefined") return;
  write({ ...(server ?? {}) });
}

export function clearStars(): void {
  if (typeof window === "undefined") return;
  try {
    getStore().removeItem(KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(STARS_EVENT));
}

/**
 * ผสานดาว: เก็บค่าที่ดีกว่าของสองฝั่ง แล้วส่งขึ้นเซิร์ฟเวอร์เฉพาะด่านที่ในเครื่องดีกว่า
 * (ดาวเดิมที่เก็บในเครื่องก่อนมีระบบซิงก์ จึงถูกอัปโหลดตอนซิงก์ครั้งแรก)
 */
export function mergeStars(server: Record<string, number>): void {
  if (typeof window === "undefined") return;
  const local = read();
  const merged: Record<string, number> = { ...server };
  for (const [key, n] of Object.entries(local)) {
    if (n > (server[key] ?? 0)) {
      merged[key] = n;
      const [s, l] = key.split("-").map(Number);
      if (Number.isInteger(s) && Number.isInteger(l)) saveStars(s, l, n);
    }
  }
  if (JSON.stringify(merged) !== JSON.stringify(local)) write(merged);
}

export function getStars(stage: StageId, level: number): number {
  return read()[k(stage, level)] ?? 0;
}

export function getXp(): number {
  return Object.values(read()).reduce((s, n) => s + n * XP_PER_STAR, 0) + getBossXp();
}

export function playerLevel(xp: number): { level: number; into: number; need: number } {
  return { level: Math.floor(xp / XP_PER_LEVEL) + 1, into: xp % XP_PER_LEVEL, need: XP_PER_LEVEL };
}

function subscribe(cb: () => void) {
  window.addEventListener(STARS_EVENT, cb);
  window.addEventListener(BOSS_EVENT, cb);
  window.addEventListener("motionlab:teacher-mode", cb);
  return () => {
    window.removeEventListener(STARS_EVENT, cb);
    window.removeEventListener(BOSS_EVENT, cb);
    window.removeEventListener("motionlab:teacher-mode", cb);
  };
}

/** ค่าเป็น string เพื่อให้ useSyncExternalStore เทียบเท่ากันได้ */
export function useStarsRaw(): string {
  // รวม XP ของบอสไว้ในค่าเดียวกัน เพื่อให้ re-render เมื่อบอสเปลี่ยน
  return useSyncExternalStore(subscribe, () => JSON.stringify({ s: read(), b: getBossXp() }), () => '{"s":{},"b":0}');
}

export function useStars(): { starsOf: (stage: StageId, level: number) => number; xp: number } {
  const raw = useStarsRaw();
  const { s: all, b } = JSON.parse(raw) as { s: Record<string, number>; b: number };
  return {
    starsOf: (st, l) => all[k(st, l)] ?? 0,
    xp: Object.values(all).reduce((a, n) => a + n * XP_PER_STAR, 0) + b,
  };
}
