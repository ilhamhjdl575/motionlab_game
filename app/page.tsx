import { GameHeader } from "@/app/components/GameHeader";
import { Gamepad2 } from "lucide-react";
import { GameFooter } from "@/app/components/GameFooter";
import { GameGuideButton } from "@/app/components/GameGuideButton";
import { StartGameButton } from "@/app/components/StartGameButton";
import { HeroArt } from "@/app/components/HeroArt";
import { MotionLabLogo } from "@/app/components/MotionLabLogo";

export default function HomePage() {
  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic"
        subtitle="เกมจำลองการทดลองฟิสิกส์: แรงในชีวิตประจำวัน (ม.ต้น)"
      />

      <main className="hero-main">
        <div className="hero-badge">
          <span><Gamepad2 className="ic" /></span>
          <span>Interactive Physics Lab Game • มัธยมศึกษาตอนต้น</span>
        </div>

        <div className="hero-logo-box" style={{ background: "transparent", boxShadow: "0 12px 28px rgba(37, 99, 235, 0.28)" }}>
          <MotionLabLogo size={84} />
        </div>

        <h1 className="hero-title">
          MotionLab: ห้องทดลองแรงในชีวิตประจำวัน
        </h1>

        <p className="hero-subtitle">
          เรียนรู้แรงลัพธ์ แรงเสียดทาน และความต่างระหว่างสเกลาร์กับเวกเตอร์
          ผ่านการทดลองจำลองแบบโต้ตอบ 6 หัวข้อตามหลักสูตร ว 2.2
          แต่ละหัวข้อมี 5–8 ด่านย่อย เรียงลำดับจากง่ายไปยาก!
        </p>

        <HeroArt />

        <div className="hero-cta-group">
          <StartGameButton />
          <GameGuideButton />
        </div>
      </main>

      <GameFooter />
    </div>
  );
}
