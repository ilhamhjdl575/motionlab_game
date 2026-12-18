"use client";

import { useSyncExternalStore } from "react";
import { getApiStatus, subscribeApiStatus } from "@/app/lib/api";

/** ป้ายสถานะการเชื่อมต่อเซิร์ฟเวอร์ (แจ้งอย่างเดียว ไม่บล็อกการเล่น) */
export function ApiStatusBadge() {
  const status = useSyncExternalStore(subscribeApiStatus, getApiStatus, () => "checking" as const);

  const info = {
    checking: { dot: "🔄", text: "กำลังตรวจสอบเซิร์ฟเวอร์...", cls: "checking" },
    online: { dot: "🟢", text: "เชื่อมต่อเซิร์ฟเวอร์แล้ว", cls: "online" },
    offline: {
      dot: "🟡",
      text: "ออฟไลน์ — บันทึกในเครื่องก่อน จะซิงก์เมื่อเซิร์ฟเวอร์กลับมา",
      cls: "offline",
    },
  }[status];

  return (
    <div className={`api-status-badge ${info.cls}`} role="status" aria-live="polite" title={info.text}>
      <span>{info.dot}</span>
      <span className="api-status-text">{info.text}</span>
    </div>
  );
}
