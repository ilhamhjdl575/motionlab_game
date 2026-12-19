import { getStore } from "@/app/lib/teacherMode";
// =========================================================================
// สถานะแบบทดสอบท้ายด่านย่อยที่ทำค้างไว้ (รีเฟรชแล้วทำต่อได้) เก็บใน localStorage
// "หัวข้อ-ด่านย่อย" → { attempt: ครั้งที่ทำ, answers: คำตอบที่ตอบแล้วตามลำดับข้อ }
// =========================================================================
export interface QuizAnswer {
  /** mcq: ลำดับตัวเลือกที่เลือก, num: ข้อความที่พิมพ์ */
  value: string;
  correct: boolean;
}

export interface QuizProgress {
  attempt: number;
  answers: QuizAnswer[];
}

const STORAGE_KEY = "motionlab_quiz_v1";
export const QUIZ_UPDATED_EVENT = "motionlab:quiz-updated";

type Store = Record<string, QuizProgress>;

function read(): Store {
  if (typeof window === "undefined") return {};
  try {
    const raw = getStore().getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? (parsed as Store) : {};
  } catch {
    return {};
  }
}

function write(s: Store): void {
  try {
    getStore().setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(QUIZ_UPDATED_EVENT));
}

const key = (stage: number, level: number) => stage + "-" + level;

export function getQuizProgress(stage: number, level: number): QuizProgress {
  const p = read()[key(stage, level)];
  if (p && Number.isFinite(p.attempt) && Array.isArray(p.answers)) return p;
  return { attempt: 0, answers: [] };
}

export function saveQuizAnswers(stage: number, level: number, attempt: number, answers: QuizAnswer[]): void {
  if (typeof window === "undefined") return;
  write({ ...read(), [key(stage, level)]: { attempt, answers } });
}

export function resetQuizState(): void {
  if (typeof window === "undefined") return;
  try {
    getStore().removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(QUIZ_UPDATED_EVENT));
}
