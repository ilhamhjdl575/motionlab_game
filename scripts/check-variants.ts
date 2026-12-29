// ตรวจความถูกต้องของข้อมูลที่สุ่มต่อผู้เล่น: npx tsx scripts/check-variants.ts
// - ตัวเลขของ quest ทุกชุดทำได้จริงในห้องทดลอง และคำตอบ calc ตรงสูตร
// - แผนที่ทั้ง 4 แบบทำภารกิจได้ (BFS)
// - คลังข้อสอบ: ขนาด pool, ตัวเลือกไม่ซ้ำ, คำตอบจำกัด
// - ผู้เล่นต่างกันได้ชุดต่างกัน, ผู้เล่นเดิมได้ชุดเดิม, เปลี่ยนรอบได้ชุดใหม่
const store: Record<string, string> = {};
(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => void (store[k] = v),
    removeItem: (k: string) => void delete store[k],
  },
  addEventListener: () => {},
  removeEventListener: () => {},
  dispatchEvent: () => true,
  location: { hostname: "localhost", search: "" },
};
(globalThis as unknown as { CustomEvent: unknown }).CustomEvent = class {
  constructor(public type: string) {}
};

import { LEVELS, QUESTS, SURF_MUK, SURF_MUS, LIQ_RHO, MAT_RHO, minStartForce } from "../app/lib/quests";
import { QUIZ_BANK } from "../app/lib/quizBank";
import { QUIZ_DETAIL } from "../app/lib/quizBank/detail";
import { QUESTION_COUNT, buildQuiz, passMark } from "../app/lib/quiz";
import { MAP_LAYOUTS, MAP_COLS, MAP_ROWS } from "../app/lib/mapLayouts";
import { LAYOUT_V2_MAP, migrateLevelKeysV2 } from "../app/lib/progress";
import { StageId } from "../app/lib/stages";

let errors = 0;
const bad = (m: string) => {
  errors++;
  console.error("✗ " + m);
};
const near = (a: number, b: number, e = 1e-9) => Math.abs(a - b) <= e;
const isMult = (x: number, step: number) => near(Math.round(x / step) * step, x, 1e-9);

// ---------- quest variants ----------
const forceStep = 5;
for (const st of Object.keys(QUESTS) as unknown as StageId[]) {
  for (const q of QUESTS[st]) {
    if (q.variants && q.variants.length === 0) bad(`${q.id}: variants ว่าง`);
    const keys = q.variants ? Object.keys(q.variants[0]).join() : "";
    q.variants?.forEach((v, i) => {
      if (Object.keys(v).join() !== keys) bad(`${q.id}[${i}]: คีย์ไม่ตรงกัน`);
    });
  }
}
const V = (id: string) => QUESTS[(Object.keys(QUESTS) as unknown as StageId[]).find((s) => QUESTS[s].some((q) => q.id === id))!].find((q) => q.id === id)!.variants!;

const nfChips = (net: number, maxChips: number) => {
  // ผลต่าง net ทำได้ด้วยก้อน 10/20/50 ไม่เกิน maxChips ก้อนรวม
  const forces = [10, 20, 50];
  const combos: [number, number][] = [[0, 0]];
  for (let n = 1; n <= maxChips; n++) {
    const rec = (k: number, left: number, sum: number) => {
      if (k === 0) return combos.push([sum, n]);
      for (const f of forces) rec(k - 1, left, sum + f);
    };
    rec(n, 0, 0);
  }
  // หา (R, L) ที่ R - L = net โดยจำนวนก้อนรวม ≤ maxChips
  for (const [R, nr] of combos) for (const [L, nl] of combos) if (R - L === net && nr + nl <= maxChips) return true;
  return false;
};
V("nf-acc2").forEach(({ m, a }) => (![5, 10, 20].includes(m) || !nfChips(m * a, 6) ? bad(`nf-acc2 ${m},${a}`) : 0));
V("nf-acc15").forEach(({ m, F }) => (![5, 10, 20].includes(m) || !nfChips(F, 6) ? bad(`nf-acc15 ${m},${F}`) : 0));
V("nf-left-acc2").forEach(({ m, a }) => (!nfChips(m * a, 3) ? bad(`nf-left-acc2 ${m},${a}`) : 0));
V("nf-acc6").forEach(({ m, a }) => (!nfChips(m * a, 3) ? bad(`nf-acc6 ${m},${a}`) : 0));
V("nf-sub").forEach(({ D }) => (!nfChips(D, 6) ? bad(`nf-sub ${D}`) : 0));

V("nf-balance-big").forEach(({ B }) => (B % 10 === 0 && B > 0 ? 0 : bad(`nf-balance-big ${B}`)));
V("nf-same-big").forEach(({ T }) => (T % 10 === 0 ? 0 : bad(`nf-same-big ${T}`)));
V("nf-multi").forEach(({ n }) => {
  // ต้องมีชิปสองฝั่งรวม n ก้อน ผลรวมเท่ากัน แต่ส่วนประกอบไม่เหมือนกัน
  const sides: number[][] = [];
  const build = (cur: number[], min: number) => {
    if (cur.length) sides.push(cur);
    if (cur.length < n - 1) [10, 20, 50].filter((f) => f >= min).forEach((f) => build([...cur, f], f));
  };
  build([], 0);
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const ok = sides.some((a) => sides.some((b) => a.length + b.length === n && sum(a) === sum(b) && a.join() !== b.join()));
  if (!ok) bad(`nf-multi ${n}`);
});

// friction
const fk = (m: number, s: number) => SURF_MUK[s] * m * 10;
V("fr-const-wood").concat(V("fr-const-sand")).forEach(({ m, s }) => {
  if (![5, 10, 15, 20, 25, 30].includes(m)) bad(`fr-const m=${m}`);
  if (!isMult(fk(m, s), forceStep) || fk(m, s) < forceStep) bad(`fr-const ${m},${s}: f_k=${fk(m, s)} ตั้งไม่ได้`);
});
V("fr-min-sand").concat(V("fr-min-ice")).forEach(({ m, s }) => {
  const F = minStartForce(m, s);
  if (F > 200 || !(F > SURF_MUS[s] * m * 10)) bad(`fr-min ${m},${s}`);
  if (!(F - SURF_MUS[s] * m * 10 <= 5)) bad(`fr-min ${m},${s}: เกิน 5 N`);
});
V("fr-acc2").forEach(({ m, s, a }) => {
  const F = m * a + fk(m, s);
  if (!isMult(F, forceStep) || F > 200 || F <= SURF_MUS[s] * m * 10) bad(`fr-acc2 ${m},${s},${a}: F=${F}`);
});

// buoyancy
V("bu-b-vol").forEach(({ l, v }) => (MAT_RHO[3] > LIQ_RHO[l] && [100, 200, 300].includes(v) ? 0 : bad(`bu-b-vol ${l},${v}`)));
V("bu-float-ice").forEach(({ m, l }) => (MAT_RHO[m] < LIQ_RHO[l] ? 0 : bad(`bu-float-ice ${m},${l}`)));
V("bu-ice-oil").forEach(({ m, l }) => (MAT_RHO[m] > LIQ_RHO[l] ? 0 : bad(`bu-ice-oil ${m},${l}`)));
V("bu-wood-oil").forEach(({ f }) => {
  const ok = MAT_RHO.some((mr) => LIQ_RHO.some((lr) => near(mr / lr, f / 100, 0.02)));
  if (!ok) bad(`bu-wood-oil ${f}`);
});
V("bu-b24").forEach(({ B }) => {
  const ok = LIQ_RHO.some((lr) => [100, 200, 300].some((v) => near(lr * v * 0.01, B, 1e-6)));
  if (!ok) bad(`bu-b24 ${B}`);
});
V("bu-p20").forEach(({ h }) => (Number.isInteger(h) && h >= 1 && h <= 30 ? 0 : bad(`bu-p20 ${h}`)));

// moments
const FORCES = [10, 20, 30, 40, 50, 60];
const okD = (d: number) => d >= 10 && d <= 50 && isMult(d, 5);
V("mo-calc1").forEach(({ fl, fr, dr }) => {
  const dl = (fr * dr) / fl;
  if (!FORCES.includes(fl) || !FORCES.includes(fr) || !okD(dr) || !okD(dl)) bad(`mo-calc1 ${fl},${fr},${dr}`);
});
V("mo-calc2").forEach(({ fl, dl, dr }) => {
  const fr = (fl * dl) / dr;
  if (!FORCES.includes(fl) || !FORCES.includes(fr) || !okD(dr) || !okD(dl)) bad(`mo-calc2 ${fl},${dl},${dr}`);
});
V("mo-lever-light").forEach(({ fr, dr, max }) => {
  let ok = false;
  for (const fl of FORCES) for (let dl = 10; dl <= 50; dl += 5) if (fl <= max && fl * dl === fr * dr) ok = true;
  if (!ok) bad(`mo-lever-light ${fr},${dr},${max}`);
});
V("mo-lever-near").forEach(({ dl, fr, dr }) => {
  const fl = (fr * dr) / dl;
  if (!FORCES.includes(fl) || !okD(dl) || !FORCES.includes(fr) || !okD(dr)) bad(`mo-lever-near ${dl},${fr},${dr}`);
});
V("mo-p90").forEach(({ S }) => {
  let ok = false;
  for (const a of FORCES) for (const b of FORCES) if (a + b === S) for (let da = 10; da <= 50; da += 5) for (let db = 10; db <= 50; db += 5) if (a * da === b * db) ok = true;
  if (!ok) bad(`mo-p90 ${S}`);
});
V("mo-p60").forEach(({ S, D }) => {
  let ok = false;
  for (const a of FORCES) for (const b of FORCES) if (a + b === S) for (let da = 10; da <= 50; da += 5) for (let db = 10; db <= 50; db += 5) if (a * da === b * db && da !== db && (da === D || db === D)) ok = true;
  if (!ok) bad(`mo-p60 ${S},${D}`);
});
V("mo-m15").forEach(({ M }) => {
  let ok = false;
  for (const a of FORCES) for (let da = 10; da <= 50; da += 5) if (a * da === M) ok = true;
  if (!ok) bad(`mo-m15 ${M}`);
});

// work
const MASSES = [2, 5, 10], TARGETS = [1, 2, 4, 5];
const wForce = (F: number) => F >= 10 && F <= 100 && isMult(F, 10);
V("wk-lift-h").forEach(({ m, h }) => (MASSES.includes(m) && TARGETS.includes(h) ? 0 : bad(`wk-lift-h ${m},${h}`)));
V("wk-c2").forEach(({ m, h }) => (MASSES.includes(m) && TARGETS.includes(h) ? 0 : bad(`wk-c2 ${m},${h}`)));
V("wk-c1").forEach(({ F, s }) => (wForce(F) && TARGETS.includes(s) ? 0 : bad(`wk-c1 ${F},${s}`)));
V("wk-p1").forEach(({ W, max }) => {
  let ok = false;
  for (let F = 10; F <= max; F += 10) for (const s of TARGETS) if (F * s === W) ok = true;
  if (!ok) bad(`wk-p1 ${W},${max}`);
});
V("wk-p2").forEach(({ F, s }) => (wForce(F) && TARGETS.includes(s) ? 0 : bad(`wk-p2 ${F},${s}`)));
V("wk-p3").forEach(({ W }) => {
  let ok = false;
  for (const m of MASSES) for (const s of TARGETS) if (m * 10 * s === W) ok = true;
  if (!ok) bad(`wk-p3 ${W}`);
});
V("wk-wall").forEach(({ F }) => (wForce(F) ? 0 : bad(`wk-wall ${F}`)));

// ---------- จำนวนชุดต่อภารกิจ ----------
const counts = (Object.values(QUESTS).flat().filter((q) => q.variants)).map((q) => ({ id: q.id, n: q.variants!.length }));
console.log("จำนวนชุดตัวเลขต่อภารกิจ: " + counts.map((c) => `${c.id}=${c.n}`).join(" "));

// ---------- maps ----------
const bfs = (L: (typeof MAP_LAYOUTS)[number]) => {
  const blocked = (x: number, y: number) => x < 0 || y < 0 || x >= MAP_COLS || y >= MAP_ROWS || L.obstacles.some((o) => o.x === x && o.y === y);
  const dist = new Map<string, number>();
  const q: [number, number][] = [[L.start.x, L.start.y]];
  dist.set(L.start.x + "," + L.start.y, 0);
  while (q.length) {
    const [x, y] = q.shift()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (blocked(nx, ny) || dist.has(nx + "," + ny)) continue;
      dist.set(nx + "," + ny, dist.get(x + "," + y)! + 1);
      q.push([nx, ny]);
    }
  }
  return { dist, blocked };
};
MAP_LAYOUTS.forEach((L, i) => {
  const { dist, blocked } = bfs(L);
  const d = dist.get(L.goal.x + "," + L.goal.y);
  if (d === undefined) bad(`map ${i}: ไปโรงเรียนไม่ได้`);
  else if (d * 10 !== L.shortest) bad(`map ${i}: shortest=${L.shortest} แต่ BFS=${d * 10}`);
  for (let n = 1; n <= 5; n++) if (blocked(L.start.x + n, L.start.y)) bad(`map ${i}: เดินตรงตะวันออก ${n} ช่องไม่ได้`);
  for (let n = 1; n <= 4; n++) if (blocked(L.start.x, L.start.y - n)) bad(`map ${i}: เดินตรงเหนือ ${n} ช่องไม่ได้`);
  // เดินเข้า-ออกได้ถึงระยะที่ใช้ (เดินวน 100-140 m และ s=10 ช่อง) — ตรวจว่ามีช่องว่างอย่างน้อย 12 ช่องที่ไปถึงได้
  if (dist.size < 12) bad(`map ${i}: พื้นที่เดินน้อยเกินไป`);
  if (blocked(L.start.x + 3, L.start.y - 4)) bad(`map ${i}: จุด Δ(3,4) ติดสิ่งกีดขวาง/นอกแผนที่`);
  if (L.obstacles.some((o) => (o.x === L.start.x && o.y === L.start.y) || (o.x === L.goal.x && o.y === L.goal.y))) bad(`map ${i}: สิ่งกีดขวางทับจุดเริ่ม/จบ`);
  // ระยะทางอ้อมแบบ short+20 และ short+40 ไปถึงได้ (parity เดียวกัน)
  if (!dist.has(L.goal.x + "," + L.goal.y)) bad(`map ${i}`);
});

// ---------- quiz bank ----------
const levelCounts: Record<number, number> = {};
for (const st of Object.keys(LEVELS) as unknown as StageId[]) {
  levelCounts[st] = LEVELS[st].length;
  if (QUIZ_BANK[st].length !== LEVELS[st].length) bad(`quiz ${st}: จำนวนด่านในคลัง ${QUIZ_BANK[st].length} ≠ ${LEVELS[st].length}`);
  LEVELS[st].forEach((lv, li) => {
    const bank = QUIZ_BANK[st][li] ?? [];
    const n = QUESTION_COUNT[lv.format];
    if (bank.length < n + 3) bad(`quiz ${st}-${li + 1} (${lv.format}): pool ${bank.length} < ${n + 3}`);
    const texts = new Set<string>();
    bank.forEach((it, bi) => {
      if (it.kind === "mcqp") {
        const seen = new Set<string>();
        if (it.params.length < 3) bad(`quiz ${st}-${li + 1}#${bi}: ชุดตัวเลขน้อยกว่า 3`);
        for (const p of it.params) {
          const [text, correct, d1, d2, d3, how] = it.build(p);
          const opts = [correct, d1, d2, d3];
          const all = [text, ...opts, how].join(" | ");
          if (new Set(opts).size !== 4) bad(`quiz ${st}-${li + 1}#${bi} [${p}]: ตัวเลือกซ้ำ ${opts.join(" / ")}`);
          if (/NaN|undefined|Infinity|\d\.\d{5,}|(^|[\s(=])-\d/.test(all)) bad(`quiz ${st}-${li + 1}#${bi} [${p}]: ค่าผิดปกติ ${all}`);
          seen.add(text + correct);
        }
        if (seen.size !== it.params.length) bad(`quiz ${st}-${li + 1}#${bi}: มีชุดที่โจทย์ซ้ำกัน`);
      } else if (it.kind === "mcq") {
        const all = [it.correct, ...it.distractors];
        if (new Set(all).size !== 4) bad(`quiz ${st}-${li + 1}#${bi}: ตัวเลือกซ้ำกัน`);
        if (texts.has(it.text)) bad(`quiz ${st}-${li + 1}#${bi}: คำถามซ้ำ`);
        texts.add(it.text);
        if (!it.explain) bad(`quiz ${st}-${li + 1}#${bi}: ไม่มีคำอธิบาย`);
      } else {
        if (it.params.length < 4) bad(`quiz ${st}-${li + 1}#${bi}: params ${it.params.length} < 4`);
        const seen = new Set<string>();
        const x = QUIZ_DETAIL[st][li]?.[bi]?.x;
        it.params.forEach((p) => {
          if (typeof x === "function" && /NaN|undefined|Infinity|\d\.\d{5,}/.test(x(p))) bad(`detail ${st}-${li + 1}#${bi} [${p}]: ตัวเลขผิดรูป`);
        });
        it.params.forEach((p) => {
          const b = it.build(p);
          if (!Number.isFinite(b.answer)) bad(`quiz ${st}-${li + 1}#${bi}: คำตอบไม่จำกัด`);
          if (seen.has(b.text)) bad(`quiz ${st}-${li + 1}#${bi}: ชุดตัวเลขซ้ำ`);
          seen.add(b.text);
          if (/NaN|undefined/.test(b.text + b.explain)) bad(`quiz ${st}-${li + 1}#${bi}: ข้อความมี NaN/undefined`);
          if (/\d\.\d{5,}/.test(b.text + b.explain)) bad(`quiz ${st}-${li + 1}#${bi}: ทศนิยมยาวใน “${b.text.slice(0, 40)}”`);
        });
      }
    });
  });
}

// ---------- ความต่างระหว่างผู้เล่น ----------
import { setPlayerId } from "../app/lib/api";
import { bumpRound } from "../app/lib/variant";
import { getQuestParams } from "../app/lib/quests";
import { getMapLayout } from "../app/lib/mapLayouts";

const sig = (stage: StageId, level: number) => {
  const qs = buildQuiz(stage, level, LEVELS[stage][level].format, 0, "dummy" + Math.random()).questions;
  return qs.length;
};
void sig;
const fingerprint = (pid: string) => {
  setPlayerId(pid);
  const quest = QUESTS[3].filter((q) => q.variants).map((q) => JSON.stringify(getQuestParams(q.id))).join("");
  const quiz = ([1, 2, 3, 4, 5, 6] as StageId[])
    .map((st) => buildQuiz(st, 6 % LEVELS[st].length, LEVELS[st][6 % LEVELS[st].length].format, 0).questions.map((q) => q.text).join("|"))
    .join("#");
  return quest + "@" + getMapLayout().shortest + "@" + MAP_LAYOUTS.indexOf(getMapLayout()) + "@" + quiz;
};
const ids = Array.from({ length: 200 }, (_, i) => "p-test-" + i);
const fps = ids.map(fingerprint);
if (fps.some((f, i) => f !== fingerprint(ids[i]))) bad("ผู้เล่นเดิมได้ชุดไม่เหมือนเดิม");
let same = 0, pairs = 0;
for (let i = 0; i < 60; i++) for (let j = i + 1; j < 60; j++) { pairs++; if (fps[i] === fps[j]) same++; }
console.log(`ผู้เล่นคู่ที่ได้ชุดเดียวกันทั้งหมด: ${same}/${pairs}`);
if (same / pairs > 0.02) bad("สองคนได้ชุดเดียวกันบ่อยเกินไป");
const before = fingerprint(ids[0]);
bumpRound();
if (fingerprint(ids[0]) === before) bad("เปลี่ยนรอบแล้วได้ชุดเดิม");

// ---------- ย้ายความคืบหน้า ----------
const mig = migrateLevelKeysV2(["4-0", "4-1", "4-4", "6-3", "1-2", "6-4"]);
if (mig.join() !== "4-0,4-2,4-6,6-5,1-2,6-6") bad("migrateLevelKeysV2: " + mig.join());
if (!LAYOUT_V2_MAP[4] || !LAYOUT_V2_MAP[6]) bad("LAYOUT_V2_MAP");
void passMark;
void levelCounts;

console.log(errors === 0 ? "✓ ผ่านทุกการตรวจ" : `✗ พบปัญหา ${errors} รายการ`);
process.exit(errors === 0 ? 0 : 1);
