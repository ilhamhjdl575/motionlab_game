"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Msg } from "@/app/components/Msg";
import { Brain, CheckCircle2, Lock, Microscope, PartyPopper, Play, Repeat, Star, Trophy, XCircle } from "lucide-react";
import Link from "next/link";
import { alertDialog, notify } from "@/app/lib/notify";
import { confetti, playSfx } from "@/app/lib/fx";
import { calcStars, recordStars } from "@/app/lib/stars";
import { Mascot } from "@/app/components/Mascot";
import { mascotLines, pick } from "@/app/lib/mascotLines";
import { touchStreak } from "@/app/lib/streak";
import { SoundToggle } from "@/app/components/SoundToggle";
import { useRouter } from "next/navigation";
import { saveQuizAttempt } from "@/app/lib/api";
import { STAGES, StageId } from "@/app/lib/stages";
import {
  NumQuestion,
  QuizQuestion,
  buildQuiz,
  checkNumeric,
  parseNumeric,
} from "@/app/lib/quiz";
import { QuizAnswer, getQuizProgress, saveQuizAnswers } from "@/app/lib/quizStore";
import {
  getCompletedLevelKeys,
  getCompletedStages,
  isLevelCompleted,
  isLevelUnlocked,
  markLevelCompleted,
  useProgress,
} from "@/app/lib/progress";
import { isTeacherMode } from "@/app/lib/teacherMode";
import { useTeacherMode } from "@/app/lib/useTeacherMode";
import { TeacherAnswerKey } from "@/app/components/TeacherAnswerKey";
import { LEVELS, areLevelQuestsComplete, getDoneQuestIds } from "@/app/lib/quests";
import { useVariantKey } from "@/app/lib/useVariantKey";
import { renderVectorText } from "@/app/components/VectorText";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

interface QuizPlayerProps {
  stage: StageId;
  /** ด่านย่อย เริ่มที่ 0 */
  level: number;
}

const LETTERS = ["ก", "ข", "ค", "ง"];

function fmtAnswer(n: number): string {
  return String(Math.round(n * 10000) / 10000);
}

/** รอรู้ตัวผู้เล่นก่อน (ข้อสอบสุ่มต่อผู้เล่น) แล้วค่อยเริ่มแบบทดสอบ — กัน hydration ไม่ตรงกัน */
export function QuizPlayer({ stage, level }: QuizPlayerProps) {
  const variantKey = useVariantKey();
  if (!variantKey) {
    return (
      <div className="game-shell">
        <main className="main-container">
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            กำลังเตรียมข้อสอบ...
          </div>
        </main>
      </div>
    );
  }
  return <QuizInner key={variantKey + stage + "-" + level} stage={stage} level={level} variantKey={variantKey} />;
}

function QuizInner({ stage, level, variantKey }: QuizPlayerProps & { variantKey: string }) {
  const router = useRouter();
  const progress = useProgress();
  const teacher = useTeacherMode();
  const stageInfo = STAGES.find((s) => s.id === stage)!;
  const levelInfo = LEVELS[stage][level];
  const nextLevel = level + 1 < LEVELS[stage].length ? level + 1 : null;

  const authorized = isLevelUnlocked(stage, level, progress.levels, progress.stages);
  const passedBefore = isLevelCompleted(stage, level, progress.levels, progress.stages);

  // ข้อที่ทำค้างไว้ (รีเฟรชแล้วทำต่อได้)
  const [saved] = useState(() => getQuizProgress(stage, level));
  const [attempt, setAttempt] = useState(saved.attempt);
  const [answers, setAnswers] = useState<QuizAnswer[]>(saved.answers);
  const [view, setView] = useState(saved.answers.length);
  const [typed, setTyped] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    // เช็กตรงจาก localStorage (ไม่ใช้ค่า snapshot ช่วง hydrate)
    const stages = getCompletedStages();
    const keys = getCompletedLevelKeys();
    if (!isLevelUnlocked(stage, level, keys, stages)) {
      router.replace(`/topic/${stage}`);
    } else if (
      !isTeacherMode() &&
      !isLevelCompleted(stage, level, keys, stages) &&
      !areLevelQuestsComplete(stage, level, getDoneQuestIds())
    ) {
      router.replace(`/lab/${stage}/${level + 1}`);
    }
  }, [stage, level, router]);

  const quiz = useMemo(
    () => buildQuiz(stage, level, levelInfo.format, attempt, variantKey),
    [variantKey, stage, level, levelInfo.format, attempt]
  );

  const total = quiz.total;
  const score = answers.filter((a) => a.correct).length;
  const finished = answers.length >= total && view >= total;
  const passed = score >= quiz.pass;

  const record = (value: string, correct: boolean) => {
    const next = [...answers, { value, correct }];
    setAnswers(next);
    saveQuizAnswers(stage, level, attempt, next);
    const last = next.length >= quiz.total;
    if (!(last && next.filter((a) => a.correct).length >= quiz.pass)) {
      playSfx(correct ? "correct" : "wrong");
    }
    if (last) {
      const s = next.filter((a) => a.correct).length;
      const ok = s >= quiz.pass;
      saveQuizAttempt(stage, level, s, quiz.total, ok, attempt + 1);
      if (ok) {
        playSfx("win");
        recordStars(stage, level, calcStars(s, quiz.total));
        touchStreak();
        confetti();
        markLevelCompleted(stage, level);
        if (!passedBefore) {
          const stageDone = LEVELS[stage].every(
            (_, i) => i === level || isLevelCompleted(stage, i, getCompletedLevelKeys(), getCompletedStages())
          );
          const stageNext = STAGES.find((st) => (st.id as number) === stage + 1);
          if (stageDone) {
            void alertDialog({
              title: `ผ่านหัวข้อ "${stageInfo.title}" แล้ว!`,
              text: stageNext ? `ปลดล็อกหัวข้อถัดไปแล้ว: ${stageNext.title}` : "คุณผ่านครบทุกหัวข้อแล้ว",
            });
          } else {
            void alertDialog({
              title: "ผ่านแบบทดสอบ!",
              text: `ได้ ${s}/${quiz.total} ข้อ ปลดล็อกด่านถัดไปแล้ว`,
            });
          }
        }
      }
    }
  };

  const answerMcq = (q: QuizQuestion, idx: number) => {
    if (q.kind !== "mcq" || answers.length > view) return;
    record(String(idx), idx === q.correct);
  };

  const submitNum = (q: NumQuestion) => {
    if (answers.length > view) return;
    if (typed.trim() === "") {
      setMsg("warn:พิมพ์คำตอบเป็นตัวเลขก่อน");
      notify.warn("พิมพ์คำตอบเป็นตัวเลขก่อน");
      return;
    }
    if (parseNumeric(typed) === null) {
      setMsg("warn:กรอกเป็นตัวเลข เช่น 12 หรือ 1.5");
      notify.warn("กรอกเป็นตัวเลข เช่น 12 หรือ 1.5");
      return;
    }
    const ok = checkNumeric(typed, q);
    setMsg("");
    record(typed.trim(), ok);
  };

  const next = () => {
    setTyped("");
    setMsg("");
    setView((v) => v + 1);
  };

  const retry = () => {
    const a = attempt + 1;
    saveQuizAnswers(stage, level, a, []);
    setAttempt(a);
    setAnswers([]);
    setView(0);
    setTyped("");
    setMsg("");
  };

  const q = !finished ? quiz.questions[view] : null;
  const answered = q ? answers[view] : undefined;

  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic — แบบทดสอบ"
        subtitle={`${stageInfo.title} • ด่านย่อย ${level + 1}: ${levelInfo.title}`}
        actions={
          <>
            <SoundToggle />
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
            <Lock className="ic" /> ด่านย่อยนี้ยังไม่ปลดล็อก กำลังพากลับไปหน้าเลือกด่านย่อย...
          </div>
        ) : (
          <div className="quiz-box">
            <div className="quiz-header-row">
              <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#4338ca" }}>
                <Brain className="ic" /> ทดสอบความเข้าใจ • ด่านย่อย {level + 1}/{LEVELS[stage].length} • {levelInfo.difficulty}
              </div>
              <div style={{ fontSize: "0.76rem", color: "#475569" }}>
                ผ่านเมื่อตอบถูก {quiz.pass}/{quiz.total} ข้อ{attempt > 0 ? ` • ครั้งที่ ${attempt + 1}` : ""}
              </div>
            </div>

            <div
              className="quiz-progress-track"
              role="progressbar"
              aria-valuenow={Math.min(answers.length, total)}
              aria-valuemin={0}
              aria-valuemax={total}
            >
              <div
                className="quiz-progress-fill"
                style={{ width: `${(Math.min(answers.length, total) / total) * 100}%` }}
              />
            </div>

            {!finished && q && (
              <>
                <div className="quiz-meta">
                  ข้อ {view + 1}/{total} • ถูกแล้ว {score} ข้อ
                </div>
                <div className="quiz-question">{renderVectorText(q.text)}</div>
                {teacher && <TeacherAnswerKey questions={quiz.questions} current={view} />}

                {q.kind === "mcq" ? (
                  <div className="quiz-options-grid">
                    {q.options.map((opt, i) => {
                      const picked = answered ? Number(answered.value) === i : false;
                      const cls = answered
                        ? i === q.correct
                          ? " correct"
                          : picked
                          ? " wrong"
                          : ""
                        : "";
                      return (
                        <button
                          key={i}
                          type="button"
                          className={`quiz-opt${cls}`}
                          disabled={!!answered}
                          onClick={() => answerMcq(q, i)}
                        >
                          <b style={{ marginRight: 6 }}>{LETTERS[i]}.</b>
                          {renderVectorText(opt)}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="quiz-num-row">
                    <input
                      type="text"
                      inputMode="decimal"
                      className="quiz-num-input"
                      value={answered ? answered.value : typed}
                      disabled={!!answered}
                      onChange={(e) => setTyped(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && submitNum(q)}
                      placeholder="พิมพ์คำตอบ"
                      aria-label="คำตอบ"
                    />
                    <span className="quiz-num-unit">{q.unit}</span>
                    {!answered && (
                      <button type="button" className="btn btn-green" onClick={() => submitNum(q)}>
                        ตรวจคำตอบ
                      </button>
                    )}
                  </div>
                )}
                {msg && !answered && <div className="level-msg"><Msg text={msg} /></div>}

                {answered && (
                  <>
                    <div className={`quiz-feedback ${answered.correct ? "ok" : "bad"}`}>
                      <div className="mascot-say">
                        <Mascot mood={answered.correct ? "cheer" : "oops"} size={44} />
                        <b>{pick(answered.correct ? mascotLines.RIGHT : mascotLines.WRONG, view + level + stage)}</b>
                      </div>
                      {answered.correct ? <><CheckCircle2 className="ic" /> ถูกต้อง! </> : <><XCircle className="ic" /> ยังไม่ถูก </>}
                      {q.kind === "num" && !answered.correct && (
                        <b>คำตอบที่ถูกคือ {fmtAnswer(q.answer)} {q.unit}. </b>
                      )}
                      <div style={{ whiteSpace: "pre-line", marginTop: 4 }}>{renderVectorText(q.explain)}</div>
                    </div>
                    <div className="level-actions" style={{ marginTop: 10 }}>
                      <button type="button" className="btn btn-green" onClick={next}>
                        {view + 1 >= total ? "ดูผลคะแนน ▶" : "ข้อต่อไป ▶"}
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {finished && teacher && <TeacherAnswerKey questions={quiz.questions} current={null} />}

            {finished && (
              <div className={`quiz-summary ${passed ? "pass" : "fail"}`}>
                <div className="quiz-score">
                  {score}/{total}
                </div>
                {passed && (
                  <div className="star-row big" aria-label={`${calcStars(score, total)} ดาว`}>
                    {[1, 2, 3].map((n) => (
                      <Star key={n} className={`star${n <= calcStars(score, total) ? " on" : ""}`} style={{ animationDelay: `${n * 0.18}s` }} />
                    ))}
                  </div>
                )}
                <div className="mascot-say" style={{ justifyContent: "center" }}>
                  <Mascot mood={passed ? "cheer" : "oops"} size={52} />
                  <span>{pick(passed ? mascotLines.PASS : mascotLines.FAIL, score + level)}</span>
                </div>
                <div style={{ fontWeight: 800 }}>
                  {passed ? <><PartyPopper className="ic" /> ผ่านแบบทดสอบ!</> : "ยังไม่ผ่าน ลองอีกครั้งนะ"}
                </div>
                <div style={{ fontSize: "0.85rem" }}>
                  ต้องตอบถูกอย่างน้อย {quiz.pass} ข้อ จาก {total} ข้อ
                </div>
                {!passed && (
                  <div className="level-actions" style={{ justifyContent: "center", marginTop: 10 }}>
                    <button type="button" className="btn btn-green" onClick={retry}>
                      <Repeat className="ic" /> ทำใหม่ (ข้อเดิม สลับลำดับ)
                    </button>
                    <Link
                      href={`/lab/${stage}/${level + 1}`}
                      className="btn btn-slate"
                      style={{ textDecoration: "none" }}
                    >
                      <Microscope className="ic" /> กลับไปทดลองก่อน
                    </Link>
                  </div>
                )}
              </div>
            )}

            {(passedBefore || (finished && passed)) && (
              <div className="stage-clear-banner">
                <div>
                  <div style={{ fontWeight: 800, fontSize: "1rem", color: "#065f46" }}>
                    <PartyPopper className="ic" /> ผ่านด่านย่อย {level + 1} แล้ว!
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "#047857" }}>
                    {nextLevel !== null
                      ? `ปลดล็อกด่านย่อย ${nextLevel + 1} เรียบร้อยแล้ว`
                      : <><Trophy className="ic" /> ยินดีด้วย! คุณผ่านครบทุกด่านย่อยของหัวข้อนี้แล้ว</>}
                  </div>
                </div>
                <Link
                  href={nextLevel !== null ? `/lab/${stage}/${nextLevel + 1}` : `/topic/${stage}`}
                  className="btn btn-green"
                  style={{ textDecoration: "none" }}
                >
                  {nextLevel !== null ? <><Play className="ic" /> ไปด่านย่อย {nextLevel + 1} ต่อเลย</> : <><Trophy className="ic" /> กลับไปเลือกด่านย่อย</>}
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
