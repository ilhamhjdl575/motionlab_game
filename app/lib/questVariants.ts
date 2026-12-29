// =========================================================================
// ชุดตัวเลขของภารกิจ: สร้างจากช่วงค่าแล้วคัดเฉพาะชุดที่ "ทำได้จริง" ด้วยตัวเลือกของห้องทดลอง
// ยิ่งมีหลายชุด ผู้เล่นยิ่งได้ตัวเลขซ้ำกันยาก (กันลอกคำตอบ) — ตรวจด้วย scripts/check-variants.ts
// ค่าคงที่ในไฟล์นี้ต้องตรงกับห้องทดลองแต่ละห้อง
// =========================================================================
type P = Record<string, number>;

const range = (from: number, to: number, step: number): number[] =>
  Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
const unique = (xs: number[]) => Array.from(new Set(xs)).sort((a, b) => a - b);
const uniqueBy = (xs: P[]) => Array.from(new Map(xs.map((x) => [JSON.stringify(x), x])).values());

// ---- แรงลัพธ์: ชิปแรง 10/20/50 N, มวล 5/10/20 kg ----
/** จำนวนชิปน้อยที่สุด (รวมสองฝั่ง) ที่ให้ผลต่างแรง = net */
function minChips(net: number): number {
  let sums = [0];
  for (let n = 1; n <= 8; n++) {
    sums = unique(sums.flatMap((s) => [10, 20, 50].flatMap((f) => [s + f, s - f])));
    if (sums.includes(net)) return n;
  }
  return Infinity;
}
const accSets = (maxChips: number) =>
  [5, 10, 20].flatMap((m) =>
    range(20, 150, 10)
      .filter((F) => F / m >= 1 && F / m <= 10 && minChips(F) <= maxChips)
      .map((F) => ({ m, F, a: F / m }))
  );

// ---- แรงเสียดทาน: มวล 5–30 kg, แรง 0–200 N ปรับทีละ 5 ----
const FR_MASS = range(5, 30, 5);
const MUS = [0.1, 0.5, 0.8];
const MUK = [0.05, 0.4, 0.6];
const round2 = (x: number) => Math.round(x * 100) / 100;
const fk = (m: number, s: number) => round2(MUK[s] * m * 10);
const fs = (m: number, s: number) => round2(MUS[s] * m * 10);
const frPairs = (surfaces: number[]) => surfaces.flatMap((s) => FR_MASS.map((m) => ({ m, s })));
const constSets = (surfaces: number[]) =>
  frPairs(surfaces).filter(({ m, s }) => fk(m, s) % 5 === 0 && fk(m, s) >= 5);
const canStart = ({ m, s }: { m: number; s: number }) => Math.floor(fs(m, s) / 5) * 5 + 5 <= 200;

// ---- โมเมนต์: แรง 10–60 N, ระยะ 10–50 cm ปรับทีละ 5 ----
const FORCES = range(10, 60, 10);
const DIST = range(10, 50, 5);
const isForce = (x: number) => FORCES.includes(x);
const isDist = (x: number) => DIST.includes(x);
/** คู่ (แรง, ระยะ) ทั้งสองฝั่งที่สมดุลและแรงรวม = S */
const balancedPairs = (S: number) =>
  FORCES.filter((a) => isForce(S - a)).flatMap((a) =>
    DIST.flatMap((da) => (isDist((a * da) / (S - a)) ? [{ da, db: (a * da) / (S - a) }] : []))
  );

// ---- งาน: แรง 10–100 N, มวล 2/5/10 kg, ระยะ 1/2/4/5 m ----
const WK_MASS = [2, 5, 10];
const WK_DIST = [1, 2, 4, 5];

const liftSets = WK_MASS.flatMap((m) => WK_DIST.map((h) => ({ m, h })));
const liquidVolumes = [0, 1, 2].flatMap((l) => [100, 200, 300].map((v) => ({ l, v })));

export const QUEST_VARIANTS = {
  // ---- หัวข้อ 1 ----
  "nf-balance-big": range(40, 120, 10).map((B) => ({ B })),
  "nf-same-big": range(50, 150, 10).map((T) => ({ T })),
  "nf-sub": range(10, 80, 10).map((D) => ({ D })),
  "nf-acc2": accSets(6).map(({ m, a }) => ({ m, a })),
  "nf-acc15": accSets(6).map(({ m, F }) => ({ m, F })),
  "nf-multi": range(4, 7, 1).map((n) => ({ n })),
  "nf-left-acc2": accSets(3).map(({ m, a }) => ({ m, a })),
  "nf-acc6": accSets(3).map(({ m, a }) => ({ m, a })),
  // ---- หัวข้อ 2 ----
  "map-east30": range(2, 5, 1).map((n) => ({ n })),
  "map-north20": range(2, 4, 1).map((n) => ({ n })),
  "map-m2": range(40, 140, 20).map((D) => ({ D })),
  "map-d60": range(4, 12, 1).flatMap((s) =>
    range(1, 5, 1).filter((d) => s - d >= 2 && (s - d) % 2 === 0).map((d) => ({ s, d }))
  ),
  "map-table-q": [[30, 40], [40, 30], [60, 80], [80, 60], [50, 120], [120, 50], [90, 120], [80, 150]]
    .map(([x, y]) => ({ x, y })),
  "map-v-east": [...range(2, 5, 1).map((n) => ({ dir: 0, n })), ...range(2, 4, 1).map((n) => ({ dir: 1, n }))],
  "map-v-zero": range(40, 120, 20).map((D) => ({ D })),
  "map-far": [2, 4, 6].flatMap((e) => [5, 10, 20].map((v) => ({ e, v }))),
  "map-spd": [{ v1: 5, v2: 20 }, { v1: 10, v2: 20 }, { v1: 5, v2: 10 }],
  "map-loop100": range(60, 140, 20).map((R) => ({ R })),
  // ---- หัวข้อ 3 ----
  "fr-const-wood": constSets([0, 1]),
  "fr-const-sand": constSets([2]),
  "fr-min-sand": frPairs([1, 2]).filter(canStart),
  "fr-min-ice": [...frPairs([0]), { m: 5, s: 1 }, { m: 10, s: 1 }],
  "fr-acc2": frPairs([1, 2]).flatMap(({ m, s }) =>
    [0.5, 1, 1.5, 2, 2.5, 3]
      .filter((a) => {
        const F = round2(m * a + fk(m, s));
        return F % 5 === 0 && F <= 200 && F > fs(m, s);
      })
      .map((a) => ({ m, s, a }))
  ),
  // ---- หัวข้อ 4 ----
  "mo-cw": [{ c: 0 }, { c: 1 }],
  "mo-ccw": [{ c: 0 }, { c: 1 }],
  "mo-lever-light": [30, 40, 50, 60].flatMap((fr) =>
    DIST.flatMap((dr) =>
      [20, 30]
        .filter((max) => max < fr && FORCES.some((fl) => fl <= max && isDist((fr * dr) / fl)))
        .map((max) => ({ fr, dr, max }))
    )
  ),
  "mo-lever-near": DIST.flatMap((dl) =>
    FORCES.flatMap((fr) =>
      DIST.filter((dr) => isForce((fr * dr) / dl) && (fr * dr) / dl > fr).map((dr) => ({ dl, fr, dr }))
    )
  ),
  "mo-calc1": FORCES.flatMap((fr) =>
    DIST.flatMap((dr) =>
      FORCES.filter((fl) => fl !== fr && isDist((fr * dr) / fl)).map((fl) => ({ fr, dr, fl }))
    )
  ),
  "mo-calc2": FORCES.flatMap((fl) =>
    DIST.flatMap((dl) =>
      DIST.filter((dr) => dr !== dl && isForce((fl * dl) / dr)).map((dr) => ({ fl, dl, dr }))
    )
  ),
  "mo-p90": range(50, 110, 10).filter((S) => balancedPairs(S).length > 0).map((S) => ({ S })),
  "mo-p60": range(50, 100, 10).flatMap((S) =>
    unique(balancedPairs(S).filter((x) => x.da !== x.db).flatMap((x) => [x.da, x.db])).map((D) => ({ S, D }))
  ),
  "mo-m15": unique(FORCES.flatMap((F) => DIST.map((d) => F * d)))
    .filter((M) => M >= 600 && FORCES.filter((F) => isDist(M / F)).length >= 2)
    .map((M) => ({ M })),
  // ---- หัวข้อ 5 ----
  "bu-b-vol": liquidVolumes,
  "bu-b-oil": [100, 200, 300].map((v) => ({ v })),
  "bu-float-ice": [{ m: 0, l: 0 }, { m: 0, l: 1 }, { m: 0, l: 2 }, { m: 1, l: 1 }, { m: 1, l: 2 }],
  "bu-ice-oil": [{ m: 1, l: 0 }, { m: 2, l: 0 }, { m: 2, l: 1 }, { m: 3, l: 0 }, { m: 3, l: 1 }, { m: 3, l: 2 }],
  "bu-p20": [0, 1, 2].flatMap((l) => range(5, 30, 1).map((h) => ({ l, h }))),
  "bu-b2": liquidVolumes,
  "bu-wood-oil": [50, 60, 75, 90].map((f) => ({ f })),
  "bu-b24": [0.8, 1, 1.2, 1.6, 2, 2.4, 3, 3.6].map((B) => ({ B })),
  // ---- หัวข้อ 6 ----
  "wk-lift-h": liftSets,
  "wk-wall": range(20, 100, 10).map((F) => ({ F })),
  "wk-c1": range(20, 100, 10).flatMap((F) => WK_DIST.map((s) => ({ F, s }))),
  "wk-c2": liftSets,
  "wk-p1": uniqueBy(
    [40, 60, 90].flatMap((max) =>
      range(10, max, 10)
        .flatMap((F) => WK_DIST.map((s) => F * s))
        .filter((W) => W >= 100)
        .map((W) => ({ W, max }))
    )
  ),
  "wk-p2": range(40, 100, 10).flatMap((F) => [2, 4, 5].map((s) => ({ F, s }))),
  "wk-p3": [40, 50, 80, 100, 200, 250, 400, 500].map((W) => ({ W })),
} satisfies Record<string, P[]>;
