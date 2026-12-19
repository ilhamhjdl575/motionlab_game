"use client";
// hook ของกุญแจชุดสุ่ม แยกไฟล์เพื่อไม่ให้ variant.ts (ที่ server component นำเข้าผ่าน quests.ts) ผูกกับ React
import { useSyncExternalStore } from "react";
import { PLAYER_CHANGED_EVENT } from "@/app/lib/api";
import { VARIANT_CHANGED_EVENT, getVariantKey } from "@/app/lib/variant";

function subscribe(cb: () => void) {
  window.addEventListener(VARIANT_CHANGED_EVENT, cb);
  window.addEventListener(PLAYER_CHANGED_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(VARIANT_CHANGED_EVENT, cb);
    window.removeEventListener(PLAYER_CHANGED_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/**
 * กุญแจชุดสุ่มแบบ reactive: ระหว่าง render ฝั่งเซิร์ฟเวอร์/hydrate คืน "" (ยังไม่พร้อม)
 * ให้ component แสดงข้อมูลที่สุ่มเมื่อกุญแจไม่ว่างเท่านั้น เพื่อไม่ให้ HTML ไม่ตรงกันตอน hydrate
 */
export function useVariantKey(): string {
  return useSyncExternalStore(subscribe, getVariantKey, () => "");
}
