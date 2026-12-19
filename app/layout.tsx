import type { Metadata } from "next";
import "./globals.css";
import { ProgressSync } from "@/app/components/ProgressSync";
import { Notifier } from "@/app/components/Notifier";
import { ApiStatusBadge } from "@/app/components/ApiStatusBadge";

export const metadata: Metadata = {
  title: "MotionLab Basic — ห้องทดลองแรงในชีวิตประจำวัน (ม.ต้น)",
  description:
    "สื่อการเรียนรู้เชิงโต้ตอบ แรง แรงเสียดทาน ความดัน โมเมนต์ การเคลื่อนที่ และงาน",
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
        <ApiStatusBadge />
        <Notifier />
      </body>
    </html>
  );
}
