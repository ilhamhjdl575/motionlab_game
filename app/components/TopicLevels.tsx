"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Library,
  Lock,
  Play,
  Sparkles,
  Star,
  Swords,
  Target,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STAGES, StageId } from "@/app/lib/stages";
import { LEVEL_DAILY_LIFE, STAGE_DAILY_META } from "@/app/lib/dailyLifeThemes";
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
import { WorldSceneArt } from "@/app/components/WorldSceneArt";
import { STAGE_STORY } from "@/app/lib/mascotLines";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

type SelectedTarget = number | "boss";

/** ตำแหน่งเยื้องซ้าย-กลาง-ขวา-กลาง เพื่อสร้างเส้นทางคดเคี้ยวแบบแผนที่ด่านในเกม */
const WINDING_OFFSETS = [-1, 0, 1, 0] as const;

/** หน้าเลือกด่านย่อยภายในหัวข้อ (สไตล์แผนที่เส้นทางเกม + การ์ดภารกิจ) */
export function TopicLevels({ stage }: { stage: StageId }) {
  const router = useRouter();
  const progress = useProgress();
  const info = STAGES.find((s) => s.id === stage)!;
  const stageDaily = STAGE_DAILY_META[stage];
  const levelDailyList = LEVEL_DAILY_LIFE[stage];
  const levels = LEVELS[stage];
  const { starsOf, xp } = useStars();
  const pl = playerLevel(xp);
  const defeatedBosses = useDefeatedBosses();
  const bossId = String(stage) as BossId;
  const teacher = useTeacherMode();
  const bossDone = defeatedBosses.includes(bossId);
  const briefingRef = useRef<HTMLDivElement | null>(null);

  const topicUnlocked = isStageUnlocked(stage, progress.stages);
  const doneCount = levels.filter((_, i) =>
    isLevelCompleted(stage, i, progress.levels, progress.stages)
  ).length;
  const totalZoneStars = levels.reduce((sum, _, i) => sum + starsOf(stage, i), 0);
  const maxZoneStars = levels.length * 3;
  const bossOpen = teacher || doneCount >= levels.length;

  // หาด่านปัจจุบันที่ผู้เล่นควรลุยต่อ
  const firstActiveIdx = levels.findIndex(
    (_, i) =>
      isLevelUnlocked(stage, i, progress.levels, progress.stages) &&
      !isLevelCompleted(stage, i, progress.levels, progress.stages)
  );
  const activeTarget: SelectedTarget =
    firstActiveIdx >= 0 ? firstActiveIdx : bossOpen && !bossDone ? "boss" : levels.length - 1;

  const [selected, setSelected] = useState<SelectedTarget | null>(null);
  const currentSelected: SelectedTarget = selected ?? activeTarget;

  useEffect(() => {
    if (!isStageUnlocked(stage, getCompletedStages())) {
      router.replace("/select");
    }
    void getCompletedLevelKeys;
  }, [stage, router]);

  const handleSelectNode = (target: SelectedTarget) => {
    setSelected(target);
    if (typeof window !== "undefined" && window.innerWidth < 960 && briefingRef.current) {
      briefingRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  const themeVars = {
    "--w-primary": info.theme.primary,
    "--w-dark": info.theme.dark,
    "--w-light": info.theme.light,
    "--w-border": info.theme.border,
  } as React.CSSProperties;

  return (
    <div className="game-shell game-world-bg" data-stage={stage} style={themeVars}>
      <GameHeader
        title={`MotionLab — ${info.shortLabel}: ${info.worldName}`}
        subtitle={`${info.title} · เลือกด่านย่อยเพื่อทดลองและสะสมดาว`}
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
              ← แผนที่เมือง
            </Link>
          </>
        }
      />

      <main className="select-main">
        {/* แบนเนอร์โซนแรงในชีวิตประจำวัน */}
        <section className="zone-hero-banner" data-stage={stage}>
          <div className="zone-hero-bg">
            <WorldSceneArt stage={stage} />
            <div className="zone-hero-scrim" />
          </div>

          <div className="zone-hero-content">
            <div className="zone-hero-top">
              <span className="zone-hero-badge">
                {info.icon} {info.shortLabel}
              </span>
              <span className="zone-hero-formula">{info.formulaBadge}</span>
              <div className="zone-hero-stats">
                <span className="zone-stat-pill">
                  <Star className="ic" style={{ fill: "#fbbf24", color: "#f59e0b" }} /> {totalZoneStars}/{maxZoneStars}
                </span>
                <span className="zone-stat-pill">
                  <Sparkles className="ic" /> {doneCount}/{levels.length} ด่าน
                </span>
                <span className="zone-stat-pill xp" title={`อีก ${pl.need - pl.into} XP เลื่อนระดับ`}>
                  <Zap className="ic" /> LV.{pl.level}
                </span>
              </div>
            </div>

            <h1 className="zone-hero-title">{info.worldName}</h1>
            <p className="zone-hero-sub">
              📍 {stageDaily.placeTag} · {info.title}
            </p>
            <div className="zone-hero-question">
              💡 {stageDaily.dailyQuestion}
            </div>

            <div className="zone-hero-daily">
              {info.dailyLifeExamples.map((ex) => (
                <span key={ex} className="zone-daily-tag">
                  ⚡ {ex}
                </span>
              ))}
            </div>

            <div className="zone-hero-progress">
              <div
                className="zone-hero-prog-track"
                role="progressbar"
                aria-valuenow={doneCount}
                aria-valuemin={0}
                aria-valuemax={levels.length}
              >
                <div
                  className="zone-hero-prog-fill"
                  style={{ width: `${(doneCount / levels.length) * 100}%` }}
                />
              </div>
              <span className="zone-hero-prog-pct">
                {Math.round((doneCount / levels.length) * 100)}%
              </span>
            </div>
          </div>
        </section>

        {/* คำพูดเปิดภารกิจของน้องมวล */}
        <div className="story-bubble zone-story-bubble">
          <Mascot mood={doneCount >= levels.length ? "cheer" : "happy"} size={50} />
          <p>{STAGE_STORY[stage]}</p>
        </div>

        {!topicUnlocked ? (
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            <Lock className="ic" /> โซนนี้ยังไม่ปลดล็อก กำลังพากลับไปแผนที่เมือง...
          </div>
        ) : (
          <div className="stage-map-workspace">
            {/* ซ้าย: เส้นทางด่านย่อยแบบเกมคดเคี้ยว */}
            <section className={`stage-path-board stage-env-${stage}`} aria-label="แผนที่เส้นทางด่านย่อย">
              <div className="stage-path-header">
                <span className="stage-path-badge">STAGE MAP</span>
                <span>เส้นทางภารกิจใน{stageDaily.placeTag} — คลิกด่านเพื่อดูรายละเอียด</span>
              </div>

              <div className="stage-path-trail">
                {levels.map((level, i) => {
                  const unlocked = isLevelUnlocked(stage, i, progress.levels, progress.stages);
                  const completed = isLevelCompleted(stage, i, progress.levels, progress.stages);
                  const isActive = activeTarget === i;
                  const isSelected = currentSelected === i;
                  const stars = starsOf(stage, i);
                  const fmt = FORMAT_INFO[level.format];
                  const dl = levelDailyList[i];
                  const offset = WINDING_OFFSETS[i % WINDING_OFFSETS.length];
                  const state = completed ? "done" : unlocked ? "open" : "locked";

                  return (
                    <div
                      key={level.title}
                      className={`path-row offset-${offset === -1 ? "left" : offset === 1 ? "right" : "center"}`}
                    >
                      {i > 0 && (
                        <div
                          className={`path-connector${
                            isLevelCompleted(stage, i - 1, progress.levels, progress.stages) ? " lit" : ""
                          }`}
                          aria-hidden="true"
                        />
                      )}

                      <button
                        type="button"
                        onClick={() => handleSelectNode(i)}
                        className={`stage-node-btn ${state}${isSelected ? " selected" : ""}${isActive ? " active-now" : ""}`}
                        aria-pressed={isSelected}
                        aria-label={`ด่านย่อย ${i + 1}: ${dl?.sceneTitle ?? level.title}${!unlocked ? " (ล็อกอยู่)" : ""}`}
                      >
                        {isActive && (
                          <span className="node-mascot-float" aria-hidden="true">
                            <Mascot mood="happy" size={34} />
                          </span>
                        )}

                        <span className="stage-node-disc">
                          {unlocked ? (
                            <span className="stage-node-num">{i + 1}</span>
                          ) : (
                            <Lock className="ic" />
                          )}
                          {dl && (
                            <span className="stage-node-daily-ic" aria-hidden="true">
                              {dl.icon}
                            </span>
                          )}
                          {completed && (
                            <span className="stage-node-check" aria-hidden="true">
                              <CheckCircle2 className="ic" />
                            </span>
                          )}
                        </span>

                        <span className="stage-node-stars" aria-label={`${stars} จาก 3 ดาว`}>
                          {[1, 2, 3].map((n) => (
                            <Star
                              key={n}
                              className={`ic node-star${completed && n <= stars ? " on" : ""}`}
                            />
                          ))}
                        </span>

                        <span className="stage-node-label">
                          <span className="stage-node-title">{dl?.sceneTitle ?? level.title}</span>
                          <span className="stage-node-sub">
                            <fmt.icon className="ic" /> {level.title} · {level.difficulty}
                          </span>
                        </span>
                      </button>
                    </div>
                  );
                })}

                {/* โหนดด่านบอสประจำโซน */}
                <div className="path-row offset-center">
                  <div className={`path-connector${bossOpen ? " lit" : ""}`} aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => handleSelectNode("boss")}
                    data-testid="boss-card"
                    className={`stage-node-btn boss ${bossDone ? "done" : bossOpen ? "open" : "locked"}${
                      currentSelected === "boss" ? " selected" : ""
                    }${activeTarget === "boss" ? " active-now" : ""}`}
                    aria-pressed={currentSelected === "boss"}
                    aria-label={`ด่านบอส: ${BOSS_META[bossId].title}`}
                  >
                    {activeTarget === "boss" && (
                      <span className="node-mascot-float" aria-hidden="true">
                        <Mascot mood="cheer" size={34} />
                      </span>
                    )}

                    <span className="stage-node-disc boss-disc">
                      {bossOpen ? (
                        <span className="stage-node-emoji">{BOSS_META[bossId].icon}</span>
                      ) : (
                        <Lock className="ic" />
                      )}
                    </span>

                    <span className="stage-node-label">
                      <span className="stage-node-title">
                        {bossDone ? "🏅 ปราบบอสแล้ว!" : "⚔️ ด่านบอสประจำโซน"}
                      </span>
                      <span className="stage-node-sub">{BOSS_META[bossId].title}</span>
                    </span>
                  </button>
                </div>
              </div>
            </section>

            {/* ขวา: การ์ดภารกิจด่านที่เลือก (Sticky Mission Briefing) */}
            <aside className="mission-briefing-aside" ref={briefingRef}>
              {currentSelected === "boss" ? (
                <div className={`mission-briefing-card boss${bossDone ? " defeated" : ""}${!bossOpen ? " locked" : ""}`}>
                  <div className="briefing-top">
                    <span className="briefing-pill boss">
                      <Swords className="ic" /> BOSS STAGE
                    </span>
                    <span className="briefing-reward">+{BOSS_XP} XP</span>
                  </div>

                  <div className="briefing-icon-hero">{BOSS_META[bossId].icon}</div>
                  <h2 className="briefing-title">{BOSS_META[bossId].title}</h2>
                  <p className="briefing-desc">
                    {BOSS_META[bossId].subtitle} · ด่านโบนัสสุดท้าทาย รวมความรู้ทุกด่านย่อยของ{info.shortLabel}
                  </p>

                  <div className="briefing-objectives">
                    <div className="briefing-obj-head">
                      <Target className="ic" /> รางวัลเมื่อปราบบอส
                    </div>
                    <ul>
                      <li>รับโบนัส +{BOSS_XP} XP ทันที</li>
                      <li>ปลดล็อกเหรียญบอสประจำ{info.shortLabel} (🏅)</li>
                      <li>สะสมครบ 6 โซน เพื่อเปิดปราสาทบอสรวม</li>
                    </ul>
                  </div>

                  {bossOpen ? (
                    <Link href={`/boss/${stage}`} className="world-play-btn boss-cta-btn">
                      <Swords className="ic" />
                      <span>{bossDone ? "ปราบแล้ว 🏅 ท้าสู้อีกครั้ง" : "เข้าท้าด่านบอส!"}</span>
                    </Link>
                  ) : (
                    <button type="button" disabled className="world-play-btn locked">
                      <Lock className="ic" />
                      <span>ผ่านด่านย่อยอีก {levels.length - doneCount} ด่านเพื่อเปิดบอส</span>
                    </button>
                  )}
                </div>
              ) : (
                (() => {
                  const idx = currentSelected;
                  const level = levels[idx];
                  const dl = levelDailyList[idx];
                  const unlocked = isLevelUnlocked(stage, idx, progress.levels, progress.stages);
                  const completed = isLevelCompleted(stage, idx, progress.levels, progress.stages);
                  const stars = starsOf(stage, idx);
                  const fmt = FORMAT_INFO[level.format];

                  return (
                    <div className={`mission-briefing-card${!unlocked ? " locked" : ""}${completed ? " cleared" : ""}`}>
                      <div className="briefing-top">
                        <span className="briefing-pill">
                          {info.shortLabel} · ด่านที่ {idx + 1}/{levels.length}
                        </span>
                        <span className="quest-level-diff">{level.difficulty}</span>
                      </div>

                      <h2 className="briefing-title">
                        {dl ? `${dl.icon} ${dl.sceneTitle}` : level.title}
                      </h2>
                      <div className="briefing-physics-topic">
                        แนวคิดฟิสิกส์: <strong>{level.title}</strong>
                      </div>

                      {dl && (
                        <div className="briefing-daily-box">
                          <div className="briefing-daily-head">🌍 แรงในชีวิตประจำวัน</div>
                          <p>{dl.story}</p>
                        </div>
                      )}

                      <div className="briefing-format">
                        <fmt.icon className="ic" />
                        <span>{fmt.label}</span>
                      </div>
                      <p className="briefing-desc">{fmt.intro}</p>

                      <div className="briefing-stars-box">
                        <span className="briefing-stars-label">ดาวที่ได้:</span>
                        <span className="star-row" aria-label={`${stars} ดาว`}>
                          {[1, 2, 3].map((n) => (
                            <Star key={n} className={`star${completed && n <= stars ? " on" : ""}`} />
                          ))}
                        </span>
                        {completed && (
                          <span className="stage-done-pill">
                            <CheckCircle2 className="ic" /> ผ่านแล้ว
                          </span>
                        )}
                      </div>

                      <div className="briefing-objectives">
                        <div className="briefing-obj-head">
                          <Target className="ic" /> ภารกิจในด่านนี้ ({level.quests.length} ข้อ)
                        </div>
                        <ul>
                          {level.quests.map((q) => (
                            <li key={q.id}>{q.title}</li>
                          ))}
                        </ul>
                      </div>

                      {unlocked ? (
                        <Link href={`/lab/${stage}/${idx + 1}`} className="world-play-btn">
                          <Play className="ic" style={{ fill: "currentColor" }} />
                          <span>
                            {completed
                              ? `เล่นทบทวนด่านที่ ${idx + 1}`
                              : `เริ่มลุยด่านที่ ${idx + 1}!`}
                          </span>
                        </Link>
                      ) : (
                        <button type="button" disabled className="world-play-btn locked">
                          <Lock className="ic" />
                          <span>ต้องผ่านด่านที่ {idx} ก่อน</span>
                        </button>
                      )}
                    </div>
                  );
                })()
              )}
            </aside>
          </div>
        )}
      </main>

      <GameFooter />
    </div>
  );
}
