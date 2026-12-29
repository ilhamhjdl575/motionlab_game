import type { Metadata, Viewport } from "next";
import { Mali, Prompt } from "next/font/google";
import "./globals.css";
import "./dark.css";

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
import { ThemeToggle } from "@/app/components/ThemeToggle";
import { ApiStatusBadge } from "@/app/components/ApiStatusBadge";
import { PwaRegister } from "@/app/components/PwaRegister";

export const metadata: Metadata = {
  title: "MotionLab Basic — ห้องทดลองแรงในชีวิตประจำวัน (ม.ต้น)",
  description:
    "สื่อการเรียนรู้เชิงโต้ตอบ แรง แรงเสียดทาน ความดัน โมเมนต์ การเคลื่อนที่ และงาน",
  appleWebApp: { capable: true, title: "MotionLab" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#2563eb" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${prompt.variable} ${mali.variable}`} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("motionlab-theme");if(!t&&matchMedia("(prefers-color-scheme: dark)").matches)t="dark";if(t==="dark")document.documentElement.dataset.theme="dark"}catch(e){}`,
          }}
        />
      </head>
      <body>
        <ProgressSync />
        {children}
        <ApiStatusBadge />
        <Notifier />
        <ThemeToggle />
        <PwaRegister />
      </body>
    </html>
  );
}
