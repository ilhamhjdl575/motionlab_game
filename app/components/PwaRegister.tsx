"use client";

import { useEffect } from "react";
import { notify } from "@/app/lib/notify";

const READY_KEY = "motionlab-offline-ready";

/** ลงทะเบียน service worker (เฉพาะ build จริง) และบอกผู้เล่นเมื่อเก็บแอปลงเครื่องครบแล้ว */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        // ขอให้เบราว์เซอร์ไม่ลบข้อมูลทิ้งเองตอนพื้นที่เต็ม (ทั้งแอปและความคืบหน้า)
        navigator.storage?.persist?.().catch(() => {});
        if (window.localStorage.getItem(READY_KEY)) return;
        window.localStorage.setItem(READY_KEY, "1");
        notify.success("บันทึกแอปลงเครื่องแล้ว ครั้งต่อไปเปิดเล่นได้แม้ไม่มีเน็ต", { autoClose: 6000 });
      })
      .catch(() => {});
  }, []);
  return null;
}
