"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STAGES, StageId } from "@/app/lib/stages";
import { openLawModal } from "@/app/lib/modal";
import {
  PROGRESS_UPDATED_EVENT,
  getCompletedStages,
  isStageUnlocked,
} from "@/app/lib/progress";
import {
  updateNetForceUI,
  stepNetForce,
  renderNetForceCanvas,
} from "@/app/lib/netForce";
import {
  moveExplorer,
  stepExplorerMap,
  updateMapUI,
  renderMapCanvas,
  initExplorerMap,
} from "@/app/lib/explorerMap";
import {
  setSpacePushDir,
  releaseSpacePushDir,
  stepPushGlide,
  renderSpaceCanvas,
} from "@/app/lib/spaceLab";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { NetForceLab } from "@/app/components/NetForceLab";
import { ExplorerMapLab } from "@/app/components/ExplorerMapLab";
import { SpaceLab } from "@/app/components/SpaceLab";
import { LawModal } from "@/app/components/LawModal";
import { QuestPanel, useDoneQuests } from "@/app/components/QuestPanel";
import { areQuestsComplete } from "@/app/lib/quests";

interface LabPlayerProps {
  initialStage: StageId;
}

export function LabPlayer({ initialStage }: LabPlayerProps) {
  const router = useRouter();
  const activeTabRef = useRef<StageId>(initialStage);
  const [currentStage, setCurrentStage] = useState<StageId>(initialStage);
  const [completedStages, setCompletedStages] = useState<StageId[]>([]);
  const [authorized, setAuthorized] = useState<boolean>(initialStage === 1);

  const switchTab = useCallback(
    (tabIndex: StageId) => {
      const completed = getCompletedStages();
      if (!isStageUnlocked(tabIndex, completed)) return;

      activeTabRef.current = tabIndex;
      setCurrentStage(tabIndex);
      for (let i = 1; i <= 3; i++) {
        const panel = document.getElementById("tab-panel-" + i);
        const btn = document.getElementById("tab-btn-" + i);
        if (i === tabIndex) {
          panel?.classList.add("active");
          btn?.classList.add("active");
        } else {
          panel?.classList.remove("active");
          btn?.classList.remove("active");
        }
      }

      requestAnimationFrame(() => {
        if (tabIndex === 1) renderNetForceCanvas();
        if (tabIndex === 2) renderMapCanvas();
        if (tabIndex === 3) renderSpaceCanvas();
      });
    },
    []
  );

  useEffect(() => {
    const completed = getCompletedStages();
    setCompletedStages(completed);

    if (!isStageUnlocked(initialStage, completed)) {
      setAuthorized(false);
      router.replace("/select");
      return;
    }
    setAuthorized(true);

    const onProgressUpdate = () => {
      setCompletedStages(getCompletedStages());
    };
    window.addEventListener(PROGRESS_UPDATED_EVENT, onProgressUpdate);
    return () => {
      window.removeEventListener(PROGRESS_UPDATED_EVENT, onProgressUpdate);
    };
  }, [initialStage, router]);

  useEffect(() => {
    if (!authorized) return;

    const cleanMap = initExplorerMap();
    updateNetForceUI();
    updateMapUI();
    switchTab(initialStage);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTabRef.current === 2) {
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
      } else if (activeTabRef.current === 3) {
        if (e.key === "ArrowLeft") setSpacePushDir(-1);
        else if (e.key === "ArrowRight") setSpacePushDir(1);
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (activeTabRef.current === 3) {
        if (e.key === "ArrowLeft") releaseSpacePushDir(-1);
        if (e.key === "ArrowRight") releaseSpacePushDir(1);
      }
    };

    const handleResize = () => {
      if (activeTabRef.current === 1) renderNetForceCanvas();
      if (activeTabRef.current === 2) renderMapCanvas();
      if (activeTabRef.current === 3) renderSpaceCanvas();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("resize", handleResize);

    let lastTime = 0;
    let rafId = 0;

    const mainLoop = (ts: number) => {
      if (!lastTime) lastTime = ts;
      const dt = Math.min(0.05, (ts - lastTime) / 1000);
      lastTime = ts;

      if (activeTabRef.current === 1) {
        stepNetForce(dt);
        renderNetForceCanvas();
      } else if (activeTabRef.current === 2) {
        stepExplorerMap(dt);
      } else if (activeTabRef.current === 3) {
        stepPushGlide(dt);
        renderSpaceCanvas();
      }

      rafId = requestAnimationFrame(mainLoop);
    };

    rafId = requestAnimationFrame(mainLoop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("resize", handleResize);
      cleanMap();
    };
  }, [authorized, initialStage, switchTab]);

  const doneQuests = useDoneQuests();
  const questsDone = areQuestsComplete(currentStage, doneQuests);
  const isCurrentCompleted = completedStages.includes(currentStage);
  const nextStage = currentStage < 3 ? ((currentStage + 1) as StageId) : null;

  return (
    <>
      <GameHeader
        actions={
          <>
            <Link href="/select" className="nav-link-btn">
              ← เลือกด่าน
            </Link>
            <nav className="tab-nav" role="tablist">
              {STAGES.map((stage) => {
                const unlocked = isStageUnlocked(stage.id, completedStages);
                const done = completedStages.includes(stage.id);
                return (
                  <button
                    key={stage.id}
                    id={`tab-btn-${stage.id}`}
                    disabled={!unlocked}
                    className={`tab-btn${currentStage === stage.id ? " active" : ""}`}
                    onClick={() => switchTab(stage.id)}
                    title={
                      unlocked
                        ? stage.title
                        : `ต้องผ่านด่านที่ ${stage.id - 1} ก่อน`
                    }
                  >
                    {!unlocked ? "🔒 " : done ? "✅ " : ""}
                    {stage.shortLabel}
                  </button>
                );
              })}
            </nav>
            <button className="btn-law-guide" onClick={openLawModal}>
              <span>📖</span> <span>สรุปกฎฟิสิกส์ทั้งหมด</span>
            </button>
          </>
        }
      />

      {!authorized ? (
        <main className="main-container">
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            <div style={{ fontSize: "2rem", marginBottom: "8px" }}>🔒</div>
            <div style={{ fontWeight: 700, fontSize: "1.1rem" }}>
              ด่านนี้ยังไม่ปลดล็อก กำลังพากลับไปหน้าเลือกด่าน...
            </div>
          </div>
        </main>
      ) : (
        <main className="main-container with-sidebar">
          <div className="lab-workspace-grid">
            <div className="lab-workspace-main">
              <NetForceLab isActive={currentStage === 1} />
              <ExplorerMapLab isActive={currentStage === 2} />
              <SpaceLab isActive={currentStage === 3} />

              <div className="stage-clear-banner">
            <div>
              <div
                style={{ fontWeight: 800, fontSize: "1rem", color: "#065f46" }}
              >
                {isCurrentCompleted
                  ? `✅ ผ่านด่านที่ ${currentStage} แล้ว`
                  : questsDone
                  ? `🧠 ทำภารกิจครบแล้ว! ไปทำแบบทดสอบด่านที่ ${currentStage}`
                  : `🎯 ทำภารกิจการทดลองให้ครบก่อน จึงจะทำแบบทดสอบได้`}
              </div>
              <div style={{ fontSize: "0.84rem", color: "#047857" }}>
                {isCurrentCompleted
                  ? nextStage
                    ? `ปลดล็อกด่านที่ ${nextStage} เรียบร้อยแล้ว`
                    : "🏆 คุณผ่านครบทุกด่านแล้ว"
                  : "ภารกิจครบแล้วจึงจะปลดล็อกแบบทดสอบ และตอบถูกเพื่อไปด่านถัดไป"}
              </div>
            </div>

            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {questsDone || isCurrentCompleted ? (
                <Link
                  href={`/quiz/${currentStage}`}
                  className="btn btn-green"
                  style={{ textDecoration: "none" }}
                >
                  🧠 {isCurrentCompleted ? "ทำแบบทดสอบซ้ำ" : "ไปทำแบบทดสอบ"}
                </Link>
              ) : (
                <button type="button" className="btn btn-slate" disabled>
                  🔒 ทำภารกิจให้ครบก่อน
                </button>
              )}
              {isCurrentCompleted && nextStage && (
                <button
                  type="button"
                  className="btn btn-green"
                  onClick={() => switchTab(nextStage)}
                >
                  ▶ ไปด่านที่ {nextStage}
                </button>
              )}
            </div>
          </div>
            </div>

            <div className="lab-workspace-aside">
              <QuestPanel stage={currentStage} />
            </div>
          </div>
        </main>
      )}

      <LawModal />
      <GameFooter />
    </>
  );
}
