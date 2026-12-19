"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { Loader2 } from "lucide-react";
import { notify } from "@/app/lib/notify";
import { getApiStatus, subscribeApiStatus } from "@/app/lib/api";

/** ป้ายสถานะการเชื่อมต่อเซิร์ฟเวอร์ (แจ้งอย่างเดียว ไม่บล็อกการเล่น) */
export function ApiStatusBadge() {
  const status = useSyncExternalStore(subscribeApiStatus, getApiStatus, () => "checking" as const);

  const prev = useRef<string | null>(null);
  useEffect(() => {
    const last = prev.current;
    if (status === "checking") return;
    prev.current = status;
    if (last === null) {
      // ครั้งแรกที่รู้สถานะ: แจ้งเฉพาะกรณีออฟไลน์
      if (status === "offline") notify.warn("เซิร์ฟเวอร์ออฟไลน์ — บันทึกในเครื่องก่อน จะซิงก์เมื่อกลับมา");
      return;
    }
    if (last === status) return;
    if (status === "offline") notify.warn("เซิร์ฟเวอร์ออฟไลน์ — บันทึกในเครื่องก่อน จะซิงก์เมื่อกลับมา");
    else notify.success("กลับมาออนไลน์แล้ว กำลังซิงก์ความคืบหน้า");
  }, [status]);

  const info = {
    checking: { dot: <Loader2 className="ic ic-spin" />, text: "กำลังตรวจสอบเซิร์ฟเวอร์...", cls: "checking" },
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
