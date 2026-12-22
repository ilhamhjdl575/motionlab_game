"use client";

import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BookOpen, Brain, CheckCircle2, Lock, Play, Target, Trophy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STAGES, StageId } from "@/app/lib/stages";
import { openLawModal } from "@/app/lib/modal";
import {
  isLevelCompleted,
  isLevelUnlocked,
  getCompletedLevelKeys,
  getCompletedStages,
  useProgress,
} from "@/app/lib/progress";
import {
  updateNetForceUI,
  resetNetForceAll,
  setNetForceMass,
  snapshotNetForce,
  stepNetForce,
  renderNetForceCanvas,
} from "@/app/lib/netForce";
import {
  moveExplorer,
  stepExplorerMap,
  updateMapUI,
  renderMapCanvas,
  initExplorerMap,
  resetMapAll,
  getMission,
  setExplorerSpeed,
  snapshotMap,
  subscribeMission,
  syncMapMission,
} from "@/app/lib/explorerMap";
import {
  stepFriction,
  renderFrictionCanvas,
  resetFrictionAll,
  setFrictionMass,
  setFrictionSurface,
  snapshotFriction,
} from "@/app/lib/friction";
import {
  stepBuoyancy,
  renderBuoyancyCanvas,
  resetBuoyancyAll,
  applyBuoyancyGuidedPreset,
  snapshotBuoyancy,
} from "@/app/lib/buoyancy";
import {
  stepMoments,
  renderMomentsCanvas,
  resetMomentsAll,
  applyMomentsGuidedPreset,
  snapshotMoments,
} from "@/app/lib/moments";
import {
  stepWork,
  renderWorkCanvas,
  resetWorkAll,
  applyWorkGuidedPreset,
  snapshotWork,
} from "@/app/lib/work";
import { BuoyancyLab } from "@/app/components/BuoyancyLab";
import { MomentsLab } from "@/app/components/MomentsLab";
import { WorkLab } from "@/app/components/WorkLab";
import { SoundToggle } from "@/app/components/SoundToggle";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { NetForceLab } from "@/app/components/NetForceLab";
import { ExplorerMapLab } from "@/app/components/ExplorerMapLab";
import { FrictionLab } from "@/app/components/FrictionLab";
import { LawModal } from "@/app/components/LawModal";
import { QuestPanel, useDoneQuests } from "@/app/components/QuestPanel";
import {
  LEVELS,
  FORMAT_INFO,
  QUESTS_SYNCED_EVENT,
  QUESTS_UPDATED_EVENT,
  areLevelQuestsComplete,
  getDoneQuestIds,
  setActiveLevel,
} from "@/app/lib/quests";
import type { SnapshotFn } from "@/app/components/LevelBody";

const SNAPSHOTS: Record<StageId, SnapshotFn> = {
  1: snapshotNetForce,
  2: snapshotMap,
  3: snapshotFriction,
  4: snapshotMoments,
  5: snapshotBuoyancy,
  6: snapshotWork,
};

/** ตั้งค่าห้องทดลองให้ตรงกับด่านย่อยแบบนำทาง (ตัวแปรที่ล็อกไว้) */
function applyGuidedPreset(stage: StageId): void {
  if (stage === 1) setNetForceMass(10);
  else if (stage === 2) setExplorerSpeed(10);
  else if (stage === 3) {
    setFrictionMass(10);
    setFrictionSurface("wood");
  } else if (stage === 4) applyMomentsGuidedPreset();
  else if (stage === 5) applyBuoyancyGuidedPreset();
  else applyWorkGuidedPreset();
}

/** เวลา (วินาที) ที่ให้ดูผลลัพธ์หลังทำภารกิจเสร็จ ก่อนรีเซ็ตห้องทดลอง */
const RESULT_VIEW_SECONDS = 15;

const RENDERERS: Record<StageId, () => void> = {
  1: renderNetForceCanvas,
  2: renderMapCanvas,
  3: renderFrictionCanvas,
  4: renderMomentsCanvas,
  5: renderBuoyancyCanvas,
  6: renderWorkCanvas,
};

interface LabPlayerProps {
  stage: StageId;
  /** ด่านย่อย เริ่มที่ 0 */
  level: number;
}

export function LabPlayer({ stage, level }: LabPlayerProps) {
  const router = useRouter();
  const progress = useProgress();
  const levels = LEVELS[stage];
  const levelInfo = levels[level];
  const stageInfo = STAGES.find((s) => s.id === stage)!;

  // false ตอน SSR/hydrate, true หลัง mount — กัน mismatch จาก sessionStorage (โหมดครู) ที่อ่านได้เฉพาะฝั่งไคลเอนต์
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const authorized =
    hydrated && isLevelUnlocked(stage, level, progress.levels, progress.stages);
  const levelDone = isLevelCompleted(stage, level, progress.levels, progress.stages);
  const nextLevel = level + 1 < levels.length ? level + 1 : null;

  // เข้าด่านย่อยที่ยังไม่ปลดล็อก → กลับหน้าเลือกด่านย่อย (อ่านตรงจาก localStorage ไม่ใช้ snapshot ช่วง hydrate)
  useEffect(() => {
    const stages = getCompletedStages();
    const keys = getCompletedLevelKeys();
    if (!isLevelUnlocked(stage, level, keys, stages)) {
      router.replace(`/topic/${stage}`);
    }
  }, [stage, level, router]);

  useEffect(() => {
    if (!authorized) return;

    setActiveLevel(stage, level);
    const cleanMap = initExplorerMap();
    syncMapMission();
    updateNetForceUI();
    updateMapUI();
    if (levelInfo.format === "guided") applyGuidedPreset(stage);
    requestAnimationFrame(() => RENDERERS[stage]());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (stage !== 2) return;
      if (e.key === "ArrowUp") {
        e.preventDefault();
        moveExplorer(0, -1);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        moveExplorer(0, 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        moveExplorer(-1, 0);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        moveExplorer(1, 0);
      }
    };

    const handleResize = () => RENDERERS[stage]();

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize);

    let lastTime = 0;
    let rafId = 0;

    const mainLoop = (ts: number) => {
      if (!lastTime) lastTime = ts;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;

      if (stage === 1) {
        stepNetForce(dt);
        renderNetForceCanvas();
      } else if (stage === 2) {
        stepExplorerMap(dt);
      } else if (stage === 3) {
        stepFriction(dt);
        renderFrictionCanvas();
      } else if (stage === 4) {
        stepMoments(dt);
        renderMomentsCanvas();
      } else if (stage === 5) {
        stepBuoyancy(dt);
        renderBuoyancyCanvas();
      } else {
        stepWork(dt);
        renderWorkCanvas();
      }

      rafId = requestAnimationFrame(mainLoop);
    };

    rafId = requestAnimationFrame(mainLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      cleanMap();
      setActiveLevel(stage, null);
    };
  }, [authorized, stage, level, levelInfo.format]);

  // ทำภารกิจเสร็จแต่ละข้อ → ให้ดูผลลัพธ์ได้สูงสุด 15 วินาที แล้วคืนห้องทดลองเป็นค่าเริ่มต้น
  // รีเซ็ตทันทีเมื่อผู้เล่นกด "ถัดไป" หรือไปทำแบบทดสอบ (ถ้าไม่กด ภารกิจถัดไปจะยังไม่ขึ้นจนกว่าจะครบเวลา)
  // ทำภารกิจเสร็จอีกข้อระหว่างนับ จะเริ่มนับ 15 วินาทีใหม่
  const [resetIn, setResetIn] = useState<number | null>(null);
  const deadlineRef = useRef<number | null>(null);

  const resetNow = useCallback(() => {
    deadlineRef.current = null;
    setResetIn(null);
    if (stage === 1) resetNetForceAll();
    else if (stage === 2) {
      resetMapAll();
      syncMapMission(); // ขึ้นภารกิจถัดไปพร้อมกับรีเซ็ต
    } else if (stage === 3) resetFrictionAll();
    else if (stage === 4) resetMomentsAll();
    else if (stage === 5) resetBuoyancyAll();
    else resetWorkAll();
    if (levelInfo.format === "guided") applyGuidedPreset(stage);
  }, [stage, levelInfo.format]);

  useEffect(() => {
    if (!authorized) return;
    let doneCount = getDoneQuestIds().length;

    const onQuestsUpdated = () => {
      const count = getDoneQuestIds().length;
      if (count > doneCount) {
        deadlineRef.current = Date.now() + RESULT_VIEW_SECONDS * 1000;
        setResetIn(RESULT_VIEW_SECONDS);
      }
      doneCount = count;
    };

    const timer = window.setInterval(() => {
      const deadline = deadlineRef.current;
      if (deadline === null) return;
      const left = Math.ceil((deadline - Date.now()) / 1000);
      if (left > 0) setResetIn(left);
      else resetNow();
    }, 250);

    // ซิงก์จากเซิร์ฟเวอร์เปลี่ยนจำนวนภารกิจที่ทำแล้ว: ปรับฐานนับใหม่ ไม่ถือว่าเพิ่งทำภารกิจสำเร็จ
    const onQuestsSynced = () => {
      doneCount = getDoneQuestIds().length;
    };

    window.addEventListener(QUESTS_UPDATED_EVENT, onQuestsUpdated);
    window.addEventListener(QUESTS_SYNCED_EVENT, onQuestsSynced);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener(QUESTS_UPDATED_EVENT, onQuestsUpdated);
      window.removeEventListener(QUESTS_SYNCED_EVENT, onQuestsSynced);
    };
  }, [authorized, resetNow]);

  const mission = useSyncExternalStore(subscribeMission, getMission, () => 1);
  const doneQuests = useDoneQuests();
  const questsDone = areLevelQuestsComplete(stage, level, doneQuests);
  const fmtInfo = FORMAT_INFO[levelInfo.format];
  const themeVars = {
    "--w-primary": stageInfo.theme.primary,
    "--w-dark": stageInfo.theme.dark,
    "--w-light": stageInfo.theme.light,
    "--w-border": stageInfo.theme.border,
  } as React.CSSProperties;

  return (
    <div className="lab-room-shell" data-stage={stage} style={themeVars}>
      <GameHeader
        title={`MotionLab — ${stageInfo.shortLabel}: ${stageInfo.worldName}`}
        subtitle={`ด่านย่อย ${level + 1}/${levels.length}: ${levelInfo.title} (${levelInfo.difficulty})`}
        actions={
          <>
            <SoundToggle />
            <Link href={`/topic/${stage}`} className="nav-link-btn">
              ← เลือกด่านย่อย
            </Link>
            <button className="btn-law-guide" onClick={openLawModal}>
              <span><BookOpen className="ic" /></span> <span>สิ่งที่ต้องรู้ในด่าน &amp; หัวข้อ</span>
            </button>
          </>
        }
      />

      {!hydrated ? (
        <main className="main-container" />
      ) : !authorized ? (
        <main className="main-container">
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            <div style={{ fontSize: "2rem", marginBottom: "8px" }}><Lock className="ic" /></div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>
              ด่านย่อยนี้ยังไม่ปลดล็อก กำลังพากลับไปหน้าเลือกด่านย่อย...
            </div>
          </div>
        </main>
      ) : (
        <main className="main-container with-sidebar">
          <div className="lab-stage-strip">
            <div className="lab-stage-strip-left">
              <span className="lab-strip-zone">
                {stageInfo.icon} {stageInfo.shortLabel}: {stageInfo.worldName}
              </span>
              <span className="lab-strip-level">
                ด่าน {level + 1}/{levels.length} · {levelInfo.title}
              </span>
            </div>
            <div className="lab-stage-strip-right">
              <span className="lab-strip-format">
                <fmtInfo.icon className="ic" /> {fmtInfo.label}
              </span>
              <span className="lab-strip-formula">{stageInfo.formulaBadge}</span>
            </div>
          </div>

          <div className="lab-workspace-grid">
            <div className="lab-workspace-main" data-level-format={levelInfo.format}>
              <NetForceLab isActive={stage === 1} />
              <ExplorerMapLab isActive={stage === 2} />
              <FrictionLab isActive={stage === 3} />
              <MomentsLab isActive={stage === 4} />
              <BuoyancyLab isActive={stage === 5} />
              <WorkLab isActive={stage === 6} />

              <div className="stage-clear-banner">
                <div>
                  <div style={{ fontWeight: 800, fontSize: "1rem", color: "var(--text-emerald)" }}>
                    {levelDone
                      ? <><CheckCircle2 className="ic" /> ผ่านด่านย่อย {level + 1} แล้ว</>
                      : questsDone
                      ? <><Brain className="ic" /> ทำภารกิจครบแล้ว! ไปทำแบบทดสอบด่านย่อย {level + 1}</>
                      : <><Target className="ic" /> ทำภารกิจการทดลองให้ครบก่อน จึงจะทำแบบทดสอบได้</>}
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--text-emerald)" }}>
                    {levelDone
                      ? nextLevel !== null
                        ? `ปลดล็อกด่านย่อย ${nextLevel + 1} เรียบร้อยแล้ว`
                        : <><Trophy className="ic" /> คุณผ่านครบทุกด่านย่อยของหัวข้อนี้แล้ว</>
                      : "ภารกิจครบแล้วจึงจะปลดล็อกแบบทดสอบ และตอบถูกเพื่อไปด่านย่อยถัดไป"}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {questsDone || levelDone ? (
                    <Link
                      href={`/quiz/${stage}/${level + 1}`}
                      className="btn btn-green"
                      style={{ textDecoration: "none" }}
                      onClick={resetNow}
                    >
                      <Brain className="ic" /> {levelDone ? "ทำแบบทดสอบซ้ำ" : "ไปทำแบบทดสอบ"}
                    </Link>
                  ) : (
                    <button type="button" className="btn btn-slate" disabled>
                      <Lock className="ic" /> ทำภารกิจให้ครบก่อน
                    </button>
                  )}
                  {levelDone && (
                    <Link
                      href={nextLevel !== null ? `/lab/${stage}/${nextLevel + 1}` : `/topic/${stage}`}
                      className="btn btn-green"
                      style={{ textDecoration: "none" }}
                    >
                      {nextLevel !== null ? <><Play className="ic" /> ไปด่านย่อย {nextLevel + 1}</> : <><Trophy className="ic" /> กลับไปเลือกด่านย่อย</>}
                    </Link>
                  )}
                </div>
              </div>
            </div>

            <div className="lab-workspace-aside">
              <QuestPanel
                stage={stage}
                levelIndex={level}
                activeQuest={stage === 2 ? mission : undefined}
                snapshot={SNAPSHOTS[stage]}
                resetIn={resetIn}
                onResetNow={resetNow}
              />
            </div>
          </div>
        </main>
      )}

      <LawModal stage={stage} level={level} />
      <GameFooter />
    </div>
  );
}
