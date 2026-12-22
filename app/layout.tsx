import type { Metadata } from "next";
import { Mali, Prompt } from "next/font/google";
import "./globals.css";

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-prompt",
  display: "swap",
});
const mali = Mali({
  subsets: ["thai", "latin"],
  weight: ["600", "700"],
  variable: "--font-mali",
  display: "swap",
});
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
    <html lang="th" className={`${prompt.variable} ${mali.variable}`} suppressHydrationWarning>
      <body>
        <ProgressSync />
        {children}
        <ApiStatusBadge />
        <Notifier />
      </body>
    </html>
  );
}
