import Link from "next/link";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { GameGuideButton } from "@/app/components/GameGuideButton";

export default function HomePage() {
  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic"
        subtitle="เกมจำลองการทดลองฟิสิกส์: แรงและการเคลื่อนที่ (ม.ต้น)"
        actions={
          <Link href="/select" className="nav-link-btn">
            🎯 เลือกหัวข้อ
          </Link>
        }
      />

      <main className="hero-main">
        <div className="hero-badge">
          <span>🎮</span>
          <span>Interactive Physics Lab Game • มัธยมศึกษาตอนต้น</span>
        </div>

        <div className="hero-logo-box">⚡</div>

        <h1 className="hero-title">
          MotionLab: ห้องทดลองแรงและการเคลื่อนที่
        </h1>

        <p className="hero-subtitle">
          เรียนรู้แรงลัพธ์ แรงเสียดทาน และความต่างระหว่างสเกลาร์กับเวกเตอร์
          ผ่านการทดลองจำลองแบบโต้ตอบ 6 หัวข้อตามหลักสูตร ว 2.2
          แต่ละหัวข้อมี 5–8 ด่านย่อย เรียงลำดับจากง่ายไปยาก!
        </p>

        <div className="hero-cta-group">
          <Link href="/select" className="btn-start-game">
            <span>▶</span>
            <span>เริ่มเกม (Start Game)</span>
          </Link>
          <GameGuideButton />
        </div>
      </main>

      <GameFooter />
    </div>
  );
}
