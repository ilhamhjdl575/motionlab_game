// =========================================================================
// ห้องทดลองโมเมนต์ของแรง (ว 2.2): M = F × d และสมดุลต่อการหมุนของคาน
// คานมีจุดหมุนตรงกลาง ปรับแรง (N) และระยะจากจุดหมุน (cm) ของทั้งสองฝั่ง
// =========================================================================
import type { LevelRow } from "@/app/lib/levelStore";
import {
  canCompleteQuest,
  completeQuest,
  getDoneQuestIds,
  getQuestParams,
} from "@/app/lib/quests";
import { setupCanvas, fillRoundRect } from "./canvas";

export type Side = "l" | "r";
export const FORCES = [10, 20, 30, 40, 50, 60] as const;
export const MIN_DIST_CM = 10;
export const MAX_DIST_CM = 50;

const DEFAULTS = { fl: 10, dl: 30, fr: 20, dr: 30 };

const mState = {
  ...DEFAULTS,
  angle: 0, // องศา: บวก = ฝั่งซ้ายต่ำลง
  sinceReset: 0,
  tiltTime: 0,
  balanceTime: 0,
  armTime: 0,
  lightTime: 0,
  calcTime: 0,
};

/** โมเมนต์ในหน่วย N·cm (เป็นจำนวนเต็ม เทียบความเท่ากันได้ตรง ๆ) */
function momentL(): number {
  return mState.fl * mState.dl;
}
function momentR(): number {
  return mState.fr * mState.dr;
}

/** สถานะคานปัจจุบัน (อ่านอย่างเดียว) ใช้กับโหมดท้าทาย */
export function getMomentsInfo(): { fl: number; dl: number; fr: number; dr: number; ml: number; mr: number } {
  return { fl: mState.fl, dl: mState.dl, fr: mState.fr, dr: mState.dr, ml: momentL(), mr: momentR() };
}

export function setMomentForce(side: Side, value: number): void {
  if (side === "l") mState.fl = value;
  else mState.fr = value;
  FORCES.forEach((f) => {
    document.getElementById(`mo-f${side}-${f}`)?.classList.toggle("active", f === (side === "l" ? mState.fl : mState.fr));
  });
}

export function setMomentDist(side: Side, cm: number): void {
  const v = Math.max(MIN_DIST_CM, Math.min(MAX_DIST_CM, cm));
  if (side === "l") mState.dl = v;
  else mState.dr = v;
  const label = document.getElementById(`mo-d${side}-label`);
  if (label) label.textContent = (v / 100).toFixed(2) + " m";
}

function syncControls(): void {
  setMomentForce("l", mState.fl);
  setMomentForce("r", mState.fr);
  setMomentDist("l", mState.dl);
  setMomentDist("r", mState.dr);
  (["l", "r"] as Side[]).forEach((s) => {
    const input = document.getElementById(`mo-d${s}-input`) as HTMLInputElement | null;
    if (input) input.value = String(s === "l" ? mState.dl : mState.dr);
  });
}

/** คืนห้องทดลองเป็นค่าเริ่มต้น */
export function resetMomentsAll(): void {
  Object.assign(mState, DEFAULTS);
  mState.angle = 0;
  mState.sinceReset = 0;
  mState.tiltTime = mState.balanceTime = mState.armTime = mState.lightTime = mState.calcTime = 0;
  cwTime = ccwTime = 0;
  syncControls();
}

/** ด่านย่อยแบบนำทาง: ฝั่งขวาถูกล็อกที่ 20 N ห่าง 30 cm */
export function applyMomentsGuidedPreset(): void {
  setMomentForce("r", 20);
  setMomentDist("r", 30);
  const input = document.getElementById("mo-dr-input") as HTMLInputElement | null;
  if (input) input.value = "30";
}

export type SnapshotResult =
  | { ok: true; cells: string[]; key: string }
  | { ok: false; message: string };

/** บันทึกผลลงตาราง (ต้องสมดุลอยู่): F ซ้าย, d ซ้าย, F ขวา, d ขวา */
export function snapshotMoments(rows: LevelRow[]): SnapshotResult {
  void rows;
  if (momentL() !== momentR()) {
    return { ok: false, message: "คานต้องสมดุลก่อนจึงบันทึกผลได้ (โมเมนต์สองฝั่งเท่ากัน)" };
  }
  return {
    ok: true,
    cells: [String(mState.fl), (mState.dl / 100).toFixed(2), String(mState.fr), (mState.dr / 100).toFixed(2)],
    key: mState.fl + "x" + mState.dl,
  };
}

let cwTime = 0;
let ccwTime = 0;

function award(id: string): void {
  if (canCompleteQuest(4, id, getDoneQuestIds())) completeQuest(id);
}

function hold(prev: number, cond: boolean, dt: number): number {
  return cond ? prev + dt : 0;
}

function trackQuests(dt: number): void {
  const { fl, dl, fr, dr } = mState;
  const ml = momentL();
  const mr = momentR();
  const balanced = ml === mr;

  // ด่านย่อย 1: นำทาง
  mState.tiltTime = hold(mState.tiltTime, ml > mr, dt);
  if (mState.tiltTime >= 1) award("mo-tilt");
  mState.balanceTime = hold(mState.balanceTime, balanced, dt);
  if (mState.balanceTime >= 1.5) award("mo-balance");

  // ด่านย่อย 2: ทิศการหมุน (ฝั่งขวาต่ำลง = ตามเข็ม, ฝั่งซ้ายต่ำลง = ทวนเข็ม)
  const cwc = getQuestParams("mo-cw").c;
  cwTime = hold(cwTime, mr > ml && (cwc === 0 ? fr < fl : dr < dl), dt);
  if (cwTime >= 1) award("mo-cw");
  const ccwc = getQuestParams("mo-ccw").c;
  ccwTime = hold(ccwTime, ml > mr && (ccwc === 0 ? fl < fr : dl < dr), dt);
  if (ccwTime >= 1) award("mo-ccw");

  // ด่านย่อย 3: สำรวจอิสระ
  mState.armTime = hold(mState.armTime, fl === fr && dl > dr, dt);
  if (mState.armTime >= 1) award("mo-arm");
  mState.lightTime = hold(mState.lightTime, balanced && fl < fr, dt);
  if (mState.lightTime >= 1) award("mo-light");

  // ด่านย่อย 4: การผ่อนแรงด้วยคาน
  const ll = getQuestParams("mo-lever-light");
  if (mState.balanceTime >= 1 && fr === ll.fr && dr === ll.dr && fl <= ll.max) award("mo-lever-light");
  const ln = getQuestParams("mo-lever-near");
  if (mState.balanceTime >= 1 && dl === ln.dl && fr === ln.fr && dr === ln.dr) award("mo-lever-near");

  // ด่านย่อย 6: คำนวณ (ต้องตอบโจทย์ถูกก่อน) และ ด่านย่อย 7: ปริศนา ใช้การทรงตัวต่อเนื่อง 1.5 วินาที
  const c1 = getQuestParams("mo-calc1");
  const calc1 = balanced && fl === c1.fl && fr === c1.fr && dr === c1.dr;
  const c2 = getQuestParams("mo-calc2");
  const calc2 = balanced && fl === c2.fl && dl === c2.dl && dr === c2.dr;
  if (calc1 && mState.balanceTime >= 1.5) award("mo-calc1");
  if (calc2 && mState.balanceTime >= 1.5) award("mo-calc2");

  if (balanced && mState.balanceTime >= 1 && mState.sinceReset <= 30) {
    if (fl + fr === getQuestParams("mo-p90").S) award("mo-p90");
    const p60 = getQuestParams("mo-p60");
    if (fl + fr === p60.S && dl !== dr && (dl === p60.D || dr === p60.D)) award("mo-p60");
    if (ml === getQuestParams("mo-m15").M) award("mo-m15");
  }
}

function setHtml(id: string, html: string): void {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

export function stepMoments(dt: number): void {
  mState.sinceReset += dt;
  const ml = momentL();
  const mr = momentR();
  const target = Math.max(-14, Math.min(14, (ml - mr) / 60));
  mState.angle += (target - mState.angle) * Math.min(1, dt * 4);

  trackQuests(dt);

  setHtml("mo-ml-val", (ml / 100).toFixed(2) + ' <span class="unit">N·m</span>');
  setHtml("mo-mr-val", (mr / 100).toFixed(2) + ' <span class="unit">N·m</span>');
  setHtml("mo-net-val", (Math.abs(ml - mr) / 100).toFixed(2) + ' <span class="unit">N·m</span>');
  const st = document.getElementById("mo-status-text");
  if (st) {
    if (ml === mr) {
      st.textContent = "⚖️ คานสมดุล: โมเมนต์ซ้าย = โมเมนต์ขวา";
      st.style.color = "#047857";
    } else if (ml > mr) {
      st.textContent = "⬅ ฝั่งซ้ายต่ำลง: โมเมนต์ซ้ายมากกว่า (หมุนทวนเข็ม)";
      st.style.color = "#b91c1c";
    } else {
      st.textContent = "➡ ฝั่งขวาต่ำลง: โมเมนต์ขวามากกว่า (หมุนตามเข็ม)";
      st.style.color = "#1d4ed8";
    }
  }
  const info = document.getElementById("mo-info-text");
  if (info) {
    info.textContent =
      "ซ้าย: " + mState.fl + " × " + (mState.dl / 100).toFixed(2) + " = " + (ml / 100).toFixed(2) +
      " N·m | ขวา: " + mState.fr + " × " + (mState.dr / 100).toFixed(2) + " = " + (mr / 100).toFixed(2) + " N·m";
  }
  const timer = document.getElementById("mo-timer");
  if (timer) timer.textContent = mState.sinceReset.toFixed(1) + " s";
}

export function renderMomentsCanvas(): void {
  const setup = setupCanvas(document.getElementById("momentsCanvas") as HTMLCanvasElement | null);
  if (!setup) return;
  const { ctx, width, height } = setup;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, width, height);

  const px = Math.min(width * 0.42, 330) / (MAX_DIST_CM / 100); // px ต่อเมตร
  const cx = width / 2;
  const pivotY = height * 0.62;
  const rad = (-mState.angle * Math.PI) / 180; // ซ้ายต่ำ = หมุนทวนเข็ม

  // ฐาน/จุดหมุน
  ctx.fillStyle = "#475569";
  ctx.beginPath();
  ctx.moveTo(cx, pivotY);
  ctx.lineTo(cx - 28, height - 14);
  ctx.lineTo(cx + 28, height - 14);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(cx, pivotY);
  ctx.rotate(rad);

  const half = px * (MAX_DIST_CM / 100) + 22;
  ctx.fillStyle = "#a16207";
  fillRoundRect(ctx, -half, -9, half * 2, 12, 4);
  ctx.fill();

  // ขีดบอกระยะทุก 10 cm
  ctx.strokeStyle = "#fef3c7";
  ctx.lineWidth = 1.5;
  ctx.fillStyle = "#713f12";
  ctx.font = '10px "Prompt", sans-serif';
  ctx.textAlign = "center";
  for (let cm = 10; cm <= MAX_DIST_CM; cm += 10) {
    for (const sgn of [-1, 1]) {
      const x = sgn * (cm / 100) * px;
      ctx.beginPath();
      ctx.moveTo(x, -9);
      ctx.lineTo(x, 3);
      ctx.stroke();
      ctx.fillText(String(cm), x, 16);
    }
  }

  const drawWeight = (side: -1 | 1, force: number, distCm: number, color: string) => {
    const x = side * (distCm / 100) * px;
    const size = 20 + force * 0.45;
    ctx.fillStyle = color;
    fillRoundRect(ctx, x - size / 2, -9 - size, size, size, 4);
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.font = 'bold 11px "Prompt", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(force + " N", x, -9 - size / 2);
    ctx.textBaseline = "alphabetic";
  };
  drawWeight(-1, mState.fl, mState.dl, "#dc2626");
  drawWeight(1, mState.fr, mState.dr, "#2563eb");
  ctx.restore();

  ctx.fillStyle = "#dc2626";
  ctx.font = 'bold 12px "Prompt", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("ซ้าย", 14, 22);
  ctx.fillStyle = "#2563eb";
  ctx.textAlign = "right";
  ctx.fillText("ขวา", width - 14, 22);
}
