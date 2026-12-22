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
  const earnedStars = passed ? calcStars(score, total) : 0;
  const themeVars = {
    "--w-primary": stageInfo.theme.primary,
    "--w-dark": stageInfo.theme.dark,
    "--w-light": stageInfo.theme.light,
    "--w-border": stageInfo.theme.border,
  } as React.CSSProperties;

  return (
    <div className="lab-room-shell" data-stage={stage} style={themeVars}>
      <GameHeader
        title={`MotionLab — แบบทดสอบ ${stageInfo.shortLabel}`}
        subtitle={`${stageInfo.worldName} • ด่านย่อย ${level + 1}: ${levelInfo.title}`}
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

      <main className="main-container quiz-arena-container">
        {!authorized ? (
          <div className="card" style={{ textAlign: "center", padding: "40px" }}>
            <Lock className="ic" /> ด่านย่อยนี้ยังไม่ปลดล็อก กำลังพากลับไปหน้าเลือกด่านย่อย...
          </div>
        ) : (
          <div className="quiz-arena">
            {/* แถบ HUD ด้านบนของแบบทดสอบ */}
            <section className="quiz-hud-card" aria-label="ความคืบหน้าแบบทดสอบ">
              <div className="quiz-hud-top">
                <div className="quiz-hud-badges">
                  <span className="lab-strip-zone">
                    {stageInfo.icon} {stageInfo.shortLabel}
                  </span>
                  <span className="quiz-level-pill">
                    <Brain className="ic" /> ด่าน {level + 1}/{LEVELS[stage].length} · {levelInfo.title}
                  </span>
                  <span className="quest-level-diff">{levelInfo.difficulty}</span>
                </div>
                <div className="quiz-hud-right">
                  <span className="quiz-pass-pill">
                    เกณฑ์ผ่าน {quiz.pass}/{quiz.total} ข้อ{attempt > 0 ? ` · รอบ ${attempt + 1}` : ""}
                  </span>
                  <span className="quiz-score-pill">
                    <CheckCircle2 className="ic" /> ถูก {score}/{total}
                  </span>
                </div>
              </div>

              {/* จุดบอกสถานะแต่ละข้อ */}
              <div className="quiz-stepper" role="list" aria-label="สถานะข้อสอบแต่ละข้อ">
                {quiz.questions.map((_, idx) => {
                  const ans = answers[idx];
                  const state = ans
                    ? ans.correct
                      ? "ok"
                      : "bad"
                    : !finished && idx === view
                    ? "now"
                    : "todo";
                  return (
                    <div
                      key={idx}
                      role="listitem"
                      className={`quiz-step-dot ${state}`}
                      title={`ข้อ ${idx + 1}: ${
                        state === "ok" ? "ถูก" : state === "bad" ? "ผิด" : state === "now" ? "กำลังทำ" : "ยังไม่ทำ"
                      }`}
                    >
                      {state === "ok" ? (
                        <CheckCircle2 className="ic" />
                      ) : state === "bad" ? (
                        <XCircle className="ic" />
                      ) : (
                        <span>{idx + 1}</span>
                      )}
                    </div>
                  );
                })}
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
            </section>

            {/* การ์ดคำถาม */}
            {!finished && q && (
              <section className="quiz-question-card">
                <div className="quiz-q-head">
                  <span className="quiz-q-num">คำถามข้อที่ {view + 1} จาก {total}</span>
                  <span className="quiz-q-kind">
                    {q.kind === "mcq" ? "เลือกตอบ 1 ข้อ" : "พิมพ์คำตอบตัวเลข"}
                  </span>
                </div>

                <div className="quiz-question-text">{renderVectorText(q.text)}</div>
                {teacher && <TeacherAnswerKey questions={quiz.questions} current={view} />}

                {q.kind === "mcq" ? (
                  <div className="quiz-options-grid">
                    {q.options.map((opt, i) => {
                      const picked = answered ? Number(answered.value) === i : false;
                      const isCorrectOpt = i === q.correct;
                      const stateCls = answered
                        ? isCorrectOpt
                          ? " correct"
                          : picked
                          ? " wrong"
                          : " dimmed"
                        : "";
                      return (
                        <button
                          key={i}
                          type="button"
                          className={`quiz-opt-card opt-${i}${stateCls}`}
                          disabled={!!answered}
                          onClick={() => answerMcq(q, i)}
                        >
                          <span className="quiz-opt-key">{LETTERS[i]}</span>
                          <span className="quiz-opt-text">{renderVectorText(opt)}</span>
                          {answered && isCorrectOpt && (
                            <span className="quiz-opt-mark ok" aria-hidden="true">
                              <CheckCircle2 className="ic" />
                            </span>
                          )}
                          {answered && picked && !isCorrectOpt && (
                            <span className="quiz-opt-mark bad" aria-hidden="true">
                              <XCircle className="ic" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="quiz-num-box">
                    <div className="quiz-num-row">
                      <input
                        type="text"
                        inputMode="decimal"
                        className="quiz-num-input"
                        value={answered ? answered.value : typed}
                        disabled={!!answered}
                        onChange={(e) => setTyped(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && submitNum(q)}
                        placeholder="พิมพ์คำตอบ..."
                        aria-label="คำตอบ"
                      />
                      <span className="quiz-num-unit">{q.unit}</span>
                      {!answered && (
                        <button type="button" className="btn btn-green" onClick={() => submitNum(q)}>
                          ✓ ตรวจคำตอบ
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {msg && !answered && <div className="level-msg"><Msg text={msg} /></div>}

                {answered && (
                  <div className="quiz-after-answer">
                    <div className={`quiz-feedback-card ${answered.correct ? "ok" : "bad"}`}>
                      <div className="quiz-fb-head">
                        <Mascot mood={answered.correct ? "cheer" : "oops"} size={48} />
                        <div>
                          <div className="quiz-fb-badge">
                            {answered.correct ? (
                              <><CheckCircle2 className="ic" /> ถูกต้อง!</>
                            ) : (
                              <><XCircle className="ic" /> ยังไม่ถูก</>
                            )}
                          </div>
                          <div className="quiz-fb-line">
                            {pick(answered.correct ? mascotLines.RIGHT : mascotLines.WRONG, view + level + stage)}
                          </div>
                        </div>
                      </div>

                      {q.kind === "num" && !answered.correct && (
                        <div className="quiz-fb-correct-ans">
                          คำตอบที่ถูกคือ <strong>{fmtAnswer(q.answer)} {q.unit}</strong>
                        </div>
                      )}

                      <div className="quiz-fb-explain">
                        {renderVectorText(q.explain)}
                      </div>
                    </div>

                    <div className="quiz-next-row">
                      <button type="button" className="btn btn-green quiz-next-btn" onClick={next}>
                        {view + 1 >= total ? "ดูผลคะแนน ▶" : "ข้อต่อไป ▶"}
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}

            {finished && teacher && <TeacherAnswerKey questions={quiz.questions} current={null} />}

            {/* การ์ดสรุปผลคะแนน */}
            {finished && (
              <section className={`quiz-summary-card ${passed ? "pass" : "fail"}`}>
                <div className="quiz-sum-badge">
                  {passed ? <><PartyPopper className="ic" /> STAGE CLEAR!</> : "TRY AGAIN"}
                </div>

                <div className="quiz-sum-score-ring">
                  <span className="quiz-sum-num">{score}</span>
                  <span className="quiz-sum-sep">/</span>
                  <span className="quiz-sum-total">{total}</span>
                </div>

                {passed && (
                  <div className="star-row big" aria-label={`${earnedStars} ดาว`}>
                    {[1, 2, 3].map((n) => (
                      <Star
                        key={n}
                        className={`star${n <= earnedStars ? " on" : ""}`}
                        style={{ animationDelay: `${n * 0.16}s` }}
                      />
                    ))}
                  </div>
                )}

                <div className="quiz-sum-mascot">
                  <Mascot mood={passed ? "cheer" : "oops"} size={56} />
                  <div>
                    <div className="quiz-sum-title">
                      {passed ? "ผ่านแบบทดสอบแล้ว!" : "ยังไม่ผ่าน ลองอีกครั้งนะ"}
                    </div>
                    <div className="quiz-sum-say">
                      {pick(passed ? mascotLines.PASS : mascotLines.FAIL, score + level)}
                    </div>
                  </div>
                </div>

                <div className="quiz-sum-req">
                  เกณฑ์ผ่าน: ตอบถูกอย่างน้อย {quiz.pass} ข้อ จาก {total} ข้อ
                  {passed && ` · ได้รับ ${earnedStars} ดาว (+${earnedStars * 10} XP สูงสุด)`}
                </div>

                {!passed && (
                  <div className="quiz-sum-actions">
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
              </section>
            )}

            {(passedBefore || (finished && passed)) && (
              <div className="stage-clear-banner">
                <div>
                  <div style={{ fontWeight: 800, fontSize: "1rem", color: "var(--text-emerald)" }}>
                    <PartyPopper className="ic" /> ผ่านด่านย่อย {level + 1} แล้ว!
                  </div>
                  <div style={{ fontSize: "0.84rem", color: "var(--text-emerald)" }}>
                    {nextLevel !== null
                      ? `ปลดล็อกด่านย่อย ${nextLevel + 1} เรียบร้อยแล้ว`
                      : <><Trophy className="ic" /> ยินดีด้วย! คุณผ่านครบทุกด่านย่อยของ{stageInfo.shortLabel}แล้ว</>}
                  </div>
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {finished && (
                    <button type="button" className="btn btn-slate" onClick={retry}>
                      <Repeat className="ic" /> ทำซ้ำ
                    </button>
                  )}
                  <Link
                    href={nextLevel !== null ? `/lab/${stage}/${nextLevel + 1}` : `/topic/${stage}`}
                    className="btn btn-green"
                    style={{ textDecoration: "none" }}
                  >
                    {nextLevel !== null ? (
                      <><Play className="ic" /> ไปด่านย่อย {nextLevel + 1} ต่อเลย</>
                    ) : (
                      <><Trophy className="ic" /> กลับไปเลือกด่านย่อย</>
                    )}
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      <GameFooter />
    </div>
  );
}
