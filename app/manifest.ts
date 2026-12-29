import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MotionLab Basic — ห้องทดลองแรง",
    short_name: "MotionLab",
    description: "สื่อการเรียนรู้เชิงโต้ตอบ แรง แรงเสียดทาน ความดัน โมเมนต์ การเคลื่อนที่ และงาน",
    lang: "th",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2563eb",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // หน้าต่างติดตั้งแบบมีภาพ: wide = คอมพิวเตอร์, narrow = มือถือ (สร้างด้วย scripts/gen-pwa-screenshots.mjs)
    screenshots: [
      { src: "/screenshots/wide-home.png", sizes: "1280x720", type: "image/png", form_factor: "wide", label: "หน้าแรกของ MotionLab" },
      { src: "/screenshots/wide-lab.png", sizes: "1280x720", type: "image/png", form_factor: "wide", label: "ห้องทดลองแรงเสียดทาน" },
      { src: "/screenshots/narrow-home.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "หน้าแรกของ MotionLab" },
    ],
  };
}
