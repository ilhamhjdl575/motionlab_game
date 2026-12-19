import React from "react";
import { MotionLabLogo } from "@/app/components/MotionLabLogo";

export function GameFooter() {
  return (
    <footer
      className="app-footer"
      style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", flexWrap: "wrap" }}
    >
      <MotionLabLogo size={18} />
      <span>
        MotionLab Basic • สื่อการเรียนรู้เชิงโต้ตอบรายวิชาวิทยาศาสตร์ (ฟิสิกส์
        ม.ต้น) เรื่อง แรงและการเคลื่อนที่เบื้องต้น
      </span>
    </footer>
  );
}
