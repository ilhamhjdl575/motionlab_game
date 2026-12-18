import Link from "next/link";
import { STAGES } from "@/app/lib/stages";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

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
          ผ่านการทดลองจำลองแบบโต้ตอบ 6 หัวข้อตามหลักสูตร ว 2.2 แต่ละหัวข้อมี 5 ด่านย่อย เรียงลำดับจากง่ายไปยาก!
        </p>

        <div className="hero-cta-group">
          <Link href="/select" className="btn-start-game">
            <span>▶</span>
            <span>เริ่มเกม (Start Game)</span>
          </Link>
        </div>

        <div className="hero-features-grid">
          {STAGES.map((stage) => (
            <div key={stage.id} className="hero-feature-card">
              <div style={{ fontSize: "1.4rem", marginBottom: "6px" }}>
                {stage.icon}
              </div>
              <div
                style={{
                  fontWeight: 700,
                  color: "#0f172a",
                  marginBottom: "4px",
                }}
              >
                {stage.shortLabel}
              </div>
              <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                {stage.summary}
              </div>
            </div>
          ))}
        </div>
      </main>

      <GameFooter />
    </div>
  );
}
