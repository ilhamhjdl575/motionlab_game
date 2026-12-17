"use client";

import React from "react";
import { checkQuiz } from "@/app/lib/quiz";
import { StageId } from "@/app/lib/stages";

export interface QuizOption {
  choice: "A" | "B" | "C";
  label: string;
}

interface QuizBoxProps {
  stage: StageId;
  question: React.ReactNode;
  options: QuizOption[];
}

export function QuizBox({ stage, question, options }: QuizBoxProps) {
  return (
    <div className="quiz-box">
      <div
        style={{
          fontSize: "0.76rem",
          fontWeight: 700,
          color: "#4338ca",
        }}
      >
        🧠 ทดสอบความเข้าใจ (Quick-Check) • ด่านที่ {stage}
      </div>
      <div className="quiz-question">{question}</div>
      <div className="grid-3">
        {options.map((opt) => (
          <button
            key={opt.choice}
            id={`q${stage}-opt-${opt.choice}`}
            className={`quiz-opt q${stage}-btn`}
            onClick={() => checkQuiz(stage, opt.choice)}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div id={`q${stage}-feedback`} className="quiz-feedback"></div>
    </div>
  );
}
