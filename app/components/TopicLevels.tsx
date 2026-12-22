"use client";

import React, { useEffect } from "react";
import { CheckCircle2, Library, Lock, Star, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STAGES, StageId } from "@/app/lib/stages";
import { FORMAT_INFO, LEVELS } from "@/app/lib/quests";
import {
  getCompletedLevelKeys,
  getCompletedStages,
  isLevelCompleted,
  isLevelUnlocked,
  isStageUnlocked,
  useProgress,
} from "@/app/lib/progress";
import { playerLevel, useStars } from "@/app/lib/stars";
import { BOSS_META } from "@/app/lib/bosses";
import { BOSS_XP, useDefeatedBosses, type BossId } from "@/app/lib/bossStore";
import { useTeacherMode } from "@/app/lib/useTeacherMode";
import { Mascot } from "@/app/components/Mascot";
import { STAGE_STORY } from "@/app/lib/mascotLines";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

/** หน้าเลือกด่านย่อยภายในหัวข้อ */
export function TopicLevels({ stage }: { stage: StageId }) {
  const router = useRouter();
  const progress = useProgress();
  const info = STAGES.find((s) => s.id === stage)!;
  const levels = LEVELS[stage];
  const { starsOf, xp } = useStars();
  const pl = playerLevel(xp);
  const defeatedBosses = useDefeatedBosses();
  const bossId = String(stage) as BossId;
  const teacher = useTeacherMode();
  const bossDone = defeatedBosses.includes(bossId);

  const topicUnlocked = isStageUnlocked(stage, progress.stages);
  const doneCount = levels.filter((_, i) =>
    isLevelCompleted(stage, i, progress.levels, progress.stages)
  ).length;
  const bossOpen = teacher || doneCount >= levels.length;

  useEffect(() => {
    // หัวข้อยังไม่ปลดล็อก → กลับหน้าเลือกหัวข้อ (อ่านตรงจาก localStorage)
    if (!isStageUnlocked(stage, getCompletedStages())) {
      router.replace("/select");
    }
    void getCompletedLevelKeys;
  }, [stage, router]);

  return (
    <div className="game-shell">
      <GameHeader
        title={`MotionLab — ${info.title}`}
        subtitle="เลือกด่านย่อย เรียงจากง่ายไปยาก ผ่านแบบทดสอบท้ายด่านเพื่อปลดล็อกด่านถัดไป"
        actions={
          <>
            <Link
              href={`/guide#stage-${stage}`}
              className="btn-law-guide"
              style={{ textDecoration: "none" }}
            >
              <span><Library className="ic" /></span> <span>คู่มือหัวข้อนี้</span>
            </Link>
            <Link href="/select" className="nav-link-btn">
              ← เลือกหัวข้อ
            </Link>
          </>
        }
      />

      <main className="select-main">
        <div className="select-header-row">
          <div>
            <h1 style={{ fontSize: "1.55rem", fontWeight: 800, color: "#0f172a" }}>
              {info.icon} {info.title}
            </h1>
            <p style={{ fontSize: "0.9rem", color: "#475569", marginTop: "4px" }}>
              {info.summary}
            </p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <span className="xp-pill" title={`อีก ${pl.need - pl.into} XP เลื่อนระดับ`}>
              <Zap className="ic" /> เลเวล {pl.level} · {xp} XP
            </span>
            <span className="stage-done-pill">
              ความคืบหน้า: {doneCount}/{levels.length} ด่านย่อย
            </span>
          </div>
        </div>

        <div className="story-bubble">
          <Mascot mood="happy" size={52} />
          <p>{STAGE_STORY[stage]}</p>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={doneCount}
          aria-valuemin={0}
          aria-valuemax={levels.length}
        >
          <div
            className="progress-fill"
            style={{ width: `${(doneCount / levels.length) * 100}%` }}
          />
        </div>

        {!topicUnlocked ? (
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            <Lock className="ic" /> หัวข้อนี้ยังไม่ปลดล็อก กำลังพากลับไปหน้าเลือกหัวข้อ...
          </div>
        ) : (
          <div className="stage-grid">
            {levels.map((level, i) => {
              const unlocked = isLevelUnlocked(stage, i, progress.levels, progress.stages);
              const completed = isLevelCompleted(stage, i, progress.levels, progress.stages);
              const fmt = FORMAT_INFO[level.format];
              return (
                <article
                  key={level.title}
                  className={`stage-card${!unlocked ? " locked" : ""}`}
                  data-stage={stage}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "8px",
                        marginBottom: "12px",
                      }}
                    >
                      <span style={{ fontSize: "1.6rem", fontWeight: 800, whiteSpace: "nowrap" }}>
                        {unlocked ? `ด่านย่อย ${i + 1}` : <Lock className="ic" />}
                      </span>
                      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "flex-end" }}>
                        {completed && (
                          <span className="star-row" aria-label={`${starsOf(stage, i)} ดาว`}>
                            {[1, 2, 3].map((n) => (
                              <Star key={n} className={`star${n <= starsOf(stage, i) ? " on" : ""}`} />
                            ))}
                          </span>
                        )}
                        {completed && <span className="stage-done-pill"><CheckCircle2 className="ic" /> ผ่านแล้ว</span>}
                        <span className="quest-level-diff">{level.difficulty}</span>
                      </div>
                    </div>

                    <h2 style={{ fontSize: "1.12rem", fontWeight: 800, color: "#0f172a", marginBottom: "6px" }}>
                      {level.title}
                    </h2>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        fontWeight: 700,
                        color: unlocked ? "#2563eb" : "#64748b",
                        marginBottom: "10px",
                      }}
                    >
                      <fmt.icon className="ic" /> {fmt.label}
                    </div>
                    <p style={{ fontSize: "0.84rem", color: "#475569", lineHeight: 1.55, marginBottom: "14px" }}>
                      {fmt.intro}
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                      {level.quests.map((q) => (
                        <span
                          key={q.id}
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 600,
                            background: "#f1f5f9",
                            color: "#334155",
                            padding: "3px 8px",
                            borderRadius: "6px",
                          }}
                        >
                          • {q.title}
                        </span>
                      ))}
                    </div>
                  </div>

                  {unlocked ? (
                    <Link href={`/lab/${stage}/${i + 1}`} className="stage-play-btn">
                      <span>▶</span>
                      <span>{completed ? `เล่นทบทวนด่านย่อย ${i + 1}` : `เข้าเล่นด่านย่อย ${i + 1}`}</span>
                    </Link>
                  ) : (
                    <button type="button" disabled className="stage-play-btn locked">
                      <span><Lock className="ic" /></span>
                      <span>ต้องผ่านด่านย่อย {i} ก่อน</span>
                    </button>
                  )}
                </article>
              );
            })}
            <article className={`stage-card boss-card${bossDone ? " defeated" : ""}${!bossOpen ? " locked" : ""}`} data-stage={stage} data-testid="boss-card">
              <div>
                <span style={{ fontSize: "1.6rem", fontWeight: 800 }}>{BOSS_META[bossId].icon} ด่านบอส</span>
                <h2 style={{ fontSize: "1.12rem", fontWeight: 800, margin: "8px 0 6px" }}>{BOSS_META[bossId].title}</h2>
                <p style={{ fontSize: "0.84rem", color: "#475569", lineHeight: 1.55, marginBottom: 14 }}>
                  {BOSS_META[bossId].subtitle} · ด่านโบนัสไม่บังคับ รางวัล +{BOSS_XP} XP และเหรียญบอส
                </p>
              </div>
              {bossOpen ? (
                <Link href={`/boss/${stage}`} className="stage-play-btn"><span>⚔</span><span>{bossDone ? "ปราบแล้ว 🏅 เล่นอีกครั้ง" : "ท้าด่านบอส"}</span></Link>
              ) : (
                <button type="button" disabled className="stage-play-btn locked"><span><Lock className="ic" /></span><span>ผ่านด่านย่อยอีก {levels.length - doneCount} ด่านเพื่อเปิดบอส</span></button>
              )}
            </article>
          </div>
        )}
      </main>

      <GameFooter />
    </div>
  );
}
