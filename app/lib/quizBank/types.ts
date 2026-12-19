// รูปแบบข้อสอบในคลัง
export interface McqItem {
  kind: "mcq";
  text: string;
  correct: string;
  /** ตัวลวง 3 ตัว (มาจากความเข้าใจผิดที่พบบ่อย) */
  distractors: [string, string, string];
  explain: string;
}

export interface NumBuilt {
  text: string;
  answer: number;
  unit: string;
  explain: string;
  /** ความคลาดเคลื่อนที่ยอมรับ (ไม่ใส่ = max(0.01, 0.5% ของคำตอบ)) */
  tol?: number;
}

/** ข้อที่ให้พิมพ์ตัวเลข: params คือชุดตัวเลขที่ผู้เล่นแต่ละคนจะได้ไม่เหมือนกัน */
export interface NumItem {
  kind: "num";
  params: number[][];
  build: (p: number[]) => NumBuilt;
}

export type QuizItem = McqItem | NumItem;

/** ข้อสอบของหนึ่งด่านย่อย */
export type LevelBank = QuizItem[];

export function mcq(
  text: string,
  correct: string,
  d1: string,
  d2: string,
  d3: string,
  explain: string
): McqItem {
  return { kind: "mcq", text, correct, distractors: [d1, d2, d3], explain };
}

export function num(params: number[][], build: (p: number[]) => NumBuilt): NumItem {
  return { kind: "num", params, build };
}

/** แสดงตัวเลขแบบไม่มีศูนย์ท้ายทศนิยม */
export function f(n: number): string {
  return String(Math.round(n * 10000) / 10000);
}

// ---------------------------------------------------------------------
// คำอธิบายแบบละเอียด (แสดงหลังตอบ) แยกไฟล์ต่างหากจากโจทย์ ใน quizBank/detail/
// q = ข้อความส่วนหนึ่งของโจทย์ (ใช้ตรวจว่าเรียงตรงกับโจทย์: scripts/check-quiz-detail)
// x = คำอธิบาย (ข้อพิมพ์ตัวเลขเป็นฟังก์ชันของชุดตัวเลข เรียงพารามิเตอร์เหมือน build)
// ---------------------------------------------------------------------
export type DetailText = string | ((p: number[]) => string);
export interface DetailEntry {
  q: string;
  x: DetailText;
}
export type LevelDetail = DetailEntry[];

export function dt(q: string, x: DetailText): DetailEntry {
  return { q, x };
}
