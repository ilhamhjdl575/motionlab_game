"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { Flame, Gamepad2, Globe, Library, Lock, Pencil, RefreshCw, Medal, Smartphone, Target, UserRound, Zap } from "lucide-react";
import Link from "next/link";
import { STAGES, StageId } from "@/app/lib/stages";
import { getPlayerId, parseTransferInput } from "@/app/lib/api";
import {
  isLevelCompleted,
  isStageUnlocked,
  resetProgress,
  switchPlayerAccount,
  useProfile,
  useProgress,
} from "@/app/lib/progress";
import { LEVELS } from "@/app/lib/quests";
import { AdventureMap } from "@/app/components/AdventureMap";
import { playerLevel, useStars } from "@/app/lib/stars";
import { useStreak } from "@/app/lib/streak";
import { FINAL_BOSS_XP, isBossUnlockedFor, useDefeatedBosses } from "@/app/lib/bossStore";
import { BOSS_META } from "@/app/lib/bosses";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { DeviceSyncModal } from "@/app/components/DeviceSyncModal";
import { AuthStartModal } from "@/app/components/AuthStartModal";
import { EditNameModal } from "@/app/components/EditNameModal";
import { useTeacherMode } from "@/app/lib/useTeacherMode";
import { confirmDialog, notify } from "@/app/lib/notify";

const noopSubscribe = () => () => {};

export default function SelectStagePage() {
  const progress = useProgress();
  const profile = useProfile();
  const teacher = useTeacherMode();
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const completedStages = progress.stages;
  const { xp } = useStars();
  const streak = useStreak();
  const defeatedBosses = useDefeatedBosses();
  const pl = playerLevel(xp);
  const [syncOpen, setSyncOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [editNameOpen, setEditNameOpen] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = (params.get("code") ?? params.get("player") ?? "").trim();
    if (!raw) return;
    window.history.replaceState({}, "", "/select");
    void (async () => {
      // รอให้ ToastContainer (อยู่ใน layout) mount ก่อน ไม่งั้น toast แรกหาย
      await new Promise((r) => setTimeout(r, 300));
      const target = parseTransferInput(raw);
      if (!target) {
        notify.error("ลิงก์สลับอุปกรณ์ไม่ถูกต้อง");
        return;
      }
      if (target.kind === "uuid" && target.id === getPlayerId()?.toLowerCase()) {
        notify.info("อุปกรณ์นี้ใช้รหัสผู้เล่นเดียวกันอยู่แล้ว");
        return;
      }
      const res = await switchPlayerAccount(raw);
      if (res.ok) {
        notify.success("สลับอุปกรณ์และดึงความคืบหน้าเรียบร้อยแล้ว");
      } else {
        notify.error(res.message);
      }
    })();
  }, []);

  const levelsDone = (stageId: StageId) =>
    LEVELS[stageId].filter((_, i) =>
      isLevelCompleted(stageId, i, progress.levels, progress.stages)
    ).length;
  const totalLevels = STAGES.reduce((n, st) => n + LEVELS[st.id].length, 0);
  const totalDone = STAGES.reduce((n, st) => n + levelsDone(st.id), 0);
  const anyProgress = totalDone > 0;

  const handleResetProgress = async () => {
    const ok = await confirmDialog({
      title: "รีเซ็ตความคืบหน้าทั้งหมด?",
      text: "ด่านที่ผ่านและภารกิจทั้งหมดจะถูกล้าง และจะได้ชุดโจทย์ใหม่ ย้อนกลับไม่ได้",
      icon: "warning",
      confirmText: "รีเซ็ต",
    });
    if (!ok) return;
    resetProgress();
    notify.success("รีเซ็ตความคืบหน้าแล้ว");
  };

  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic — เลือกหัวข้อ"
        subtitle="แต่ละหัวข้อมี 5–8 ด่านย่อย เรียงจากง่ายไปยาก (ผ่านแบบทดสอบท้ายด่านย่อยเพื่อปลดล็อกด่านถัดไป)"
        actions={
          <>
            <Link href="/guide" className="btn-law-guide" style={{ textDecoration: "none" }}>
              <span><Library className="ic" /></span> <span>Guideline Book</span>
            </Link>
            <Link href="/challenge" className="btn-law-guide" style={{ textDecoration: "none" }}>
              <span><Gamepad2 className="ic" /></span> <span>โหมดท้าทาย</span>
            </Link>
            <Link href="/" className="nav-link-btn">
              ← กลับหน้าแรก
            </Link>
          </>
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
              <Target className="ic" /> เลือกหัวข้อที่ต้องการเรียน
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

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            {hydrated && !teacher && profile.fullName && (
              <button
                type="button"
                onClick={() => setEditNameOpen(true)}
                className="stage-done-pill profile-name-btn"
                title="คลิกเพื่อแก้ไขชื่อ–นามสกุล"
                aria-label="แก้ไขชื่อ–นามสกุล"
              >
                {profile.authType === "google" ? <Globe className="ic" /> : <UserRound className="ic" />}
                <span>{profile.fullName}</span>
                <Pencil className="ic" style={{ opacity: 0.7 }} />
              </button>
            )}
            <span className="xp-pill"><Zap className="ic" /> เลเวล {pl.level} · {xp} XP</span>
            {streak > 0 && <span className="xp-pill streak"><Flame className="ic" /> เล่นต่อเนื่อง {streak} วัน</span>}
            <span className="stage-done-pill">
              ความคืบหน้า: {totalDone}/{totalLevels} ด่านย่อย
            </span>
            {!teacher && <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="btn btn-slate"
              style={{ padding: "6px 12px", fontSize: "0.78rem" }}
            >
              <RefreshCw className="ic" /> เปลี่ยนบัญชี
            </button>}
            {!teacher && <button
              type="button"
              onClick={() => setSyncOpen(true)}
              className="btn btn-slate"
              style={{ padding: "6px 12px", fontSize: "0.78rem" }}
            >
              <Smartphone className="ic" /> สลับอุปกรณ์
            </button>}
            {anyProgress && !teacher && (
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

        <AdventureMap
          defeated={defeatedBosses}
          nodes={STAGES.map((st) => ({
            id: st.id,
            unlocked: isStageUnlocked(st.id, completedStages),
            completed: levelsDone(st.id) === LEVELS[st.id].length,
            done: levelsDone(st.id),
            total: LEVELS[st.id].length,
          }))}
        />

        <div className="stage-grid">
          {STAGES.map((stage) => {
            const unlocked = isStageUnlocked(stage.id, completedStages);
            const done = levelsDone(stage.id);
            const completed = done === LEVELS[stage.id].length;

            return (
              <article
                key={stage.id}
                className={`stage-card${!unlocked ? " locked" : ""}`}
                data-stage={stage.id}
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
                      {unlocked ? stage.icon : <Lock className="ic" />}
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
                        <span className="stage-done-pill"><Medal className="ic" /> ได้เหรียญแล้ว</span>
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
                    <span><Lock className="ic" /></span>
                    <span>ต้องผ่านหัวข้อที่ {stage.id - 1} ก่อน</span>
                  </button>
                )}
              </article>
            );
          })}
        </div>
        {(() => {
          const finalOpen = isBossUnlockedFor("final", () => true, defeatedBosses);
          const finalDone = defeatedBosses.includes("final");
          const left = 6 - defeatedBosses.filter((d) => d !== "final").length;
          return (
            <article className={`stage-card boss-card${finalDone ? " defeated" : ""}${!finalOpen ? " locked" : ""}`} style={{ marginTop: 18 }} data-testid="final-boss-card">
              <h2 style={{ fontSize: "1.2rem", fontWeight: 800 }}>{BOSS_META.final.icon} {BOSS_META.final.title}</h2>
              <p style={{ fontSize: "0.86rem", color: "#475569", margin: "6px 0 12px" }}>
                {BOSS_META.final.subtitle} · รางวัล +{FINAL_BOSS_XP} XP และตราราชาห้องทดลอง
              </p>
              {finalOpen ? (
                <Link href="/boss/final" className="stage-play-btn"><span>⚔</span><span>{finalDone ? "เล่นบอสรวมอีกครั้ง (ปราบแล้ว 👑)" : "ท้าบอสรวมทุกหัวข้อ"}</span></Link>
              ) : (
                <button type="button" disabled className="stage-play-btn locked"><span><Lock className="ic" /></span><span>ปราบบอสหัวข้อให้ครบก่อน (เหลืออีก {left} ตัว)</span></button>
              )}
            </article>
          );
        })()}

      </main>

      {syncOpen && <DeviceSyncModal onClose={() => setSyncOpen(false)} />}
      {editNameOpen && hydrated && profile.fullName && (
        <EditNameModal
          currentName={profile.fullName}
          authType={profile.authType ?? "guest"}
          email={profile.email}
          onClose={() => setEditNameOpen(false)}
        />
      )}
      {(!teacher && (authOpen || (hydrated && !profile.fullName))) && (
        <AuthStartModal
          initialStep={
            hydrated && !profile.fullName && profile.authType ? "name" : "choose"
          }
          initialAuthType={profile.authType ?? "guest"}
          onClose={hydrated && profile.fullName ? () => setAuthOpen(false) : undefined}
          onComplete={() => setAuthOpen(false)}
        />
      )}
      <GameFooter />
    </div>
  );
}
