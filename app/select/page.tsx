"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { STAGES, StageId } from "@/app/lib/stages";
import {
  PROGRESS_UPDATED_EVENT,
  getCompletedStages,
  isStageUnlocked,
  resetProgress,
} from "@/app/lib/progress";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

export default function SelectStagePage() {
  const [completedStages, setCompletedStages] = useState<StageId[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sync = () => {
      setCompletedStages(getCompletedStages());
      setHydrated(true);
    };
    sync();

    window.addEventListener(PROGRESS_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const handleResetProgress = () => {
    resetProgress();
  };

  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic — เลือกด่านบทเรียน"
        subtitle="เล่นเรียงตามลำดับ ง่าย → ปานกลาง → ยาก (ตอบ Quick-Check ท้ายด่านให้ถูกเพื่อปลดล็อกด่านถัดไป)"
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
              🎯 เลือกบทเรียนที่ต้องการทดลอง
            </h1>
            <p
              style={{
                fontSize: "0.9rem",
                color: "#475569",
                marginTop: "4px",
              }}
            >
              ต้องผ่านด่านก่อนหน้า (ตอบคำถามท้ายด่านถูกต้อง) จึงจะปลดล็อกด่านถัดไปได้
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <span className="stage-done-pill">
              ความคืบหน้า: {hydrated ? completedStages.length : 0}/
              {STAGES.length} ด่าน
            </span>
            {hydrated && completedStages.length > 0 && (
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
          aria-valuenow={hydrated ? completedStages.length : 0}
          aria-valuemin={0}
          aria-valuemax={STAGES.length}
        >
          <div
            className="progress-fill"
            style={{
              width: `${hydrated ? (completedStages.length / STAGES.length) * 100 : 0}%`,
            }}
          />
        </div>

        <div className="stage-grid">
          {STAGES.map((stage) => {
            const unlocked = hydrated
              ? isStageUnlocked(stage.id, completedStages)
              : stage.id === 1;
            const completed =
              hydrated && completedStages.includes(stage.id);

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
                      <span className={stage.levelClass}>
                        {stage.levelLabel}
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
                        ? `เล่นทบทวนด่านที่ ${stage.id}`
                        : `เข้าเล่นด่านที่ ${stage.id}`}
                    </span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="stage-play-btn locked"
                  >
                    <span>🔒</span>
                    <span>ต้องผ่านด่านที่ {stage.id - 1} ก่อน</span>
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
