"use client";

import { saveQuizAttempt } from "@/app/lib/api";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { STAGES, StageId } from "@/app/lib/stages";
import { QUIZZES, QUIZ_WRONG_MSG, QuizChoice } from "@/app/lib/quiz";
import {
  getCompletedLevelKeys,
  getCompletedStages,
  isLevelCompleted,
  isLevelUnlocked,
  markLevelCompleted,
  useProgress,
} from "@/app/lib/progress";
import {
  LEVELS,
  areLevelQuestsComplete,
  getDoneQuestIds,
} from "@/app/lib/quests";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

interface QuizPlayerProps {
  stage: StageId;
  /** ด่านย่อย เริ่มที่ 0 */
  level: number;
}

export function QuizPlayer({ stage, level }: QuizPlayerProps) {
  const router = useRouter();
  const progress = useProgress();
  const quiz = QUIZZES[stage][level];
  const stageInfo = STAGES.find((s) => s.id === stage)!;
  const levelInfo = LEVELS[stage][level];
  const nextLevel = level + 1 < LEVELS[stage].length ? level + 1 : null;

  const [picked, setPicked] = useState<QuizChoice | null>(null);

  const authorized = isLevelUnlocked(stage, level, progress.levels, progress.stages);
  const passed = isLevelCompleted(stage, level, progress.levels, progress.stages);

  useEffect(() => {
    // เช็กตรงจาก localStorage (ไม่ใช้ค่า snapshot ช่วง hydrate)
    const stages = getCompletedStages();
    const keys = getCompletedLevelKeys();
    if (!isLevelUnlocked(stage, level, keys, stages)) {
      router.replace(`/topic/${stage}`);
    } else if (
      !isLevelCompleted(stage, level, keys, stages) &&
      !areLevelQuestsComplete(stage, level, getDoneQuestIds())
    ) {
      router.replace(`/lab/${stage}/${level + 1}`);
    }
  }, [stage, level, router]);

  const answer = (choice: QuizChoice) => {
    setPicked(choice);
    // API เดิมรับเลขด่านเดียว: ส่งเป็นหัวข้อ (ยังไม่แยกด่านย่อย)
    saveQuizAttempt(stage, choice, choice === quiz.correct);
    if (choice === quiz.correct) {
      markLevelCompleted(stage, level);
    }
  };

  const isCorrect = picked === quiz.correct;

  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic — แบบทดสอบ"
        subtitle={`${stageInfo.title} • ด่านย่อย ${level + 1}: ${levelInfo.title}`}
        actions={
          <>
            <Link href={`/lab/${stage}/${level + 1}`} className="nav-link-btn">
              ← กลับไปห้องทดลอง
            </Link>
            <Link href={`/topic/${stage}`} className="nav-link-btn">
              เลือกด่านย่อย
            </Link>
          </>
        }
      />

      <main className="main-container">
        {!authorized ? (
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            🔒 ด่านย่อยนี้ยังไม่ปลดล็อก กำลังพากลับไปหน้าเลือกด่านย่อย...
          </div>
        ) : (
          <div className="quiz-box">
            <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#4338ca" }}>
              🧠 ทดสอบความเข้าใจ (Quick-Check) • ด่านย่อย {level + 1}/{LEVELS[stage].length} • {levelInfo.difficulty}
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
                  <div style={{ fontWeight: 800, fontSize: "1rem", color: "#065f46" }}>
                    🎉 ผ่านด่านย่อย {level + 1} แล้ว!
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "#047857" }}>
                    {nextLevel !== null
                      ? `ปลดล็อกด่านย่อย ${nextLevel + 1} เรียบร้อยแล้ว`
                      : "🏆 ยินดีด้วย! คุณผ่านครบทุกด่านย่อยของหัวข้อนี้แล้ว"}
                  </div>
                </div>
                <Link
                  href={nextLevel !== null ? `/lab/${stage}/${nextLevel + 1}` : `/topic/${stage}`}
                  className="btn btn-green"
                  style={{ textDecoration: "none" }}
                >
                  {nextLevel !== null ? `▶ ไปด่านย่อย ${nextLevel + 1} ต่อเลย` : "🏆 กลับไปเลือกด่านย่อย"}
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
