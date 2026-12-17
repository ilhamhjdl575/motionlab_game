// =========================================================================
// ระบบหน้าต่างสรุปกฎฟิสิกส์ (Law Reference Modal)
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
