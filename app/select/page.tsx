"use client";

import React from "react";
import Link from "next/link";
import { STAGES, StageId } from "@/app/lib/stages";
import {
  isLevelCompleted,
  isStageUnlocked,
  resetProgress,
  useProgress,
} from "@/app/lib/progress";
import { LEVELS } from "@/app/lib/quests";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

export default function SelectStagePage() {
  const progress = useProgress();
  const completedStages = progress.stages;

  const levelsDone = (stageId: StageId) =>
    LEVELS[stageId].filter((_, i) =>
      isLevelCompleted(stageId, i, progress.levels, progress.stages)
    ).length;
  const totalLevels = STAGES.reduce((n, st) => n + LEVELS[st.id].length, 0);
  const totalDone = STAGES.reduce((n, st) => n + levelsDone(st.id), 0);
  const anyProgress = totalDone > 0;

  const handleResetProgress = () => {
    resetProgress();
  };

  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic — เลือกหัวข้อ"
        subtitle="แต่ละหัวข้อมี 5–8 ด่านย่อย เรียงจากง่ายไปยาก (ผ่านแบบทดสอบท้ายด่านย่อยเพื่อปลดล็อกด่านถัดไป)"
        actions={
          <Link href="/" className="nav-link-btn">
            ← กลับหน้าแรก
          </Link>
        }
      />

      <main className="select-main">
        <div className="select-header-row">
          <div>
            <h1
              style={{
                fontSize: "1.55rem",
                fontWeight: 800,
                color: "#0f172a",
              }}
            >
              🎯 เลือกหัวข้อที่ต้องการเรียน
            </h1>
            <p
              style={{
                fontSize: "0.9rem",
                color: "#475569",
                marginTop: "4px",
              }}
            >
              ผ่านทุกด่านย่อยของหัวข้อก่อนหน้า จึงจะปลดล็อกหัวข้อถัดไปได้
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span className="stage-done-pill">
              ความคืบหน้า: {totalDone}/{totalLevels} ด่านย่อย
            </span>
            {anyProgress && (
              <button
                type="button"
                onClick={handleResetProgress}
                className="btn btn-slate"
                style={{ padding: "6px 12px", fontSize: "0.78rem" }}
              >
                ↺ รีเซ็ตความคืบหน้า
              </button>
            )}
          </div>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={totalDone}
          aria-valuemin={0}
          aria-valuemax={totalLevels}
        >
          <div
            className="progress-fill"
            style={{
              width: `${(totalDone / totalLevels) * 100}%`,
            }}
          />
        </div>

        <div className="stage-grid">
          {STAGES.map((stage) => {
            const unlocked = isStageUnlocked(stage.id, completedStages);
            const done = levelsDone(stage.id);
            const completed = done === LEVELS[stage.id].length;

            return (
              <article
                key={stage.id}
                className={`stage-card${!unlocked ? " locked" : ""}`}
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
                    <span style={{ fontSize: "2rem" }}>
                      {unlocked ? stage.icon : "🔒"}
                    </span>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        flexWrap: "wrap",
                        justifyContent: "flex-end",
                      }}
                    >
                      {completed && (
                        <span className="stage-done-pill">✅ ผ่านแล้ว</span>
                      )}
                      <span className="quest-level-diff">
                        {done}/{LEVELS[stage.id].length} ด่านย่อย
                      </span>
                    </div>
                  </div>

                  <h2
                    style={{
                      fontSize: "1.12rem",
                      fontWeight: 800,
                      color: "#0f172a",
                      marginBottom: "4px",
                    }}
                  >
                    {stage.title}
                  </h2>
                  <div
                    style={{
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      color: unlocked ? "#2563eb" : "#64748b",
                      marginBottom: "10px",
                    }}
                  >
                    {stage.subtitle}
                  </div>

                  <p
                    style={{
                      fontSize: "0.84rem",
                      color: "#475569",
                      lineHeight: 1.55,
                      marginBottom: "14px",
                    }}
                  >
                    {stage.description}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {stage.topics.map((topic) => (
                      <span
                        key={topic}
                        style={{
                          fontSize: "0.72rem",
                          fontWeight: 600,
                          background: "#f1f5f9",
                          color: "#334155",
                          padding: "3px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        • {topic}
                      </span>
                    ))}
                  </div>
                </div>

                {unlocked ? (
                  <Link href={stage.href} className="stage-play-btn">
                    <span>▶</span>
                    <span>
                      {completed
                        ? `เลือกด่านย่อย (ทบทวน)`
                        : done > 0
                        ? `เลือกด่านย่อย (ต่อจากด่านย่อย ${done + 1})`
                        : `เลือกด่านย่อย`}
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="stage-play-btn locked"
                  >
                    <span>🔒</span>
                    <span>ต้องผ่านหัวข้อที่ {stage.id - 1} ก่อน</span>
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </main>

      <GameFooter />
    </div>
  );
}
