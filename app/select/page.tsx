"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import {
  Crown,
  Flame,
  Gamepad2,
  Globe,
  Library,
  Lock,
  Medal,
  Pencil,
  Play,
  RefreshCw,
  Smartphone,
  Sparkles,
  Star,
  Swords,
  UserRound,
  Zap,
} from "lucide-react";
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
import { WorldSceneArt } from "@/app/components/WorldSceneArt";
import { playerLevel, useStars } from "@/app/lib/stars";
import { useStreak } from "@/app/lib/streak";
import { FINAL_BOSS_XP, isBossUnlockedFor, useDefeatedBosses, type BossId } from "@/app/lib/bossStore";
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
  const { starsOf, xp } = useStars();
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

  const starsInStage = (stageId: StageId) =>
    LEVELS[stageId].reduce((sum, _, i) => sum + starsOf(stageId, i), 0);

  const totalLevels = STAGES.reduce((n, st) => n + LEVELS[st.id].length, 0);
  const totalDone = STAGES.reduce((n, st) => n + levelsDone(st.id), 0);
  const totalStars = STAGES.reduce((n, st) => n + starsInStage(st.id), 0);
  const maxStars = totalLevels * 3;
  const anyProgress = totalDone > 0;

  const finalOpen = isBossUnlockedFor("final", () => true, defeatedBosses);
  const finalDone = defeatedBosses.includes("final");
  const defeatedZoneCount = defeatedBosses.filter((d) => d !== "final").length;
  const leftBosses = 6 - defeatedZoneCount;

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
    <div className="game-shell game-world-bg">
      <GameHeader
        title="MotionLab Basic — เมืองแห่งแรงในชีวิตประจำวัน"
        subtitle="ผจญภัยฟิสิกส์ ม.ต้น 6 โซน (ว 2.2 – ว 2.3) ทดลองจริง สะสมดาว และปราบบอสประจำโซน"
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
        {/* แถบ HUD ผู้เล่นสไตล์เกม */}
        <section className="game-hud-bar" aria-label="ข้อมูลผู้เล่น">
          <div className="game-hud-left">
            {hydrated && !teacher && profile.fullName && (
              <button
                type="button"
                onClick={() => setEditNameOpen(true)}
                className="hud-chip hud-profile"
                title="คลิกเพื่อแก้ไขชื่อ–นามสกุล"
                aria-label="แก้ไขชื่อ–นามสกุล"
              >
                <span className="hud-avatar">
                  {profile.authType === "google" ? <Globe className="ic" /> : <UserRound className="ic" />}
                </span>
                <span className="hud-profile-name">{profile.fullName}</span>
                <Pencil className="ic" style={{ opacity: 0.65, fontSize: "0.78rem" }} />
              </button>
            )}

            <div className="hud-chip hud-xp" title={`อีก ${pl.need - pl.into} XP เลื่อนเป็นเลเวล ${pl.level + 1}`}>
              <Zap className="ic" />
              <div className="hud-xp-body">
                <div className="hud-xp-row">
                  <span>LV.{pl.level}</span>
                  <span className="hud-xp-num">{xp} XP</span>
                </div>
                <div className="hud-mini-bar">
                  <div style={{ width: `${(pl.into / pl.need) * 100}%` }} />
                </div>
              </div>
            </div>

            <div className="hud-chip hud-stars" title="ดาวสะสมทั้งหมด">
              <Star className="ic" style={{ fill: "#fbbf24", color: "#d97706" }} />
              <span>{totalStars}/{maxStars}</span>
            </div>

            <div className="hud-chip hud-clear" title="จำนวนด่านย่อยที่ผ่านแล้ว">
              <Sparkles className="ic" />
              <span>{totalDone}/{totalLevels} ด่าน</span>
            </div>

            {streak > 0 && (
              <div className="hud-chip hud-streak" title="จำนวนวันเล่นต่อเนื่อง">
                <Flame className="ic" />
                <span>{streak} วัน</span>
              </div>
            )}
          </div>

          <div className="game-hud-actions">
            {!teacher && (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="hud-action-btn"
              >
                <RefreshCw className="ic" /> เปลี่ยนบัญชี
              </button>
            )}
            {!teacher && (
              <button
                type="button"
                onClick={() => setSyncOpen(true)}
                className="hud-action-btn"
              >
                <Smartphone className="ic" /> สลับอุปกรณ์
              </button>
            )}
            {anyProgress && !teacher && (
              <button
                type="button"
                onClick={handleResetProgress}
                className="hud-action-btn danger"
              >
                ↺ รีเซ็ต
              </button>
            )}
          </div>
        </section>

        {/* แผนที่โลกผจญภัย */}
        <AdventureMap
          defeated={defeatedBosses}
          finalUnlocked={finalOpen}
          finalDefeated={finalDone}
          nodes={STAGES.map((st) => ({
            id: st.id,
            unlocked: isStageUnlocked(st.id, completedStages),
            completed: levelsDone(st.id) === LEVELS[st.id].length,
            done: levelsDone(st.id),
            total: LEVELS[st.id].length,
            stars: starsInStage(st.id),
            maxStars: LEVELS[st.id].length * 3,
          }))}
        />

        {/* หัวข้อส่วนเลือกโซน */}
        <div className="world-section-head">
          <div>
            <h1>เลือกโซนผจญภัย (ฟิสิกส์ ม.ต้น)</h1>
            <p>พิชิตทุกด่านย่อยของโซนก่อนหน้า เพื่อปลดล็อกโซนแรงในชีวิตประจำวันถัดไป</p>
          </div>
          <div className="world-overall-pill">
            <span>ความคืบหน้ารวม</span>
            <strong>{Math.round((totalDone / totalLevels) * 100)}%</strong>
          </div>
        </div>

        {/* การ์ดโซนแบบเกม */}
        <div className="world-grid">
          {STAGES.map((stage) => {
            const unlocked = isStageUnlocked(stage.id, completedStages);
            const done = levelsDone(stage.id);
            const total = LEVELS[stage.id].length;
            const completed = done === total;
            const stars = starsInStage(stage.id);
            const maxStageStars = total * 3;
            const bossCleared = defeatedBosses.includes(String(stage.id) as BossId);
            const pct = Math.round((done / total) * 100);

            return (
              <article
                key={stage.id}
                className={`world-card${!unlocked ? " locked" : ""}${completed ? " cleared" : ""}`}
                data-stage={stage.id}
                style={
                  {
                    "--w-primary": stage.theme.primary,
                    "--w-dark": stage.theme.dark,
                    "--w-light": stage.theme.light,
                    "--w-border": stage.theme.border,
                  } as React.CSSProperties
                }
              >
                {/* แบนเนอร์ฉากแรงในชีวิตประจำวัน */}
                <div className="world-card-banner">
                  <WorldSceneArt stage={stage.id} locked={!unlocked} />
                  <div className="world-card-banner-top">
                    <span className="world-zone-pill">
                      {unlocked ? stage.icon : <Lock className="ic" />} {stage.shortLabel}
                    </span>
                    <span className="world-formula-pill">{stage.formulaBadge}</span>
                  </div>
                  <div className="world-card-banner-bottom">
                    <span className="world-star-badge">
                      <Star className="ic" style={{ fill: "#fbbf24", color: "#f59e0b" }} /> {stars}/{maxStageStars}
                    </span>
                    {bossCleared && (
                      <span className="world-boss-badge">🏅 ปราบบอสแล้ว</span>
                    )}
                    {completed && !bossCleared && (
                      <span className="world-clear-badge">
                        <Medal className="ic" /> ครบทุกด่าน
                      </span>
                    )}
                  </div>
                </div>

                {/* เนื้อหาโซน */}
                <div className="world-card-body">
                  <div>
                    <div className="world-card-kicker">{stage.title}</div>
                    <h2 className="world-card-name">{stage.worldName}</h2>
                    <p className="world-card-desc">{stage.summary}</p>

                    <div className="world-daily-box">
                      <span className="world-daily-label">ในชีวิตประจำวัน:</span>
                      <div className="world-daily-chips">
                        {stage.dailyLifeExamples.map((ex) => (
                          <span key={ex} className="world-daily-chip">
                            {ex}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="world-prog-row">
                      <span>ด่านย่อย {done}/{total}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="world-prog-track">
                      <div className="world-prog-fill" style={{ width: `${pct}%` }} />
                    </div>

                    {unlocked ? (
                      <Link href={stage.href} className="world-play-btn">
                        <Play className="ic" style={{ fill: "currentColor" }} />
                        <span>
                          {completed
                            ? "เข้าโซน (ทบทวน / ท้าบอส)"
                            : done > 0
                            ? `ลุยต่อ ด่านที่ ${done + 1}`
                            : "เข้าสู่โซนนี้"}
                        </span>
                      </Link>
                    ) : (
                      <button type="button" disabled className="world-play-btn locked">
                        <Lock className="ic" />
                        <span>ผ่านโซน {stage.id - 1} เพื่อปลดล็อก</span>
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* ปราสาทบอสรวมทุกหัวข้อ */}
        <article
          className={`final-boss-banner${finalDone ? " defeated" : ""}${!finalOpen ? " locked" : ""}`}
          data-testid="final-boss-card"
        >
          <div className="final-boss-info">
            <div className="final-boss-tag">
              <Crown className="ic" /> FINAL BOSS ARENA
            </div>
            <h2>
              {BOSS_META.final.icon} {BOSS_META.final.title}
            </h2>
            <p>
              {BOSS_META.final.subtitle} · รางวัล +{FINAL_BOSS_XP} XP และตราราชาห้องทดลอง
            </p>
            <div className="boss-medallion-row" aria-label="เหรียญบอสที่สะสมแล้ว">
              {STAGES.map((st) => {
                const got = defeatedBosses.includes(String(st.id) as BossId);
                return (
                  <span
                    key={st.id}
                    className={`boss-medallion-slot${got ? " got" : ""}`}
                    title={`${st.shortLabel}: ${got ? "ปราบบอสแล้ว" : "ยังไม่ปราบบอส"}`}
                  >
                    {got ? st.icon : st.id}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="final-boss-cta">
            {finalOpen ? (
              <Link href="/boss/final" className="world-play-btn boss-cta-btn">
                <Swords className="ic" />
                <span>{finalDone ? "ท้าบอสรวมอีกครั้ง (ปราบแล้ว 👑)" : "ท้าบอสรวมทุกโซน!"}</span>
              </Link>
            ) : (
              <button type="button" disabled className="world-play-btn locked">
                <Lock className="ic" />
                <span>ปราบบอสโซนอีก {leftBosses} ตัว</span>
              </button>
            )}
          </div>
        </article>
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
      {!teacher && (authOpen || (hydrated && !profile.fullName)) && (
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
