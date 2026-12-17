"use client";

import React, { useCallback, useEffect, useRef } from "react";
import Link from "next/link";
import { STAGES, StageId } from "@/app/lib/stages";
import { openLawModal } from "@/app/lib/modal";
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
  initSpaceLab,
  stepPushGlide,
  renderSpaceCanvas,
} from "@/app/lib/spaceLab";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { NetForceLab } from "@/app/components/NetForceLab";
import { ExplorerMapLab } from "@/app/components/ExplorerMapLab";
import { SpaceLab } from "@/app/components/SpaceLab";
import { LawModal } from "@/app/components/LawModal";

interface LabPlayerProps {
  initialStage: StageId;
}

export function LabPlayer({ initialStage }: LabPlayerProps) {
  const activeTabRef = useRef<StageId>(initialStage);

  const switchTab = useCallback((tabIndex: StageId) => {
    activeTabRef.current = tabIndex;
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
  }, []);

  useEffect(() => {
    const cleanMap = initExplorerMap();
    const cleanSpace = initSpaceLab();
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
      cleanSpace();
    };
  }, [initialStage, switchTab]);

  return (
    <>
      <GameHeader
        actions={
          <>
            <Link href="/select" className="nav-link-btn">
              ← เลือกด่าน
            </Link>
            <nav className="tab-nav" role="tablist">
              {STAGES.map((stage) => (
                <button
                  key={stage.id}
                  id={`tab-btn-${stage.id}`}
                  className={`tab-btn${initialStage === stage.id ? " active" : ""}`}
                  onClick={() => switchTab(stage.id)}
                >
                  {stage.shortLabel}
                </button>
              ))}
            </nav>
            <button className="btn-law-guide" onClick={openLawModal}>
              <span>📖</span> <span>สรุปกฎฟิสิกส์ทั้งหมด</span>
            </button>
          </>
        }
      />

      <main className="main-container">
        <NetForceLab isActive={initialStage === 1} />
        <ExplorerMapLab isActive={initialStage === 2} />
        <SpaceLab isActive={initialStage === 3} />
      </main>

      <LawModal />
      <GameFooter />
    </>
  );
}
