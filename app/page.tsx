import Link from "next/link";
import { Gamepad2, Library, Sparkles, Swords, Trophy } from "lucide-react";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { GameGuideButton } from "@/app/components/GameGuideButton";
import { StartGameButton } from "@/app/components/StartGameButton";
import { HeroArt } from "@/app/components/HeroArt";
import { Mascot } from "@/app/components/Mascot";
import { MotionLabLogo } from "@/app/components/MotionLabLogo";
import { STAGES } from "@/app/lib/stages";
import { LEVELS } from "@/app/lib/quests";
import { BOSS_IDS } from "@/app/lib/bossIds";

export default function HomePage() {
  const zoneCount = STAGES.length;
  const bossCount = BOSS_IDS.length;
  const totalLevels = STAGES.reduce((n, st) => n + LEVELS[st.id].length, 0);
  return (
    <div className="game-shell home-title-shell">
      <GameHeader
        title="MotionLab Basic"
        subtitle="เกมจำลองการทดลองฟิสิกส์: แรงในชีวิตประจำวัน (ม.ต้น)"
        actions={
          <>
            <Link href="/guide" className="btn-law-guide" style={{ textDecoration: "none" }}>
              <span><Library className="ic" /></span> <span>Guideline Book</span>
            </Link>
            <Link href="/challenge" className="nav-link-btn">
              <Gamepad2 className="ic" /> โหมดท้าทาย
            </Link>
          </>
        }
      />

      <main className="home-hero-main">
        {/* ส่วน Hero 2 คอลัมน์สไตล์หน้าจอเริ่มเกม */}
        <section className="home-hero-grid">
          <div className="home-hero-copy">
            <div className="hero-badge home-badge">
              <span><Gamepad2 className="ic" /></span>
              <span>Interactive Physics Lab Game • ฟิสิกส์ ม.ต้น (ว 2.2 – ว 2.3)</span>
            </div>

            <div className="home-brand-row">
              <div className="home-logo-chip">
                <MotionLabLogo size={64} />
              </div>
              <div>
                <div className="home-kicker">MOTIONLAB BASIC</div>
                <h1 className="hero-title home-title">
                  เมืองแห่งแรงในชีวิตประจำวัน
                </h1>
              </div>
            </div>

            <p className="home-subtitle">
              สวมบทนักทดลองฟิสิกส์! ลองดึงเชือกชักเย่อ เข็นกล่องบนพื้นผิวต่าง ๆ
              หาสมดุลไม้กระดานหก ดำน้ำวัดความดัน และปราบบอสทั้ง {zoneCount} โซน
              พร้อมสะสมดาวและเลเวลไปกับน้องมวล
            </p>

            <div className="home-cta-group">
              <StartGameButton />
              <GameGuideButton />
            </div>

            <div className="home-quick-stats">
              <span className="home-stat-pill">
                <Sparkles className="ic" /> {zoneCount} โซนแรงในชีวิตประจำวัน
              </span>
              <span className="home-stat-pill">
                <Trophy className="ic" /> {totalLevels} ด่านย่อย + สะสมดาว
              </span>
              <span className="home-stat-pill">
                <Swords className="ic" /> {bossCount} ด่านบอสสุดท้าทาย
              </span>
            </div>
          </div>

          {/* การ์ดฉากจำลองเกม + น้องมวล */}
          <div className="home-stage-showcase">
            <div className="home-showcase-top">
              <span className="home-live-dot" />
              <span>PHYSICS SIMULATION ARENA</span>
            </div>

            <HeroArt />

            <div className="home-mascot-card">
              <Mascot mood="cheer" size={50} />
              <div>
                <div className="home-mascot-name">น้องมวล · คู่หูนักทดลอง</div>
                <p>
                  &ldquo;พร้อมลุยหรือยัง? กด <b>เริ่มผจญภัย!</b> แล้วมาพิชิตแรงรอบตัวกัน!&rdquo;
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* แถบตัวอย่างโซนแรงในชีวิตประจำวัน */}
        <section className="home-worlds-preview" aria-label={`ตัวอย่าง ${zoneCount} โซนในเกม`}>
          <div className="home-worlds-head">
            <h2>สำรวจ {zoneCount} โซนแรงในชีวิตประจำวัน</h2>
            <span>เรียงลำดับจากง่ายไปยาก ตามหลักสูตรวิทยาศาสตร์ ม.ต้น</span>
          </div>

          <div className="home-worlds-grid">
            {STAGES.map((st) => (
              <div
                key={st.id}
                className="home-world-mini"
                data-stage={st.id}
                style={
                  {
                    "--w-primary": st.theme.primary,
                    "--w-light": st.theme.light,
                    "--w-border": st.theme.border,
                  } as React.CSSProperties
                }
              >
                <div className="home-mini-top">
                  <span className="home-mini-icon">{st.icon}</span>
                  <span className="home-mini-formula">{st.formulaBadge}</span>
                </div>
                <div className="home-mini-zone">{st.shortLabel}</div>
                <div className="home-mini-name">{st.worldName}</div>
                <div className="home-mini-ex">{st.dailyLifeExamples[0]}</div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <GameFooter />
    </div>
  );
}
