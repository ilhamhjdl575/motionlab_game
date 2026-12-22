"use client";

import { useSyncExternalStore } from "react";
import { getStore } from "@/app/lib/teacherMode";
import { STARS_EVENT } from "@/app/lib/stars";
import { saveStreak } from "@/app/lib/api";

/** streak = จำนวนวันติดต่อกันที่ผ่านแบบทดสอบอย่างน้อย 1 ด่าน (เก็บในเครื่อง) */
const KEY = "motionlab_streak_v1";

interface Streak {
  last: string; // YYYY-MM-DD (เวลาท้องถิ่น)
  count: number;
}

const dayStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function read(): Streak | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = getStore().getItem(KEY);
    return raw ? (JSON.parse(raw) as Streak) : null;
  } catch {
    return null;
  }
}

export function touchStreak(): void {
  const now = new Date();
  const today = dayStr(now);
  const s = read();
  if (s?.last === today) return;
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  const count = s && s.last === dayStr(y) ? s.count + 1 : 1;
  try {
    getStore().setItem(KEY, JSON.stringify({ last: today, count }));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(STARS_EVENT));
  saveStreak(today, count);
}

function writeStreak(s: Streak | null): void {
  try {
    if (s) getStore().setItem(KEY, JSON.stringify(s));
    else getStore().removeItem(KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(STARS_EVENT));
}

/** แทนที่ streak ในเครื่องด้วยของเซิร์ฟเวอร์ (ใช้ตอนสลับบัญชี/เครื่อง) */
export function replaceStreak(server: Streak | null | undefined): void {
  if (typeof window === "undefined") return;
  writeStreak(server ?? null);
}

/** ผสาน streak: ใช้ฝั่งที่เล่นล่าสุด (วันที่ใหม่กว่า) ถ้าในเครื่องใหม่กว่าจะส่งขึ้นเซิร์ฟเวอร์ */
export function mergeStreak(server: Streak | null | undefined): void {
  if (typeof window === "undefined") return;
  const local = read();
  if (local && (!server || local.last > server.last)) {
    saveStreak(local.last, local.count);
  } else if (server && (!local || server.last > local.last)) {
    writeStreak(server);
  }
}

function current(): number {
  const s = read();
  if (!s) return 0;
  const now = new Date();
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  // ขาดไปเกิน 1 วัน = streak หมด
  return s.last === dayStr(now) || s.last === dayStr(y) ? s.count : 0;
}

function subscribe(cb: () => void) {
  window.addEventListener(STARS_EVENT, cb);
  window.addEventListener("motionlab:teacher-mode", cb);
  return () => {
    window.removeEventListener(STARS_EVENT, cb);
    window.removeEventListener("motionlab:teacher-mode", cb);
  };
}

export function useStreak(): number {
  return useSyncExternalStore(subscribe, current, () => 0);
}
