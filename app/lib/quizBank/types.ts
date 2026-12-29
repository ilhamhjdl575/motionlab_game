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

/** ข้อตัวเลือกที่ตัวเลขต่างกันต่อผู้เล่น: build คืน [โจทย์, คำตอบถูก, ตัวลวง 1, ตัวลวง 2, ตัวลวง 3, วิธีคิด] */
export interface McqParamItem {
  kind: "mcqp";
  params: number[][];
  build: (p: number[]) => [string, string, string, string, string, string];
}

export type QuizItem = McqItem | McqParamItem | NumItem;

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

export function mq(params: number[][], build: McqParamItem["build"]): McqParamItem {
  return { kind: "mcqp", params, build };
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

// ---------------------------------------------------------------------
// ตัวช่วยสร้างชุดตัวเลขของข้อพิมพ์ตัวเลขจากช่วงค่า (ยิ่งหลายชุด ยิ่งลอกกันยาก)
// ---------------------------------------------------------------------
/** ค่าจาก from ถึง to ทีละ step */
export function r(from: number, to: number, step: number): number[] {
  return Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
}

/** ทุกชุดที่จับคู่ได้จากรายการค่าของแต่ละตัวแปร (ใช้ .filter คัดเฉพาะชุดที่สมเหตุผล) */
export function grid(...lists: number[][]): number[][] {
  return lists.reduce<number[][]>((acc, list) => acc.flatMap((a) => list.map((v) => [...a, v])), [[]]);
}

/** x เขียนเป็นทศนิยมไม่เกิน d ตำแหน่งได้พอดี (กันคำตอบทศนิยมไม่รู้จบ) */
export function clean(x: number, d = 2): boolean {
  const k = 10 ** d;
  return Math.abs(x * k - Math.round(x * k)) < 1e-6;
}
