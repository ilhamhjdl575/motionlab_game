"use client";

import React from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { StageId } from "@/app/lib/stages";
import type { ChallengeLab } from "@/app/lib/challengeLabs";
import { openLawModal } from "@/app/lib/modal";
import { useLabLoop } from "@/app/lib/useLabLoop";
import { NetForceLab } from "@/app/components/NetForceLab";
import { FrictionLab } from "@/app/components/FrictionLab";
import { MomentsLab } from "@/app/components/MomentsLab";
import { BuoyancyLab } from "@/app/components/BuoyancyLab";
import { WorkLab } from "@/app/components/WorkLab";
import { ForceChallenge } from "@/app/components/ForceChallenge";
import { FrictionChallenge } from "@/app/components/FrictionChallenge";
import { MomentsChallenge } from "@/app/components/MomentsChallenge";
import { BuoyancyChallenge } from "@/app/components/BuoyancyChallenge";
import { WorkChallenge } from "@/app/components/WorkChallenge";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { LawModal } from "@/app/components/LawModal";
import { SoundToggle } from "@/app/components/SoundToggle";

/**
 * ห้องทดลองอิสระสำหรับโหมดท้าทาย (นอกด่านปกติ)
 * - ตั้ง "ด่านที่เล่นอยู่" เป็นค่าที่ไม่มีจริง (-1) เพื่อไม่ให้การเล่นอิสระไปทำภารกิจของด่านปกติสำเร็จโดยไม่ตั้งใจ
 * - ตัวควบคุมไม่ถูกล็อก (ไม่มี data-level-format="guided")
 */
export function ChallengePlayer({ lab }: { lab: ChallengeLab }) {
  const stage: StageId = lab.stage;

  useLabLoop(stage);

  return (
    <>
      <GameHeader
        title={`MotionLab — โหมดท้าทาย`}
        subtitle={lab.title}
        actions={
          <>
            <SoundToggle />
            <Link href="/challenge" className="nav-link-btn">← เลือกห้องท้าทาย</Link>
            <button className="btn-law-guide" onClick={openLawModal}>
              <span><BookOpen className="ic" /></span> <span>สิ่งที่ต้องรู้</span>
            </button>
          </>
        }
      />
      <main className="main-container">
        <div className="lab-workspace-main">
          <NetForceLab isActive={stage === 1} />
          <FrictionLab isActive={stage === 3} />
          <MomentsLab isActive={stage === 4} />
          <BuoyancyLab isActive={stage === 5} />
          <WorkLab isActive={stage === 6} />
          {stage === 1 && <ForceChallenge />}
          {stage === 3 && <FrictionChallenge />}
          {stage === 4 && <MomentsChallenge />}
          {stage === 5 && <BuoyancyChallenge />}
          {stage === 6 && <WorkChallenge />}
        </div>
      </main>
      <LawModal stage={stage} level={0} />
      <GameFooter />
    </>
  );
}
