"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  // ปิดเมนูมือถือเมื่อกด Escape หรือขยายหน้าจอเป็นโหมดเดสก์ท็อป
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 768) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  const handleDrawerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    // ปิดเมนูอัตโนมัติเมื่อกดลิงก์นำทางหรือปุ่มเปิดคู่มือ (แต่ไม่ปิดเมื่อกดปุ่มเปิด/ปิดเสียง)
    if (target?.closest("a, .btn-law-guide")) {
      setMenuOpen(false);
    }
  };

  return (
    <>
      <header className="app-header" ref={headerRef}>
        <div className="header-container">
          <div className="brand-group">
            <Link
              href="/"
              className="brand-icon"
              title="กลับหน้าแรก"
              aria-label="กลับหน้าแรก MotionLab"
            >
              <MotionLabLogo size={32} />
            </Link>
            <div className="brand-text">
              <div className="brand-title" title={title}>{title}</div>
              {subtitle && (
                <div className="brand-subtitle" title={subtitle}>{subtitle}</div>
              )}
            </div>
          </div>

          {actions && (
            <>
              <nav className="header-actions desktop-actions" aria-label="เมนูหลัก">
                {actions}
              </nav>

              <button
                type="button"
                className={`header-menu-toggle${menuOpen ? " open" : ""}`}
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-controls="header-mobile-drawer"
                aria-label={menuOpen ? "ปิดเมนู" : "เปิดเมนู"}
              >
                {menuOpen ? <X className="ic" /> : <Menu className="ic" />}
                <span>{menuOpen ? "ปิด" : "เมนู"}</span>
              </button>
            </>
          )}
        </div>

        {actions && menuOpen && (
          <div
            id="header-mobile-drawer"
            className="header-mobile-drawer"
            onClick={handleDrawerClick}
            role="navigation"
            aria-label="เมนูนำทางมือถือ"
          >
            {subtitle && <div className="mobile-drawer-sub">{subtitle}</div>}
            <div className="mobile-drawer-actions">{actions}</div>
          </div>
        )}

        {teacher && (
          <div className="teacher-mode-bar">
            <span>โหมดครู: เปิดทุกหัวข้อและทุกด่าน · ไม่บันทึกผลของนักเรียน</span>
            <button
              type="button"
              onClick={() => setTeacherMode(false)}
              className="btn btn-slate teacher-exit-btn"
            >
              ออกจากโหมดครู
            </button>
          </div>
        )}
      </header>

      {actions && menuOpen && (
        <div
          className="header-mobile-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}
    </>
  );
}
