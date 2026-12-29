"use client";

import type { StageId } from "@/app/lib/stages";
import { pick, variantRng, type Rng } from "@/app/lib/variant";
import { getNetForceInfo } from "@/app/lib/netForce";
import { SURFACES, getFrictionInfo, type SurfaceKey } from "@/app/lib/friction";
import { getMomentsInfo } from "@/app/lib/moments";
import { getBuoyancyInfo } from "@/app/lib/buoyancy";
import { getWorkInfo } from "@/app/lib/work";
import { getMapInfo } from "@/app/lib/explorerMap";
import { grid, r as r2 } from "@/app/lib/quizBank/types";
import type { BossId } from "@/app/lib/bossStore";

/**
 * เนื้อหาด่านบอส: ภารกิจหลายขั้นในห้องทดลอง รวมความรู้ทุกด่านย่อยของหัวข้อ
 * - setup  = จัดห้องทดลองให้ตรงเงื่อนไข (ตรวจจากสถานะห้องตอนกด "ตรวจ")
 * - answer = กรอกตัวเลข คำตอบที่ถูกคำนวณจากสถานะห้อง/พารามิเตอร์ที่สุ่ม (ไม่เฉลยในคำใบ้)
 * ตัวเลขสุ่มด้วย variantRng เท่านั้น → ผู้เล่นคนเดิมได้ชุดเดิม ผู้เล่นต่างคนได้ชุดต่างกัน
 * ทุกค่าที่สุ่มต้องจัดได้จริงด้วยตัวเลือกของห้องนั้น (ชิปแรง 10/20/50 N, มวล 5/10/20 kg ฯลฯ)
 */
export interface BossStep {
  id: string;
  lab: StageId;
  text: string;
  /** คำใบ้เมื่อยังไม่ถูก (บอกแนวคิด/สูตร ไม่บอกคำตอบ) */
  hint: string;
  kind: "setup" | "answer";
  unit?: string;
  check?: () => { ok: boolean; hint: string };
  expected?: () => number;
}

export interface BossDef {
  id: BossId;
  title: string;
  subtitle: string;
  icon: string;
  steps: BossStep[];
}

const G = 10;
/** ฝั่งขวาจัดให้โมเมนต์เท่า M ได้จริงไหม (แรง 10–60 N, ระยะ 10–50 cm ทีละ 5) */
const canBalance = (M: number) => [10, 20, 30, 40, 50, 60].some((f) => M % f === 0 && M / f >= 10 && M / f <= 50 && (M / f) % 5 === 0);

const fmt = (n: number) => String(Math.round(n * 100) / 100);

/** ความคลาดเคลื่อนที่ยอมรับของคำตอบตัวเลข (กรอกปัดทศนิยมได้) */
export function answerOk(given: number, expected: number): boolean {
  return Math.abs(given - expected) <= Math.max(0.06, Math.abs(expected) * 0.005);
}

const setup = (
  id: string, lab: StageId, text: string, hint: string, check: BossStep["check"]
): BossStep => ({ id, lab, text, hint, kind: "setup", check });

const answer = (
  id: string, lab: StageId, text: string, hint: string, unit: string, expected: () => number
): BossStep => ({ id, lab, text, hint, kind: "answer", unit, expected });

const dirTh = (d: 1 | -1) => (d === 1 ? "ไปทางขวา ▶" : "ไปทางซ้าย ◀");

// ---------------------------------------------------------------- บอส 1: แรงลัพธ์
function boss1(r: Rng): BossStep[] {
  // (มวล, ความเร่ง) ที่ให้ ΣF เป็นจำนวนเต็มคูณ 10 N จัดได้ด้วยชิปแรง
  const { m, a } = pick(r, grid([5, 10, 20], r2(1, 8, 1)).filter(([m, a]) => (m * a) % 10 === 0 && m * a <= 100)
    .map(([m, a]) => ({ m, a })));
  const dir = pick(r, [1, -1] as const);
  const F = m * a;
  return [
    setup("b1-1", 1, "ด่านแรก: ทำให้แรงสองฝั่งสมดุล (ΣF = 0) โดยแต่ละฝั่งมีแรง และแรงรวมทั้งสองฝั่งไม่น้อยกว่า 80 N",
      "แรงสมดุลคือผลรวมแรงสองฝั่งเท่ากัน ลองใช้ชิปแรงใหญ่ขึ้น",
      () => {
        const i = getNetForceInfo();
        return { ok: i.net === 0 && i.left > 0 && i.right > 0 && i.left + i.right >= 80, hint: `ตอนนี้ซ้าย ${i.left} N ขวา ${i.right} N (ต้องเท่ากัน และรวมกัน ≥ 80 N)` };
      }),
    setup("b1-2", 1, `ตั้งมวลกล่อง ${m} kg แล้วจัดแรงให้กล่องเร่ง ${dirTh(dir)} ด้วยความเร่ง ${a} m/s²`,
      "ใช้ ΣF = m × a หาแรงลัพธ์ที่ต้องการก่อน แล้วจัดชิปแรงสองฝั่งให้ผลต่างเท่านั้น",
      () => {
        const i = getNetForceInfo();
        return { ok: i.mass === m && i.net === dir * F, hint: `ตอนนี้มวล ${i.mass} kg และ ΣF = ${i.net} N (บวก = ขวา)` };
      }),
    answer("b1-3", 1, "ตอนนี้กล่องมีความเร่งขนาดเท่าไร (ใช้ค่ามวลและแรงลัพธ์ในห้องทดลอง)", "a = ΣF ÷ m", "m/s²",
      () => Math.abs(getNetForceInfo().net) / getNetForceInfo().mass),
    answer("b1-4", 1, "ถ้าแรงลัพธ์เท่าเดิมแต่มวลกล่องเพิ่มเป็น 2 เท่า ความเร่งจะเป็นเท่าไร", "มวลมากขึ้น ความเร่งเปลี่ยนอย่างไร? ใช้ a = ΣF ÷ m", "m/s²",
      () => Math.abs(getNetForceInfo().net) / (2 * getNetForceInfo().mass)),
    setup("b1-5", 1, "ความเฉื่อย: จัดแรงให้ทั้งสองฝั่งมีแรงตั้งแต่ 100 N ขึ้นไปทั้งคู่ แต่แรงลัพธ์ยังเป็นศูนย์",
      "แรงมากไม่ได้แปลว่าเร่งเสมอ ดูที่ผลต่างของแรงสองฝั่ง",
      () => {
        const i = getNetForceInfo();
        return { ok: i.left >= 100 && i.right >= 100 && i.net === 0, hint: `ตอนนี้ซ้าย ${i.left} N ขวา ${i.right} N` };
      }),
  ];
}

// ---------------------------------------------------------------- บอส 2: การเคลื่อนที่
function boss2(r: Rng): BossStep[] {
  const v = pick(r, [2, 4, 5, 8, 10, 16, 20, 25]);
  return [
    setup("b2-1", 2, "เดินจากบ้านไปให้ถึงโรงเรียน (เป้าหมาย) บนแผนที่ แล้วหยุดที่นั่น",
      "คลิกช่องที่ติดกับตัวละคร หรือกดปุ่มลูกศร เลี่ยงสิ่งกีดขวาง",
      () => ({ ok: getMapInfo().atGoal, hint: "ยังไม่ถึงโรงเรียน (หรือตัวละครยังเดินอยู่)" })),
    answer("b2-2", 2, "ตามเส้นทางที่เดินมา ระยะทางรวมเท่าไร (แต่ละช่อง = 10 m)", "ระยะทางคือความยาวตามเส้นทางที่เดินจริง นับจำนวนช่อง × 10", "m",
      () => getMapInfo().distance),
    answer("b2-3", 2, "การกระจัดจากบ้านถึงโรงเรียนมีขนาดเท่าไร (เส้นตรงจากจุดเริ่มต้นถึงจุดสิ้นสุด)", "การกระจัดเป็นเส้นตรง วัดจากแนวนอนและแนวตั้งเป็นสามเหลี่ยมมุมฉาก ใช้พีทาโกรัส", "m",
      () => getMapInfo().goalDisplacement),
    answer("b2-4", 2, `ถ้าเดินด้วยอัตราเร็ว ${v} m/s ตลอดเส้นทางที่เดินมา จะใช้เวลากี่วินาที`, "เวลา = ระยะทาง ÷ อัตราเร็ว (ใช้ระยะทางไม่ใช่การกระจัด)", "s",
      () => getMapInfo().distance / v),
    answer("b2-5", 2, `ด้วยเวลานั้น (เดิน ${v} m/s) ขนาดความเร็วเฉลี่ย = การกระจัด ÷ เวลา เท่ากับเท่าไร`, "ความเร็วใช้การกระจัด ส่วนอัตราเร็วใช้ระยะทาง จึงไม่เท่ากันถ้าเส้นทางไม่ตรง", "m/s",
      () => {
        const i = getMapInfo();
        return i.goalDisplacement / (i.distance / v);
      }),
  ];
}

// ---------------------------------------------------------------- บอส 3: แรงเสียดทาน
function boss3(r: Rng): BossStep[] {
  const surf = pick(r, ["ice", "wood", "sand"] as SurfaceKey[]);
  const m = pick(r, [5, 10, 15, 20, 25, 30]);
  const S = SURFACES[surf];
  return [
    setup("b3-1", 3, `ตั้ง ${S.label} มวล ${m} kg แล้วตั้งแรงดึงให้กล่อง "ยังไม่ขยับ" แต่ใกล้จะขยับ (แรงดึงไม่เกิน f_s,max และมากกว่า 80% ของ f_s,max)`,
      "แรงดึงต้องไม่เกินแรงเสียดทานสถิตสูงสุด f_s,max = μs × N (N = mg) ลองคำนวณก่อน",
      () => {
        const i = getFrictionInfo();
        const ok = i.surface === surf && i.mass === m && i.force > 0 && i.force <= i.maxStatic && i.force >= 0.8 * i.maxStatic;
        return { ok, hint: i.surface !== surf || i.mass !== m ? "ตั้งพื้นผิวและมวลให้ตรงโจทย์ก่อน" : `ตอนนี้แรงดึง ${i.force} N (กล่องจะ${i.force > i.maxStatic ? "ขยับแล้ว" : "ยังไม่ขยับ"})` };
      }),
    answer("b3-2", 3, "แรงเสียดทานสถิตสูงสุด f_s,max ของการตั้งค่านี้เท่าไร", "f_s,max = μs × m × g (g = 10 m/s², ค่า μs ดูที่ห้องทดลอง)", "N",
      () => getFrictionInfo().maxStatic),
    setup("b3-3", 3, "เพิ่มแรงดึงให้กล่องเริ่มขยับ (แรงดึงมากกว่า f_s,max)",
      "ต้องดึงให้มากกว่า f_s,max ถึงจะชนะแรงเสียดทานสถิต",
      () => {
        const i = getFrictionInfo();
        return { ok: i.force > i.maxStatic, hint: `แรงดึง ${i.force} N ยังไม่มากกว่า f_s,max = ${fmt(i.maxStatic)} N` };
      }),
    answer("b3-4", 3, "ขณะกล่องเคลื่อนที่ แรงเสียดทานจลน์ f_k เท่าไร", "f_k = μk × m × g (ใช้ μk ของพื้นผิวนี้)", "N",
      () => SURFACES[getFrictionInfo().surface].muk * getFrictionInfo().mass * G),
    answer("b3-5", 3, "ขณะเคลื่อนที่ด้วยแรงดึงปัจจุบัน แรงลัพธ์ที่ทำให้กล่องเร่งเท่าไร", "แรงลัพธ์ = แรงดึง − f_k", "N",
      () => getFrictionInfo().force - SURFACES[getFrictionInfo().surface].muk * getFrictionInfo().mass * G),
    setup("b3-6", 3, "เปรียบเทียบพื้นผิว: เลือกพื้นผิวและมวลที่ทำให้ f_s,max ไม่น้อยกว่า 100 N",
      "เพิ่มมวลหรือเลือกพื้นที่ฝืดกว่า",
      () => {
        const i = getFrictionInfo();
        return { ok: i.maxStatic >= 100, hint: `ตอนนี้ f_s,max = ${fmt(i.maxStatic)} N` };
      }),
  ];
}

// ---------------------------------------------------------------- บอส 4: โมเมนต์
function boss4(r: Rng): BossStep[] {
  // (แรงซ้าย, ระยะซ้าย cm) ที่ฝั่งขวาจัดสมดุลได้ด้วยแรง 10–60 N และระยะ 10–50 cm
  const L = pick(r, grid([20, 30, 40, 50, 60], [10, 15, 20, 25, 30]).filter(([f, d]) => canBalance(f * d))
    .map(([f, d]) => ({ f, d })));
  // โจทย์คำนวณ: (แรงซ้าย, ระยะซ้าย, ระยะขวา) → แรงขวา (จำนวนเต็ม)
  const Q = pick(r, grid([20, 30, 40, 50, 60], [10, 15, 20, 25, 30, 40], [10, 15, 20, 25, 30, 40])
    .filter(([f, dl, dr]) => dl !== dr && Number.isInteger((f * dl) / dr) && (f * dl) / dr <= 100)
    .map(([f, dl, dr]) => ({ f, dl, dr })));
  return [
    setup("b4-1", 4, "ทำให้คานสมดุล (โมเมนต์ซ้าย = โมเมนต์ขวา) โดยแรงสองฝั่งไม่เท่ากัน",
      "M = F × d ใช้ระยะห่างช่วยชดเชยแรงที่ต่างกัน",
      () => {
        const i = getMomentsInfo();
        return { ok: i.ml === i.mr && i.fl !== i.fr, hint: i.ml === i.mr ? "คานสมดุลแล้ว แต่แรงสองฝั่งยังเท่ากัน" : `โมเมนต์ซ้าย ${i.ml} ขวา ${i.mr} N·cm` };
      }),
    setup("b4-2", 4, `ตั้งฝั่งซ้ายแรง ${L.f} N ที่ระยะ ${L.d} cm แล้วจัดฝั่งขวาให้คานสมดุล`,
      "คิดโมเมนต์ฝั่งซ้ายก่อน แล้วหาแรงและระยะฝั่งขวาที่ให้โมเมนต์เท่ากัน",
      () => {
        const i = getMomentsInfo();
        return { ok: i.fl === L.f && i.dl === L.d && i.ml === i.mr, hint: i.fl !== L.f || i.dl !== L.d ? "ตั้งฝั่งซ้ายให้ตรงโจทย์ก่อน" : `โมเมนต์ซ้าย ${i.ml} ขวา ${i.mr} N·cm` };
      }),
    answer("b4-3", 4, "ตอนนี้โมเมนต์ฝั่งซ้ายเท่าไร (ระยะเป็น cm ให้ตอบเป็น N·cm)", "M = F × d", "N·cm",
      () => getMomentsInfo().ml),
    setup("b4-4", 4, "การผ่อนแรงด้วยคาน: จัดให้สมดุลโดยแรงฝั่งขวาน้อยกว่าฝั่งซ้ายอย่างน้อย 2 เท่า",
      "ระยะห่างจากจุดหมุนยิ่งมาก ใช้แรงน้อยลงได้ ลองตั้งแรงซ้ายมาก ๆ",
      () => {
        const i = getMomentsInfo();
        return { ok: i.ml === i.mr && i.fr * 2 <= i.fl, hint: i.ml !== i.mr ? "ต้องสมดุลก่อน" : `แรงซ้าย ${i.fl} N ขวา ${i.fr} N (ขวาต้องไม่เกินครึ่งของซ้าย)` };
      }),
    answer("b4-5", 4, `คานสมดุล: ฝั่งซ้ายแรง ${Q.f} N ห่างจุดหมุน ${Q.dl} cm ฝั่งขวาห่าง ${Q.dr} cm ต้องใช้แรงฝั่งขวากี่ N`, "สมดุลเมื่อ F₁d₁ = F₂d₂", "N",
      () => (Q.f * Q.dl) / Q.dr),
  ];
}

// ---------------------------------------------------------------- บอส 5: ความดัน/แรงพยุง
function boss5(r: Rng): BossStep[] {
  const V = pick(r, [100, 200, 300]);
  const h = pick(r, [0.05, 0.1, 0.15, 0.2, 0.25, 0.3]);
  return [
    setup("b5-1", 5, "ตั้งของเหลวเป็นน้ำมัน แล้วเลือกวัตถุที่ \"จมในน้ำมัน แต่ลอยในน้ำเกลือ\"",
      "ดูตารางความหนาแน่น: วัตถุต้องหนาแน่นกว่าน้ำมัน (0.8) แต่เบากว่าน้ำเกลือ (1.2)",
      () => {
        const i = getBuoyancyInfo();
        return { ok: i.liquid === "oil" && i.rhoObj > 0.8 && i.rhoObj < 1.2, hint: `ตอนนี้ ${i.liquid === "oil" ? "น้ำมัน" : "ยังไม่ใช่น้ำมัน"} · วัตถุ ${i.rhoObj} g/cm³` };
      }),
    setup("b5-2", 5, "เปลี่ยนของเหลวเป็นน้ำเกลือ แล้วทำให้วัตถุ \"ลอย\"",
      "วัตถุลอยเมื่อความหนาแน่นน้อยกว่าของเหลว",
      () => {
        const i = getBuoyancyInfo();
        return { ok: i.liquid === "salt" && i.rhoObj < i.rhoLiq, hint: `ตอนนี้ของเหลว ${i.rhoLiq} g/cm³ วัตถุ ${i.rhoObj} g/cm³` };
      }),
    setup("b5-3", 5, `ตั้งปริมาตรวัตถุเป็น ${V} cm³`, "เลือกปุ่มปริมาตรในห้องทดลอง",
      () => ({ ok: getBuoyancyInfo().volume === V, hint: `ตอนนี้ ${getBuoyancyInfo().volume} cm³` })),
    answer("b5-4", 5, "น้ำหนักของวัตถุเท่าไร (ความหนาแน่นดูที่ห้องทดลอง, g = 10 m/s²)", "น้ำหนัก = ρ × V × g (แปลง g/cm³ และ cm³ เป็น kg/m³ และ m³ ให้ถูก หรือใช้ ρ[g/cm³] × V[cm³] ÷ 100 ได้ผลเป็น N)", "N",
      () => getBuoyancyInfo().rhoObj * getBuoyancyInfo().volume * 0.01),
    answer("b5-5", 5, "ขณะวัตถุลอยนิ่ง แรงพยุงที่กระทำต่อวัตถุเท่าไร", "วัตถุลอยนิ่ง แรงพยุงสมดุลกับน้ำหนัก", "N",
      () => getBuoyancyInfo().rhoObj * getBuoyancyInfo().volume * 0.01),
    answer("b5-6", 5, `ความดันของน้ำเกลือที่ความลึก ${h} m เท่าไร (ความหนาแน่นน้ำเกลือ 1.2 g/cm³ = 1200 kg/m³)`, "P = ρ × g × h", "Pa",
      () => 1200 * G * h),
  ];
}

// ---------------------------------------------------------------- บอส 6: งาน
function boss6(r: Rng): BossStep[] {
  // แรงเข็นปรับทีละ 10 N (10–100) ระยะเป้าหมาย 1/2/4/5 m
  const push = pick(r, grid([20, 30, 40, 50, 60, 70, 80, 90], [2, 4, 5]).map(([F, s]) => ({ F, s })));
  const lift = { m: pick(r, [2, 5, 10]), h: pick(r, [1, 2, 4, 5]) };
  const Q = pick(r, grid([15, 25, 30, 35, 40, 45, 60], [2, 3, 4, 6, 8]).map(([F, s]) => ({ F, s })));
  const T = pick(r, grid([15, 20, 25, 30, 35, 40, 45], [3, 4, 5, 6, 8]).map(([F, s]) => ({ W: F * s, s })));
  return [
    setup("b6-1", 6, `เลือกโหมดเข็น ตั้งแรง ${push.F} N และระยะเป้าหมาย ${push.s} m`, "งานจากการผลัก W = F × s ตั้งแรงและระยะให้ตรง",
      () => {
        const i = getWorkInfo();
        return { ok: i.mode === "push" && i.force === push.F && i.target === push.s, hint: `ตอนนี้โหมด ${i.mode} แรง ${i.force} N ระยะ ${i.target} m` };
      }),
    answer("b6-2", 6, "งานที่ทำจากการเข็นครั้งนี้เท่าไร", "W = F × s", "J", () => push.F * push.s),
    setup("b6-3", 6, `เลือกโหมดยก ยกวัตถุมวล ${lift.m} kg สูง ${lift.h} m`, "ตั้งโหมดยก มวล และระยะเป้าหมายให้ตรงโจทย์",
      () => {
        const i = getWorkInfo();
        return { ok: i.mode === "lift" && i.mass === lift.m && i.target === lift.h, hint: `ตอนนี้โหมด ${i.mode} มวล ${i.mass} kg ระยะ ${i.target} m` };
      }),
    answer("b6-4", 6, "งานจากการยกครั้งนี้เท่าไร (แรงยก = น้ำหนัก, g = 10 m/s²)", "แรงยก = m × g แล้ว W = F × h", "J", () => lift.m * G * lift.h),
    setup("b6-5", 6, "แรงที่ไม่ทำงาน: เลือกโหมดที่ออกแรงแล้ว \"ไม่เกิดงาน\"",
      "งานเกิดเมื่อวัตถุเคลื่อนที่ตามแนวแรง ดูว่าโหมดไหนไม่เป็นเช่นนั้น",
      () => {
        const m = getWorkInfo().mode;
        return { ok: m === "carry" || m === "wall", hint: "โหมดนี้ยังเกิดงานอยู่ ลองโหมดอื่น" };
      }),
    answer("b6-6", 6, `ออกแรง ${Q.F} N ผลักกล่องไปตามแนวแรง ${Q.s} m งานเท่าไร`, "W = F × s", "J", () => Q.F * Q.s),
    answer("b6-7", 6, `ต้องการทำงาน ${T.W} J ในระยะ ${T.s} m ตามแนวแรง ต้องออกแรงกี่ N`, "จัดสูตร W = F × s ใหม่ให้หา F", "N", () => T.W / T.s),
  ];
}

// ---------------------------------------------------------------- บอสรวมทุกหัวข้อ
function bossFinal(r: Rng): BossStep[] {
  // (พื้นผิว, มวล) ที่ f_k เป็น 20/30/40/60 N → ใช้ต่อกับคานและแรงลัพธ์ได้
  const C = pick(r, [
    { surf: "wood" as SurfaceKey, m: 5, fk: 20 },
    { surf: "sand" as SurfaceKey, m: 5, fk: 30 },
    { surf: "wood" as SurfaceKey, m: 10, fk: 40 },
    { surf: "sand" as SurfaceKey, m: 10, fk: 60 },
  ]);
  const s = pick(r, [2, 3, 4, 5, 6, 8]);
  const V = pick(r, [100, 200, 300]);
  const extra = pick(r, [20, 30, 40, 50, 60, 70]);
  const S = SURFACES[C.surf];
  return [
    setup("f-1", 3, `[แรงเสียดทาน] ตั้ง ${S.label} และมวลกล่อง ${C.m} kg`, "เลือกพื้นผิวและมวลให้ตรงโจทย์",
      () => {
        const i = getFrictionInfo();
        return { ok: i.surface === C.surf && i.mass === C.m, hint: `ตอนนี้ ${SURFACES[i.surface].label} มวล ${i.mass} kg` };
      }),
    answer("f-2", 3, "แรงเสียดทานจลน์ที่ต้านเมื่อกล่องเลื่อนอยู่ f_k เท่าไร", "f_k = μk × m × g", "N", () => S.muk * C.m * G),
    answer("f-3", 6, `[งาน] เข็นกล่องนี้ด้วยแรงเท่ากับ f_k เพื่อให้เลื่อนด้วยความเร็วคงที่เป็นระยะ ${s} m ต้องทำงานกี่ J`, "W = F × s โดย F = f_k จากข้อก่อน", "J", () => C.fk * s),
    setup("f-4", 4, `[โมเมนต์] ใช้คานช่วยชนะแรงต้านนี้: ตั้งฝั่งซ้ายแรง ${C.fk} N ที่ระยะ 20 cm แล้วจัดฝั่งขวาให้สมดุล โดยแรงฝั่งขวาน้อยกว่า ${C.fk} N`,
      "M = F × d ฝั่งขวาใช้แรงน้อยลงได้ถ้าระยะห่างมากขึ้น",
      () => {
        const i = getMomentsInfo();
        return { ok: i.fl === C.fk && i.dl === 20 && i.ml === i.mr && i.fr < i.fl, hint: i.fl !== C.fk || i.dl !== 20 ? "ตั้งฝั่งซ้ายให้ตรงโจทย์ก่อน" : `โมเมนต์ซ้าย ${i.ml} ขวา ${i.mr} N·cm` };
      }),
    setup("f-5", 5, `[แรงพยุง] ตั้งปริมาตรวัตถุ ${V} cm³ และทำให้วัตถุลอยในของเหลวที่ไม่ใช่น้ำ`, "วัตถุลอยเมื่อเบากว่าของเหลว ลองน้ำมันหรือน้ำเกลือ",
      () => {
        const i = getBuoyancyInfo();
        return { ok: i.volume === V && i.liquid !== "water" && i.rhoObj < i.rhoLiq, hint: i.volume !== V ? "ตั้งปริมาตรให้ตรงก่อน" : i.liquid === "water" ? "ต้องไม่ใช่น้ำ" : "วัตถุยังไม่ลอย ลองเปลี่ยนวัตถุ" };
      }),
    answer("f-6", 5, "ขณะวัตถุลอยนิ่ง แรงพยุงเท่าไร", "แรงพยุงขณะลอย = น้ำหนักวัตถุ = ρ × V × g", "N", () => getBuoyancyInfo().rhoObj * V * 0.01),
    setup("f-7", 1, `[แรงลัพธ์] ตั้งแรงฝั่งซ้าย ${C.fk} N (แทนแรงต้านเสียดทาน) และแรงฝั่งขวา ${C.fk + extra} N (แรงดึง)`, "จัดชิปแรงให้ผลรวมแต่ละฝั่งตรงโจทย์",
      () => {
        const i = getNetForceInfo();
        return { ok: i.left === C.fk && i.right === C.fk + extra, hint: `ตอนนี้ซ้าย ${i.left} N ขวา ${i.right} N` };
      }),
    answer("f-8", 1, "กล่องมวลตามที่ตั้งในห้องนี้ มีความเร่งเท่าไร (ดูมวลในห้องทดลอง)", "a = ΣF ÷ m", "m/s²",
      () => (getNetForceInfo().right - getNetForceInfo().left) / getNetForceInfo().mass),
  ];
}

export const BOSS_META: Record<BossId, { title: string; subtitle: string; icon: string }> = {
  "1": { title: "บอสแห่งสนามประลองแรง", subtitle: "รวมแรงสมดุล แรงลัพธ์ ความเฉื่อย และ ΣF = ma", icon: "⚖️" },
  "2": { title: "บอสนักสำรวจ", subtitle: "รวมระยะทาง การกระจัด อัตราเร็ว และความเร็ว", icon: "🧭" },
  "3": { title: "บอสแรงเสียดทาน", subtitle: "รวมแรงเสียดทานสถิต จลน์ พื้นผิว และมวล", icon: "🧱" },
  "4": { title: "บอสไม้กระดานหก", subtitle: "รวมโมเมนต์ ทิศการหมุน การผ่อนแรงด้วยคาน", icon: "🎠" },
  "5": { title: "บอสแห่งท้องทะเล", subtitle: "รวมความดันในของเหลว แรงพยุง การลอยและการจม", icon: "🌊" },
  "6": { title: "บอสแห่งงาน", subtitle: "รวมงานจากการผลัก การยก และแรงที่ไม่ทำงาน", icon: "🏋️" },
  final: { title: "ราชาห้องทดลอง (บอสรวมทุกหัวข้อ)", subtitle: "ผสมความรู้จากหลายหัวข้อในภารกิจเดียว", icon: "👑" },
};

const BUILDERS: Record<BossId, (r: Rng) => BossStep[]> = {
  "1": boss1, "2": boss2, "3": boss3, "4": boss4, "5": boss5, "6": boss6, final: bossFinal,
};

/** สร้างบอสสำหรับผู้เล่น/รอบปัจจุบัน (เรียกเมื่อ variant key พร้อมแล้วเท่านั้น) */
export function getBoss(id: BossId): BossDef {
  return { id, ...BOSS_META[id], steps: BUILDERS[id](variantRng("boss", id)) };
}

export const isBossId = (x: string): x is BossId => x in BOSS_META;
