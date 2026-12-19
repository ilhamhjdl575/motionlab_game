import React from "react";
import Link from "next/link";
import { MotionLabLogo } from "@/app/components/MotionLabLogo";

interface GameHeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function GameHeader({
  title = "MotionLab Basic: ห้องทดลองแรงและการเคลื่อนที่ (ม.ต้น)",
  subtitle = "สื่อการเรียนรู้เชิงโต้ตอบ แรง การเคลื่อนที่ แรงเสียดทาน โมเมนต์ ความดัน และงาน",
  actions,
}: GameHeaderProps) {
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
    </header>
  );
}
