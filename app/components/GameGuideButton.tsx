"use client";

import React, { useState } from "react";
import { BookOpen, Brain, FlaskConical, Target, X } from "lucide-react";

const GUIDE_STEPS = [
  {
    icon: Target,
    title: "1. เลือกหัวข้อและด่านตามลำดับ",
    desc: "กดปุ่ม \"เริ่มเกม\" เพื่อเข้าสู่หน้าเลือกหัวข้อบทเรียน โดยระบบจะเปิดให้เล่นทีละด่านจากง่ายไปยาก",
  },
  {
    icon: FlaskConical,
    title: "2. ทดลองและทำภารกิจ (Quest)",
    desc: "ปรับค่าตัวแปรในห้องทดลองจำลอง (แรง มวล ทิศทาง หรือการเคลื่อนที่) เพื่อพิชิตภารกิจในกระดาน Quest ให้ครบ",
  },
  {
    icon: Brain,
    title: "3. ตอบคำถาม Quick-Check เพื่อปลดล็อก",
    desc: "เมื่อทำภารกิจครบแล้ว กดไปทำแบบทดสอบท้ายด่านและตอบให้ถูกต้องเพื่อปลดล็อกด่านถัดไป",
  },
];

export function GameGuideButton() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="btn-guide-game"
        onClick={() => setOpen(true)}
      >
        <span><BookOpen className="ic" /></span>
        <span>แนะนำเกม</span>
      </button>

      {open && (
        <div
          className="modal-backdrop open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <div className="modal-dialog" style={{ maxWidth: "560px" }}>
            <div className="modal-header">
              <div>
                <h2 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
                  <BookOpen className="ic" /> แนะนำเกม MotionLab Basic
                </h2>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  วิธีเล่นและกติกาการผ่านด่านในห้องทดลองฟิสิกส์
                </div>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => setOpen(false)}
                aria-label="ปิด"
              >
                <X className="ic" />
              </button>
            </div>

            <div style={{ display: "grid", gap: "12px" }}>
              {GUIDE_STEPS.map((step) => (
                <div
                  key={step.title}
                  style={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "flex-start",
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "12px",
                    padding: "12px 14px",
                  }}
                >
                  <span style={{ fontSize: "1.5rem", lineHeight: 1.2 }}>
                    <step.icon className="ic" />
                  </span>
                  <div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: "0.92rem",
                        color: "var(--text-primary)",
                        marginBottom: "3px",
                      }}
                    >
                      {step.title}
                    </div>
                    <div
                      style={{
                        fontSize: "0.83rem",
                        color: "var(--text-secondary)",
                        lineHeight: 1.5,
                      }}
                    >
                      {step.desc}
                    </div>
                  </div>
                </div>
              ))}

              <div style={{ textAlign: "right", marginTop: "6px" }}>
                <button
                  type="button"
                  className="btn btn-slate"
                  onClick={() => setOpen(false)}
                >
                  เข้าใจแล้ว
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
