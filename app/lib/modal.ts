// =========================================================================
// ระบบหน้าต่างสิ่งที่ต้องรู้ในแต่ละหัวข้อและด่านย่อย (Stage & Level Guide Modal)
// =========================================================================
import type React from "react";

export function openLawModal(): void {
  document.getElementById("law-modal")?.classList.add("open");
}

export function closeLawModal(): void {
  document.getElementById("law-modal")?.classList.remove("open");
}

export function closeModalOnBackdrop(e: React.MouseEvent<HTMLDivElement>): void {
  if ((e.target as HTMLElement).id === "law-modal") {
    closeLawModal();
  }
}
