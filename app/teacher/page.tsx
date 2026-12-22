"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { verifyTeacherPin } from "@/app/lib/api";
import { setTeacherMode } from "@/app/lib/teacherMode";
import { useTeacherMode } from "@/app/lib/useTeacherMode";
import { GameHeader } from "@/app/components/GameHeader";

/** หน้าเข้าโหมดครู: ไม่มีลิงก์จากหน้าใดไปที่นี่ ต้องพิมพ์ URL เอง และต้องผ่านรหัสครูที่ตรวจโดย API */
export default function TeacherPage() {
  const router = useRouter();
  const active = useTeacherMode();
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim() || busy) return;
    setBusy(true);
    setMsg("");
    const r = await verifyTeacherPin(pin.trim());
    setBusy(false);
    if (r === "ok") {
      setTeacherMode(true);
      router.replace("/select");
    } else if (r === "wrong") setMsg("รหัสไม่ถูกต้อง");
    else if (r === "disabled") setMsg("ยังไม่ได้เปิดใช้โหมดครูที่เซิร์ฟเวอร์ (ตั้งค่า TEACHER_PIN)");
    else setMsg("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
  };

  return (
    <div className="game-shell">
      <GameHeader title="MotionLab — โหมดครู" subtitle="สำหรับครูเท่านั้น" />
      <main className="select-main">
        <div className="card" style={{ maxWidth: 420, margin: "40px auto", padding: 28 }}>
          {active ? (
            <div style={{ display: "grid", gap: 12 }}>
              <p style={{ fontWeight: 700 }}>คุณอยู่ในโหมดครูแล้ว</p>
              <button className="btn btn-slate" onClick={() => router.push("/select")}>ไปหน้าเลือกหัวข้อ</button>
              <button className="btn btn-slate" onClick={() => setTeacherMode(false)}>ออกจากโหมดครู</button>
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: "grid", gap: 12 }}>
              <label htmlFor="pin" style={{ fontWeight: 700 }}>รหัสครู</label>
              <input
                id="pin"
                type="password"
                autoComplete="off"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                style={{ padding: "8px 10px", border: "1px solid var(--border-color)", borderRadius: 8 }}
              />
              {msg && <div style={{ color: "var(--text-red-dark)", fontSize: "0.85rem" }}>{msg}</div>}
              <button type="submit" disabled={busy} className="btn btn-slate">
                {busy ? "กำลังตรวจสอบ..." : "เข้าสู่โหมดครู"}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
