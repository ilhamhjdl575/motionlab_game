"use client";

import React from "react";
import Link from "next/link";
import { setTeacherMode } from "@/app/lib/teacherMode";
import { useTeacherMode } from "@/app/lib/useTeacherMode";
import { MotionLabLogo } from "@/app/components/MotionLabLogo";

interface GameHeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function GameHeader({
  title = "MotionLab Basic: ห้องทดลองแรงในชีวิตประจำวัน (ม.ต้น)",
  subtitle = "สื่อการเรียนรู้เชิงโต้ตอบ แรง การเคลื่อนที่ แรงเสียดทาน โมเมนต์ ความดัน และงาน",
  actions,
}: GameHeaderProps) {
  const teacher = useTeacherMode();
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="brand-group">
          <Link
            href="/"
            className="brand-icon"
            style={{ textDecoration: "none", padding: "4px" }}
            title="กลับหน้าแรก"
          >
            <MotionLabLogo size={32} />
          </Link>
          <div>
            <div className="brand-title">{title}</div>
            <div className="brand-subtitle">{subtitle}</div>
          </div>
        </div>

        {actions && <div className="header-actions">{actions}</div>}
      </div>
      {teacher && (
        <div
          style={{
            background: "#fef3c7",
            color: "#92400e",
            fontSize: "0.8rem",
            fontWeight: 700,
            padding: "6px 16px",
            display: "flex",
            gap: "12px",
            alignItems: "center",
            justifyContent: "center",
            flexWrap: "wrap",
          }}
        >
          <span>โหมดครู: เปิดทุกหัวข้อและทุกด่าน · ไม่บันทึกผลของนักเรียน</span>
          <button
            type="button"
            onClick={() => setTeacherMode(false)}
            className="btn btn-slate"
            style={{ padding: "2px 10px", fontSize: "0.75rem" }}
          >
            ออกจากโหมดครู
          </button>
        </div>
      )}
    </header>
  );
}
