// =========================================================================
// ตัวสร้างชุดข้อสอบท้ายด่านย่อย
// - เลือก n ข้อจากคลัง (ต่างกันตามผู้เล่น + รอบ), สุ่มชุดตัวเลขของข้อพิมพ์ตัวเลข
// - ทำใหม่ (attempt) ได้ข้อและตัวเลขเดิม แต่สลับลำดับข้อและลำดับตัวเลือก
// =========================================================================
import { StageId } from "@/app/lib/stages";
import { LevelFormat } from "@/app/lib/quests";
import { QUIZ_BANK } from "@/app/lib/quizBank";
import { QUIZ_DETAIL } from "@/app/lib/quizBank/detail";
import { mulberry32, hashSeed, getVariantKey, sample, shuffle } from "@/app/lib/variant";

/** จำนวนข้อตามรูปแบบด่าน */
export const QUESTION_COUNT: Record<LevelFormat, number> = {
  guided: 5,
  free: 6,
  table: 6,
  calc: 8,
  puzzle: 8,
};

/** ผ่านเมื่อได้ ≥ 80% */
export function passMark(n: number): number {
  return Math.ceil(n * 0.8);
}

export interface McqQuestion {
  kind: "mcq";
  id: string;
  text: string;
  options: string[];
  /** ลำดับของตัวเลือกที่ถูก */
  correct: number;
  explain: string;
}

export interface NumQuestion {
  kind: "num";
  id: string;
  text: string;
  unit: string;
  answer: number;
  tol: number;
  explain: string;
}

export type QuizQuestion = McqQuestion | NumQuestion;

export interface BuiltQuiz {
  questions: QuizQuestion[];
  total: number;
  pass: number;
}

/** สร้างชุดข้อสอบ (ต้องเรียกหลังรู้ตัวผู้เล่นแล้ว: getVariantKey() ไม่ว่าง) */
export function buildQuiz(
  stage: StageId,
  level: number,
  format: LevelFormat,
  attempt: number,
  variantKey: string = getVariantKey()
): BuiltQuiz {
  const bank = QUIZ_BANK[stage][level] ?? [];
  const n = Math.min(QUESTION_COUNT[format], bank.length);
  // เนื้อหาคงที่ต่อ (ผู้เล่น, รอบ, ด่านย่อย) — ไม่ขึ้นกับ attempt
  const base = hashSeed(variantKey, "quiz", stage, level);
  const rng = mulberry32(base);
  const indices = sample(rng, bank.map((_, i) => i), n);

  let questions: QuizQuestion[] = indices.map((bi) => {
    const item = bank[bi];
    const detail = QUIZ_DETAIL[stage][level]?.[bi]?.x;
    const id = stage + "-" + level + "-" + bi;
    const qr = mulberry32(hashSeed(base, "item", bi));
    if (item.kind === "mcq") {
      return { id, kind: "mcq" as const, text: item.text, correct: 0, explain: typeof detail === "string" ? detail : item.explain, options: [item.correct, ...item.distractors] };
    }
    const p = item.params[Math.floor(qr() * item.params.length)];

    if (item.kind === "mcqp") {
      // เฉลยต้องตามตัวเลขของผู้เล่น จึงใช้วิธีคิดจาก build เอง
      const [text, correct, d1, d2, d3, how] = item.build(p);
      return { id, kind: "mcq" as const, text, correct: 0, explain: `เฉลย: ${correct}\nวิธีคิด: ${how}`, options: [correct, d1, d2, d3] };
    }    const b = item.build(p);
    return {
      id,
      kind: "num" as const,
      text: b.text,
      unit: b.unit,
      answer: b.answer,
      tol: b.tol ?? Math.max(0.01, Math.abs(b.answer) * 0.005),
      explain: typeof detail === "function" ? detail(p) : b.explain,
    };
  });

  // ลำดับข้อและลำดับตัวเลือกขึ้นกับ attempt
  const order = mulberry32(hashSeed(base, "order", attempt));
  questions = shuffle(order, questions).map((q) => {
    if (q.kind !== "mcq") return q;
    const opts = shuffle(order, q.options.map((o, i) => ({ o, ok: i === 0 })));
    return { ...q, options: opts.map((x) => x.o), correct: opts.findIndex((x) => x.ok) };
  });

  return { questions, total: questions.length, pass: passMark(questions.length) };
}

/** อ่านเลขจากข้อความที่ผู้เล่นพิมพ์ (รับทั้ง "1.5" และ "1,5") ไม่ได้ → null */
export function parseNumeric(text: string): number | null {
  const t = text.trim().replace(/\s+/g, "").replace(",", ".");
  if (t === "" || !/^[-+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function checkNumeric(text: string, q: NumQuestion): boolean {
  const n = parseNumeric(text);
  return n !== null && Math.abs(n - q.answer) <= q.tol;
}
