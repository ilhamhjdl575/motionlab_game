"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, Lock, Swords, Trophy } from "lucide-react";
import type { StageId } from "@/app/lib/stages";
import { openLawModal } from "@/app/lib/modal";
import { useLabLoop } from "@/app/lib/useLabLoop";
import { useVariantKey } from "@/app/lib/useVariantKey";
import { BOSS_META, answerOk, getBoss } from "@/app/lib/bosses";
import {
  BOSS_XP,
  FINAL_BOSS_XP,
  getBossStep,
  isBossDefeated,
  isBossUnlockedFor,
  recordBossDefeat,
  setBossStep,
  useDefeatedBosses,
  type BossId,
} from "@/app/lib/bossStore";
import { isLevelCompleted, useProgress } from "@/app/lib/progress";
import { LEVELS } from "@/app/lib/quests";
import { confetti, playSfx } from "@/app/lib/fx";
import { mascotLines, pick } from "@/app/lib/mascotLines";
import { Mascot } from "@/app/components/Mascot";
import { NetForceLab } from "@/app/components/NetForceLab";
import { ExplorerMapLab } from "@/app/components/ExplorerMapLab";
import { FrictionLab } from "@/app/components/FrictionLab";
import { MomentsLab } from "@/app/components/MomentsLab";
import { BuoyancyLab } from "@/app/components/BuoyancyLab";
import { WorkLab } from "@/app/components/WorkLab";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { LawModal } from "@/app/components/LawModal";
import { SoundToggle } from "@/app/components/SoundToggle";

const LAB_NAME: Record<StageId, string> = {
  1: "แรงลัพธ์", 2: "การเคลื่อนที่", 3: "แรงเสียดทาน", 4: "โมเมนต์", 5: "แรงพยุง", 6: "งาน",
};

/** ด่านบอส: ภารกิจหลายขั้นในห้องทดลอง รวมความรู้ของหัวข้อ (หรือทุกหัวข้อ) */
export function BossPlayer({ id }: { id: BossId }) {
  // ตัวเลขโจทย์ขึ้นกับผู้เล่น จึงเริ่มเล่นได้หลังรู้กุญแจชุดสุ่มแล้ว (ฝั่งไคลเอนต์) เพื่อไม่ให้ hydrate ไม่ตรงกัน
  const variantKey = useVariantKey();
  if (!variantKey) {
    return (
      <>
        <GameHeader title="MotionLab — ด่านบอส" subtitle={BOSS_META[id].title} actions={null} />
        <main className="main-container"><div className="boss-locked">กำลังเตรียมด่านบอส...</div></main>
        <GameFooter />
      </>
    );
  }
  return <BossInner key={variantKey + id} id={id} />;
}

function BossInner({ id }: { id: BossId }) {
  const progress = useProgress();
  const defeated = useDefeatedBosses();
  const meta = BOSS_META[id];

  const boss = useMemo(() => getBoss(id), [id]);
  const [wasDefeated] = useState(() => isBossDefeated(id));
  // กลับมาเล่นต่อจากขั้นที่ค้างไว้
  const [idx, setIdx] = useState(() => (isBossDefeated(id) ? 0 : Math.min(getBossStep(id), boss.steps.length - 1)));
  const [won, setWon] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [input, setInput] = useState("");

  const step = boss.steps[idx];
  const firstLab: StageId = id === "final" ? 3 : (Number(id) as StageId);
  const lab: StageId = step?.lab ?? firstLab;
  useLabLoop(lab);

  const unlocked = isBossUnlockedFor(
    id,
    (s) => LEVELS[s as StageId].every((_, i) => isLevelCompleted(s as StageId, i, progress.levels, progress.stages)),
    defeated
  );
  const remaining =
    id === "final"
      ? 6 - defeated.filter((d) => d !== "final").length
      : LEVELS[Number(id) as StageId].filter((_, i) => !isLevelCompleted(Number(id) as StageId, i, progress.levels, progress.stages)).length;

  const total = boss.steps.length;
  const hp = won ? 0 : Math.round(((total - idx) / total) * 100);

  function check() {
    if (!step || won) return;
    let ok = false;
    let hint = step.hint;
    if (step.kind === "answer") {
      const given = parseFloat(input.replace(",", ".").trim());
      if (!Number.isFinite(given)) {
        setMsg({ ok: false, text: "กรอกเป็นตัวเลขก่อนนะ" });
        return;
      }
      ok = answerOk(given, step.expected!());
    } else {
      const r = step.check!();
      ok = r.ok;
      hint = `${r.hint} · ${step.hint}`;
    }
    if (!ok) {
      playSfx("wrong");
      setMsg({ ok: false, text: hint });
      return;
    }
    playSfx("correct");
    setInput("");
    if (idx + 1 >= boss.steps.length) {
      setWon(true);
      setMsg(null);
      recordBossDefeat(id);
      playSfx("win");
      confetti(120);
    } else {
      setMsg({ ok: true, text: pick(mascotLines.RIGHT, idx) });
      setBossStep(id, idx + 1);
      setIdx(idx + 1);
    }
  }

  const mood = won ? "cheer" : msg && !msg.ok ? "oops" : "happy";

  return (
    <>
      <GameHeader
        title="MotionLab — ด่านบอส"
        subtitle={meta.title}
        actions={
          <>
            <SoundToggle />
            <Link href={id === "final" ? "/select" : `/topic/${id}`} className="nav-link-btn">← กลับ</Link>
            <button className="btn-law-guide" onClick={openLawModal}>
              <span><BookOpen className="ic" /></span> <span>สิ่งที่ต้องรู้</span>
            </button>
          </>
        }
      />
      <main className="main-container with-sidebar">
        <div className="lab-workspace-grid">
          <div className="lab-workspace-main">
            <NetForceLab isActive={lab === 1} />
            <ExplorerMapLab isActive={lab === 2} />
            <FrictionLab isActive={lab === 3} />
            <MomentsLab isActive={lab === 4} />
            <BuoyancyLab isActive={lab === 5} />
            <WorkLab isActive={lab === 6} />
          </div>

          <aside className="lab-workspace-aside">
            <div className="boss-panel" data-testid="boss-panel">
              <div className="boss-head">
                <span className="boss-icon">{meta.icon}</span>
                <div>
                  <div className="boss-title">{meta.title}</div>
                  <div className="boss-sub">{meta.subtitle}</div>
                </div>
              </div>

              {!unlocked ? (
                <div className="boss-locked">
                  <Lock className="ic" /> ยังไม่เปิด —{" "}
                  {id === "final" ? `ต้องปราบบอสหัวข้ออีก ${remaining} ตัว` : `ต้องผ่านด่านย่อยอีก ${remaining} ด่าน`}
                  <div style={{ marginTop: 8 }}>
                    <Link href={id === "final" ? "/select" : `/topic/${id}`} className="nav-link-btn">ไปเล่นด่านย่อย</Link>
                  </div>
                </div>
              ) : won ? (
                <div className="boss-win" data-testid="boss-win">
                  <Trophy className="ic" size={40} />
                  <div className="boss-win-title">ปราบ{meta.title}ได้แล้ว!</div>
                  <div>{wasDefeated ? "เล่นซ้ำเพื่อทบทวน (XP นับครั้งแรกครั้งเดียว)" : `ได้เหรียญบอส + ${id === "final" ? FINAL_BOSS_XP : BOSS_XP} XP`}</div>
                  <Link href={id === "final" ? "/select" : `/topic/${id}`} className="stage-play-btn" style={{ marginTop: 10 }}>
                    <span>←</span><span>กลับไปเลือกด่าน</span>
                  </Link>
                </div>
              ) : (
                <>
                  <div className="boss-hp" role="progressbar" aria-valuenow={hp} aria-valuemin={0} aria-valuemax={100} aria-label="พลังบอส">
                    <div className="boss-hp-fill" style={{ width: `${hp}%` }} />
                  </div>
                  <ol className="boss-steps">
                    {boss.steps.map((s, i) => (
                      <li key={s.id} className={i < idx ? "done" : i === idx ? "now" : ""}>
                        {i < idx ? <CheckCircle2 className="ic" /> : <span className="boss-num">{i + 1}</span>}
                        <span>{i <= idx ? `ขั้น ${i + 1} · ห้อง${LAB_NAME[s.lab]}` : `ขั้น ${i + 1}`}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="boss-task" data-testid="boss-task">
                    <div className="boss-task-lab"><Swords className="ic" /> ห้อง{LAB_NAME[step!.lab]}</div>
                    <p>{step!.text}</p>
                    {step!.kind === "answer" && (
                      <div className="boss-answer">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && check()}
                          placeholder="คำตอบ"
                          aria-label="คำตอบ"
                          data-testid="boss-input"
                        />
                        <span>{step!.unit}</span>
                      </div>
                    )}
                    <button type="button" className="stage-play-btn" onClick={check} data-testid="boss-check">
                      <span>✔</span><span>{step!.kind === "answer" ? "ส่งคำตอบ" : "ตรวจห้องทดลอง"}</span>
                    </button>
                  </div>
                  {msg && <div className={`boss-msg ${msg.ok ? "ok" : "bad"}`} data-testid="boss-msg">{msg.text}</div>}
                </>
              )}

              <div className="boss-mascot"><Mascot mood={mood} size={48} /></div>
            </div>
          </aside>
        </div>
      </main>
      <LawModal stage={lab} level={0} />
      <GameFooter />
    </>
  );
}
