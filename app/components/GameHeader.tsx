import React from "react";
import Link from "next/link";

interface GameHeaderProps {
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

export function GameHeader({
  title = "MotionLab Basic: ห้องทดลองแรงและการเคลื่อนที่ (ม.ต้น)",
  subtitle = "สื่อการเรียนรู้เชิงโต้ตอบ แรง แรงเสียดทาน ความดัน โมเมนต์ การเคลื่อนที่ และงาน",
  actions,
}: GameHeaderProps) {
  return (
    <header className="app-header">
      <div className="header-container">
        <div className="brand-group">
          <Link
            href="/"
            className="brand-icon"
            style={{ textDecoration: "none" }}
            title="กลับหน้าแรก"
          >
            ⚡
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
