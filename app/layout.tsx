import type { Metadata } from "next";
import "./globals.css";
import { ProgressSync } from "@/app/components/ProgressSync";

export const metadata: Metadata = {
  title: "MotionLab Basic — ห้องทดลองแรงและการเคลื่อนที่ (ม.ต้น)",
  description:
    "สื่อการเรียนรู้เชิงโต้ตอบ บูรณาการกฎการเคลื่อนที่ของนิวตันทั้ง 3 ข้อ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <body>
        <ProgressSync />
        {children}
      </body>
    </html>
  );
}
