"use client";

import { useEffect } from "react";
import { setActiveLevel } from "@/app/lib/quests";
import type { StageId } from "@/app/lib/stages";
import { renderNetForceCanvas, resetNetForceAll, stepNetForce, updateNetForceUI } from "@/app/lib/netForce";
import { renderFrictionCanvas, resetFrictionAll, stepFriction } from "@/app/lib/friction";
import { renderMomentsCanvas, resetMomentsAll, stepMoments } from "@/app/lib/moments";
import { renderBuoyancyCanvas, resetBuoyancyAll, stepBuoyancy } from "@/app/lib/buoyancy";
import { renderWorkCanvas, resetWorkAll, stepWork } from "@/app/lib/work";
import {
  initExplorerMap,
  moveExplorer,
  renderMapCanvas,
  resetMapAll,
  stepExplorerMap,
  syncMapMission,
  updateMapUI,
} from "@/app/lib/explorerMap";

const LOOP: Record<StageId, { step: (dt: number) => void; render: () => void; reset: () => void }> = {
  1: { step: stepNetForce, render: renderNetForceCanvas, reset: resetNetForceAll },
  2: { step: stepExplorerMap, render: renderMapCanvas, reset: resetMapAll },
  3: { step: stepFriction, render: renderFrictionCanvas, reset: resetFrictionAll },
  4: { step: stepMoments, render: renderMomentsCanvas, reset: resetMomentsAll },
  5: { step: stepBuoyancy, render: renderBuoyancyCanvas, reset: resetBuoyancyAll },
  6: { step: stepWork, render: renderWorkCanvas, reset: resetWorkAll },
};

/**
 * ลูปห้องทดลองอิสระ (ใช้กับโหมดท้าทายและด่านบอส ซึ่งอยู่นอกด่านย่อยปกติ)
 * - รีเซ็ตห้องเป็นค่าเริ่มต้นทุกครั้งที่เข้า/สลับห้อง
 * - ตั้ง "ด่านที่เล่นอยู่" เป็น -1 (ไม่มีจริง) เพื่อไม่ให้การเล่นอิสระไปทำภารกิจของด่านปกติสำเร็จโดยไม่ตั้งใจ
 */
export function useLabLoop(stage: StageId): void {
  useEffect(() => {
    setActiveLevel(stage, -1);
    const { step, render, reset } = LOOP[stage];
    const cleanMap = stage === 2 ? initExplorerMap() : () => {};
    reset();
    if (stage === 2) {
      syncMapMission();
      updateMapUI();
    }
    updateNetForceUI();
    requestAnimationFrame(render);

    const onResize = () => render();
    const onKey = (e: KeyboardEvent) => {
      if (stage !== 2) return;
      const d: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
      };
      const m = d[e.key];
      if (!m) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
      e.preventDefault();
      moveExplorer(m[0], m[1]);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);

    let last = 0;
    let raf = 0;
    const tick = (ts: number) => {
      if (!last) last = ts;
      const dt = Math.min(0.05, (ts - last) / 1000);
      last = ts;
      step(dt);
      render();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      cleanMap();
      setActiveLevel(stage, null);
    };
  }, [stage]);
}
