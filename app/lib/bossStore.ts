"use client";

import { useSyncExternalStore } from "react";
import { getStore, isTeacherMode } from "@/app/lib/teacherMode";
import { saveBoss } from "@/app/lib/api";

/** ด่านบอส: id "1".."6" = บอสของหัวข้อ, "final" = บอสรวมทุกหัวข้อ */
export type BossId = "1" | "2" | "3" | "4" | "5" | "6" | "final";
export const BOSS_IDS: BossId[] = ["1", "2", "3", "4", "5", "6", "final"];
export const TOPIC_BOSS_IDS: BossId[] = ["1", "2", "3", "4", "5", "6"];

export const BOSS_XP = 30;
export const FINAL_BOSS_XP = 100;

const KEY = "motionlab_boss_v1";
export const BOSS_EVENT = "motionlab:boss-updated";

interface Stored {
  defeated: string[];
  /** จำนวนขั้นที่ผ่านแล้วของบอสที่ยังไม่ปราบ (ปิดหน้าแล้วไม่หาย) */
  step: Record<string, number>;
}

const isBossId = (x: unknown): x is BossId => typeof x === "string" && (BOSS_IDS as string[]).includes(x);

function read(): Stored {
  if (typeof window === "undefined") return { defeated: [], step: {} };
  try {
    const p = JSON.parse(getStore().getItem(KEY) ?? "{}") as Partial<Stored>;
    return {
      defeated: Array.isArray(p.defeated) ? p.defeated.filter(isBossId) : [],
      step: p.step && typeof p.step === "object" ? p.step : {},
    };
  } catch {
    return { defeated: [], step: {} };
  }
}

function write(s: Stored): void {
  try {
    getStore().setItem(KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(BOSS_EVENT));
}

export function getDefeatedBosses(): BossId[] {
  return read().defeated as BossId[];
}

export function isBossDefeated(id: BossId): boolean {
  return read().defeated.includes(id);
}

export function getBossStep(id: BossId): number {
  return read().step[id] ?? 0;
}

export function setBossStep(id: BossId, n: number): void {
  const s = read();
  s.step[id] = n;
  write(s);
}

/** บันทึกว่าปราบบอสแล้ว (ส่งขึ้นเซิร์ฟเวอร์ด้วย) */
export function recordBossDefeat(id: BossId): void {
  const s = read();
  if (!s.defeated.includes(id)) s.defeated.push(id);
  delete s.step[id];
  write(s);
  saveBoss(id);
}

export function replaceBosses(ids: string[] | null | undefined): void {
  if (typeof window === "undefined") return;
  write({ defeated: (ids ?? []).filter(isBossId), step: {} });
}

export function clearBosses(): void {
  if (typeof window === "undefined") return;
  try {
    getStore().removeItem(KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(BOSS_EVENT));
}

/** ผสาน: รวมบอสที่ปราบแล้วของสองฝั่ง และส่งขึ้นเซิร์ฟเวอร์เฉพาะที่เซิร์ฟเวอร์ยังไม่มี */
export function mergeBosses(server: string[]): void {
  if (typeof window === "undefined") return;
  const s = read();
  const merged = new Set<string>(server.filter(isBossId));
  let changed = false;
  for (const id of s.defeated) {
    if (!merged.has(id)) {
      merged.add(id);
      saveBoss(id);
    }
  }
  for (const id of merged) if (!s.defeated.includes(id)) changed = true;
  if (changed) write({ ...s, defeated: [...merged].filter(isBossId) });
}

export function getBossXp(): number {
  const d = read().defeated;
  return d.reduce((n, id) => n + (id === "final" ? FINAL_BOSS_XP : BOSS_XP), 0);
}

function subscribe(cb: () => void) {
  window.addEventListener(BOSS_EVENT, cb);
  window.addEventListener("motionlab:teacher-mode", cb);
  return () => {
    window.removeEventListener(BOSS_EVENT, cb);
    window.removeEventListener("motionlab:teacher-mode", cb);
  };
}

const snapshot = () => JSON.stringify(read().defeated);

/** รายการบอสที่ปราบแล้วแบบ reactive */
export function useDefeatedBosses(): BossId[] {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  return JSON.parse(raw) as BossId[];
}

/** บอสหัวข้อ n เปิดได้เมื่อผ่านครบทุกด่านย่อยของหัวข้อนั้น (โหมดครูเปิดทั้งหมด) · บอสรวมเปิดเมื่อปราบครบ 6 */
export function isBossUnlockedFor(id: BossId, allLevelsDone: (stage: number) => boolean, defeated: BossId[]): boolean {
  if (isTeacherMode()) return true;
  if (id === "final") return TOPIC_BOSS_IDS.every((b) => defeated.includes(b));
  return allLevelsDone(Number(id));
}
