"use client";

import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { CHALLENGE_LABS } from "@/app/lib/challengeLabs";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { Mascot } from "@/app/components/Mascot";
import { SoundToggle } from "@/app/components/SoundToggle";
import { useSolvedCounts } from "@/app/components/LabChallenge";

/** หน้ารวมโหมดท้าทาย: เล่นได้ทุกเมื่อ ไม่ผูกกับการปลดล็อกด่านและไม่กระทบความคืบหน้าของเกม */
export default function ChallengeHubPage() {
  const solved = useSolvedCounts();
  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab — โหมดท้าทาย"
        subtitle="ห้องทดลองอิสระ ลองจัดค่าให้ตรงเป้า เล่นได้ทุกเมื่อ ไม่กระทบความคืบหน้าของด่าน"
        actions={
          <>
            <SoundToggle />
            <Link href="/select" className="nav-link-btn">← เลือกหัวข้อ</Link>
          </>
        }
      />
      <main className="select-main">
        <div className="story-bubble">
          <Mascot mood="cheer" size={52} />
          <p>พร้อมท้าทายหรือยัง? เลือกห้องทดลองแล้วจัดค่าให้ตรงโจทย์ ทำได้ทุกห้อง ไม่ต้องรอปลดล็อกด่าน</p>
        </div>
        <div className="select-header-row">
          <h1><Gamepad2 className="ic" /> เลือกห้องท้าทาย</h1>
        </div>
        <div className="stage-grid">
          {CHALLENGE_LABS.map((lab) => (
            <article key={lab.slug} className="stage-card" data-stage={lab.stage}>
              <div>
                <div style={{ fontSize: "2rem", marginBottom: 8 }}>{lab.icon}</div>
                <h2 style={{ fontSize: "1.12rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: 6 }}>{lab.title}</h2>
                <p style={{ fontSize: "0.86rem", color: "var(--text-secondary)", lineHeight: 1.55 }}>{lab.blurb}</p>
                <div className="quest-level-diff" style={{ display: "inline-block", marginTop: 12 }}>
                  ทำถูกแล้ว {solved[lab.slug] ?? 0} โจทย์
                </div>
              </div>
              <Link href={`/challenge/${lab.slug}`} className="stage-play-btn">
                <span>▶</span>
                <span>เข้าห้องท้าทาย</span>
              </Link>
            </article>
          ))}
        </div>
      </main>
      <GameFooter />
    </div>
  );
}
