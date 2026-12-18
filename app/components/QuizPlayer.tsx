"use client";

import { saveQuizAttempt } from "@/app/lib/api";
import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STAGES, StageId } from "@/app/lib/stages";
import { QUIZZES, QUIZ_WRONG_MSG, QuizChoice } from "@/app/lib/quiz";
import {
  PROGRESS_UPDATED_EVENT,
  getCompletedStages,
  isStageUnlocked,
  markStageCompleted,
} from "@/app/lib/progress";
import { areQuestsComplete, getDoneQuestIds } from "@/app/lib/quests";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

interface QuizPlayerProps {
  stage: StageId;
}

export function QuizPlayer({ stage }: QuizPlayerProps) {
  const router = useRouter();
  const quiz = QUIZZES[stage];
  const stageInfo = STAGES.find((s) => s.id === stage)!;
  const nextStage = stage < 3 ? ((stage + 1) as StageId) : null;

  const [picked, setPicked] = useState<QuizChoice | null>(null);

  // อ่านความคืบหน้าจาก localStorage (server snapshot = ยังไม่ผ่านด่านใดเลย)
  const progressKey = useSyncExternalStore(
    (cb) => {
      window.addEventListener(PROGRESS_UPDATED_EVENT, cb);
      window.addEventListener("storage", cb);
      return () => {
        window.removeEventListener(PROGRESS_UPDATED_EVENT, cb);
        window.removeEventListener("storage", cb);
      };
    },
    () => getCompletedStages().join(","),
    () => ""
  );
  const completed = progressKey
    ? (progressKey.split(",").map(Number) as StageId[])
    : [];
  const authorized = isStageUnlocked(stage, completed);
  const passed = completed.includes(stage);

  useEffect(() => {
    // เช็กตรงจาก localStorage (ไม่ใช้ค่า snapshot ช่วง hydrate)
    const completed = getCompletedStages();
    if (!isStageUnlocked(stage, completed)) {
      router.replace("/select");
    } else if (
      !completed.includes(stage) &&
      !areQuestsComplete(stage, getDoneQuestIds())
    ) {
      router.replace(`/lab/${stage}`);
    }
  }, [stage, router]);

  const answer = (choice: QuizChoice) => {
    setPicked(choice);
    saveQuizAttempt(stage, choice, choice === quiz.correct);
    if (choice === quiz.correct) {
      markStageCompleted(stage);
    }
  };

  const isCorrect = picked === quiz.correct;

  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic — แบบทดสอบ"
        subtitle={stageInfo.title}
        actions={
          <>
            <Link href={stageInfo.href} className="nav-link-btn">
              ← กลับไปห้องทดลอง
            </Link>
            <Link href="/select" className="nav-link-btn">
              เลือกด่าน
            </Link>
          </>
        }
      />

      <main className="main-container">
        {!authorized ? (
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            🔒 ด่านนี้ยังไม่ปลดล็อก กำลังพากลับไปหน้าเลือกด่าน...
          </div>
        ) : (
          <div className="quiz-box">
            <div
              style={{ fontSize: "0.76rem", fontWeight: 700, color: "#4338ca" }}
            >
              🧠 ทดสอบความเข้าใจ (Quick-Check) • ด่านที่ {stage}
            </div>
            <div
              className="quiz-question"
              dangerouslySetInnerHTML={{ __html: "คำถาม: " + quiz.question }}
            />
            <div className="grid-3">
              {quiz.options.map((opt) => (
                <button
                  key={opt.choice}
                  className={`quiz-opt${
                    picked === opt.choice
                      ? opt.choice === quiz.correct
                        ? " correct"
                        : " wrong"
                      : ""
                  }`}
                  onClick={() => answer(opt.choice)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {picked && (
              <div
                className="quiz-feedback"
                style={
                  isCorrect
                    ? {
                        display: "block",
                        background: "#dcfce7",
                        color: "#14532d",
                        border: "1px solid #16a34a",
                      }
                    : {
                        display: "block",
                        background: "#fee2e2",
                        color: "#7f1d1d",
                        border: "1px solid #dc2626",
                      }
                }
                {...(isCorrect
                  ? { dangerouslySetInnerHTML: { __html: quiz.successMsg } }
                  : { children: QUIZ_WRONG_MSG })}
              />
            )}

            {passed && (
              <div className="stage-clear-banner">
                <div>
                  <div
                    style={{ fontWeight: 800, fontSize: "1rem", color: "#065f46" }}
                  >
                    🎉 ผ่านด่านที่ {stage} แล้ว!
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "#047857" }}>
                    {nextStage
                      ? `ปลดล็อกด่านที่ ${nextStage} เรียบร้อยแล้ว`
                      : "🏆 ยินดีด้วย! คุณผ่านครบทุกด่านแล้ว"}
                  </div>
                </div>
                <Link
                  href={nextStage ? `/lab/${nextStage}` : "/select"}
                  className="btn btn-green"
                  style={{ textDecoration: "none" }}
                >
                  {nextStage ? `▶ ไปด่านที่ ${nextStage} ต่อเลย` : "🏆 กลับหน้าเลือกด่าน"}
                </Link>
              </div>
            )}
          </div>
        )}
      </main>

      <GameFooter />
    </div>
  );
}
