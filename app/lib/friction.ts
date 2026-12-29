// =========================================================================
// ห้องทดลองแรงเสียดทาน (ว 2.2): แรงเสียดทานสถิต/จลน์ และปัจจัยที่มีผลต่อแรงต้าน
// กล่องบนพื้น ออกแรงผลักไปทางขวา — เปลี่ยนมวล (แรงกดตั้งฉาก N = mg) และพื้นผิว (μ)
// =========================================================================
import {
  canCompleteQuest,
  completeQuest,
  getDoneQuestIds,
  getQuestParams,
  minStartForce,
  SURFACE_KEYS,
} from "@/app/lib/quests";
import type { LevelRow } from "@/app/lib/levelStore";
import { setupCanvas, drawVectorArrow, drawSkyBackdrop, draw3DCrate } from "./canvas";

export type SurfaceKey = "ice" | "wood" | "sand";

interface Surface {
  label: string;
  mus: number; // สัมประสิทธิ์แรงเสียดทานสถิต
  muk: number; // สัมประสิทธิ์แรงเสียดทานจลน์
  ground: string;
  line: string;
}

export const SURFACES: Record<SurfaceKey, Surface> = {
  ice: { label: "พื้นน้ำแข็ง", mus: 0.1, muk: 0.05, ground: "#bae6fd", line: "#e0f2fe" },
  wood: { label: "พื้นไม้", mus: 0.5, muk: 0.4, ground: "#d6a066", line: "#b4783c" },
  sand: { label: "พื้นกระดาษทราย", mus: 0.8, muk: 0.6, ground: "#a8a29e", line: "#78716c" },
};

const G = 10; // m/s²
const PIXELS_PER_METER = 40;
const MAX_SPEED = 12;
export const MAX_FORCE = 200;

const frState = {
  mass: 10,
  surface: "wood" as SurfaceKey,
  force: 0,
  vel: 0,
  worldX: 0,
  friction: 0,
  acc: 0,
};

let stillTime = 0;
let still30Time = 0;
let lessTime = 0;
let constTime = 0;
let fastSeen = false;
let sinceReset = 0; // วินาทีนับจากกดรีเซ็ต (ใช้กับด่านปริศนาจับเวลา)
let lastStart: { surface: SurfaceKey; mass: number; force: number } | null = null;

export type SnapshotResult =
  | { ok: true; cells: string[]; key: string }
  | { ok: false; message: string };

/** บันทึกผลลงตาราง (ด่านย่อยแบบเก็บข้อมูล): พื้นผิว, มวล, แรงที่ทำให้เริ่มขยับ */
export function snapshotFriction(rows: LevelRow[], level = 4): SnapshotResult {
  if (!lastStart) {
    return { ok: false, message: "ผลักให้กล่องเริ่มขยับก่อน แล้วจึงกดบันทึกผล" };
  }
  // ด่านย่อย 6 (index 5): ปัจจัยมวล — พื้นผิวเดียวกัน เปลี่ยนมวล
  if (level === 5) {
    const label = SURFACES[lastStart.surface].label;
    if (rows.length > 0 && rows[0].cells[1] !== label) {
      lastStart = null;
      return { ok: false, message: "ใช้พื้นผิวเดียวกับแถวแรก (" + rows[0].cells[1] + ") แล้วผลักใหม่" };
    }
    const row = {
      ok: true as const,
      cells: [String(lastStart.mass), label, String(lastStart.force)],
      key: String(lastStart.mass),
    };
    lastStart = null;
    return row;
  }
  if (rows.length > 0 && Number(rows[0].cells[1]) !== lastStart.mass) {
    return { ok: false, message: "ใช้มวลเท่ากับแถวแรก (" + rows[0].cells[1] + " kg)" };
  }
  const row = {
    ok: true as const,
    cells: [SURFACES[lastStart.surface].label, String(lastStart.mass), String(lastStart.force)],
    key: lastStart.surface,
  };
  lastStart = null;
  return row;
}

/** ให้คะแนนภารกิจ โดยนับเฉพาะด่านย่อยปัจจุบันหรือก่อนหน้า (ข้ามด่านย่อยไม่ได้) */
function award(id: string): void {
  if (canCompleteQuest(3, id, getDoneQuestIds())) completeQuest(id);
}

function getNormal(): number {
  return frState.mass * G;
}

/** สถานะการตั้งค่าปัจจุบัน (อ่านอย่างเดียว) ใช้กับโหมดท้าทาย */
export function getFrictionInfo(): { mass: number; surface: SurfaceKey; force: number; maxStatic: number } {
  return {
    mass: frState.mass,
    surface: frState.surface,
    force: frState.force,
    maxStatic: SURFACES[frState.surface].mus * frState.mass * G,
  };
}

export function setFrictionForce(f: number): void {
  frState.force = Math.max(0, Math.min(MAX_FORCE, f));
  const label = document.getElementById("fr-force-label");
  if (label) label.textContent = frState.force + " N";
}

export function setFrictionMass(m: number): void {
  frState.mass = m;
  [5, 10, 15, 20, 25, 30].forEach((x) => {
    document.getElementById("fr-mass-btn-" + x)?.classList.toggle("active", x === m);
  });
}

export function setFrictionSurface(key: SurfaceKey): void {
  frState.surface = key;
  (Object.keys(SURFACES) as SurfaceKey[]).forEach((k) => {
    document.getElementById("fr-surf-" + k)?.classList.toggle("active", k === key);
  });
}

export function resetFriction(): void {
  frState.force = 0;
  frState.vel = 0;
  frState.worldX = 0;
  frState.friction = 0;
  frState.acc = 0;
  stillTime = 0;
  still30Time = 0;
  lessTime = 0;
  constTime = 0;
  fastSeen = false;
  sinceReset = 0;
  lastStart = null;
  const input = document.getElementById("fr-force-input") as HTMLInputElement | null;
  if (input) input.value = "0";
  const label = document.getElementById("fr-force-label");
  if (label) label.textContent = "0 N";
}

/** คืนห้องทดลองเป็นค่าเริ่มต้นทั้งหมด: ไม่ออกแรง, พื้นไม้, มวล 10 kg */
export function resetFrictionAll(): void {
  setFrictionMass(10);
  setFrictionSurface("wood");
  resetFriction();
}

function trackQuests(dt: number, moving: boolean, started: boolean): void {
  const { mass, surface, force, vel, acc } = frState;
  const fsMax = SURFACES[surface].mus * mass * G;

  // ด่านย่อย 1: แรงเสียดทานสถิต (กล่องยังนิ่ง f_s = แรงผลัก)
  if (!moving && force >= 10) {
    stillTime += dt;
    if (stillTime >= 1.5) award("fr-static");
  } else {
    stillTime = 0;
  }
  if (!moving && force >= 30) {
    still30Time += dt;
    if (still30Time >= 1.5) award("fr-static-30");
  } else {
    still30Time = 0;
  }

  // ด่านย่อย 2: แรงเสียดทานสถิตสูงสุด
  if (moving && vel >= 0.5) award("fr-break");
  if (started && force - fsMax <= 5) award("fr-edge");

  // ด่านย่อย 3: แรงเสียดทานจลน์
  if (moving && acc >= 0.5) award("fr-accel");
  if (moving && vel >= 1) fastSeen = true;
  if (!moving && fastSeen) {
    fastSeen = false;
    award("fr-stop");
  }

  // ด่านย่อย 4: เปรียบเทียบสถิตกับจลน์ — เลื่อนต่อได้ด้วยแรงที่ไม่ถึง f_s,max
  if (moving && vel >= 0.3 && force > 0 && force < fsMax) {
    lessTime += dt;
    if (lessTime >= 1.5) award("fr-kin-less");
  } else {
    lessTime = 0;
  }

  // ความเร็วคงที่ 2 วินาที (ΣF = 0 ขณะเลื่อน) — ด่านย่อย 4 (ทั่วไป) และ 7 (คำนวณ)
  if (moving && vel >= 1 && Math.abs(acc) < 0.06) {
    constTime += dt;
    if (constTime >= 2) {
      award("fr-const-any");
      const cw = getQuestParams("fr-const-wood");
      if (mass === cw.m && surface === SURFACE_KEYS[cw.s]) award("fr-const-wood");
      const cs = getQuestParams("fr-const-sand");
      if (mass === cs.m && surface === SURFACE_KEYS[cs.s]) award("fr-const-sand");
    }
  } else {
    constTime = 0;
  }

  // ด่านย่อย 8: ปริศนาจับเวลา (นับจากกดรีเซ็ต)
  if (started && sinceReset <= 25) {
    const ms = getQuestParams("fr-min-sand");
    if (mass === ms.m && surface === SURFACE_KEYS[ms.s] && force === minStartForce(ms.m, ms.s)) {
      award("fr-min-sand");
    }
    const mi = getQuestParams("fr-min-ice");
    if (mass === mi.m && surface === SURFACE_KEYS[mi.s] && force === minStartForce(mi.m, mi.s)) {
      award("fr-min-ice");
    }
  }
  const a2 = getQuestParams("fr-acc2");
  if (moving && vel >= 0.3 && mass === a2.m && surface === SURFACE_KEYS[a2.s] &&
      Math.abs(acc - a2.a) < 0.01 && sinceReset <= 30) {
    award("fr-acc2");
  }
}

export function stepFriction(dt: number): void {
  const s = SURFACES[frState.surface];
  const normal = getNormal();
  const fsMax = s.mus * normal;
  const fk = s.muk * normal;
  const F = frState.force;

  const wasMoving = frState.vel > 0;
  let moving = wasMoving;
  let started = false;

  if (!moving) {
    if (F > fsMax) {
      // ชนะแรงเสียดทานสถิตสูงสุด → เริ่มเคลื่อนที่ ใช้แรงเสียดทานจลน์
      moving = true;
      started = !wasMoving;
      lastStart = { surface: frState.surface, mass: frState.mass, force: F };
      frState.vel = 0.001;
    } else {
      frState.vel = 0;
      frState.friction = F; // แรงเสียดทานสถิตเท่ากับแรงที่ผลัก
      frState.acc = 0;
    }
  }

  if (moving) {
    frState.friction = fk;
    frState.acc = (F - fk) / frState.mass;
    frState.vel += frState.acc * dt;
    if (frState.vel <= 0) {
      frState.vel = 0;
      moving = false;
      frState.acc = 0;
      frState.friction = Math.min(F, fsMax);
    }
    frState.vel = Math.min(MAX_SPEED, frState.vel);
  }

  frState.worldX += frState.vel * dt;
  sinceReset += dt;
  trackQuests(dt, moving, started);
  const timer = document.getElementById("fr-timer");
  if (timer) timer.textContent = sinceReset.toFixed(1) + " s";
  updateFrictionUI(moving, fsMax, fk);
}

function setHtml(id: string, html: string): void {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

function updateFrictionUI(moving: boolean, fsMax: number, fk: number): void {
  const s = SURFACES[frState.surface];
  setHtml("fr-applied-val", frState.force + ' <span class="unit">N</span>');
  setHtml("fr-normal-val", getNormal() + ' <span class="unit">N</span>');
  setHtml("fr-fric-val", frState.friction.toFixed(1) + ' <span class="unit">N</span>');
  setHtml("fr-vel-val", frState.vel.toFixed(1) + ' <span class="unit">m/s</span>');
  setHtml("fr-acc-val", frState.acc.toFixed(2) + ' <span class="unit">m/s²</span>');

  const staticCard = document.getElementById("fr-static-card");
  const staticPill = document.getElementById("fr-static-pill");
  const staticText = document.getElementById("fr-static-text");
  const kineticCard = document.getElementById("fr-kinetic-card");
  const kineticPill = document.getElementById("fr-kinetic-pill");
  const kineticText = document.getElementById("fr-kinetic-text");
  const banner = document.getElementById("fr-status-text");
  const factors = document.getElementById("fr-factor-text");

  if (factors) {
    factors.textContent =
      s.label + ": μs = " + s.mus + ", μk = " + s.muk +
      " | N = mg = " + frState.mass + " × 10 = " + getNormal() + " N" +
      " | f_s,max = " + fsMax.toFixed(1) + " N, f_k = " + fk.toFixed(1) + " N";
  }

  if (!staticCard || !staticPill || !staticText || !kineticCard || !kineticPill || !kineticText || !banner) return;

  if (moving) {
    staticCard.className = "law-card";
    staticPill.textContent = "○ ผ่านจุดเริ่มขยับไปแล้ว";
    staticText.textContent =
      "แรงผลักชนะ f_s,max = " + fsMax.toFixed(1) + " N แล้ว กล่องจึงเริ่มเคลื่อนที่";
    kineticCard.className = "law-card active-green";
    kineticPill.textContent = "● ทำงานอยู่";
    kineticText.textContent =
      "f_k = μk × N = " + s.muk + " × " + getNormal() + " = " + fk.toFixed(1) +
      " N (คงที่ขณะเลื่อน) ΣF = " + frState.force + " − " + fk.toFixed(1) +
      " = " + (frState.force - fk).toFixed(1) + " N";
    banner.style.color = "#6ee7b7";
    banner.textContent =
      frState.force > fk
        ? "🟢 กล่องกำลังเร่ง: แรงผลักมากกว่าแรงเสียดทานจลน์"
        : frState.force === fk
        ? "🟢 กล่องเคลื่อนที่ด้วยความเร็วคงที่: แรงผลัก = แรงเสียดทานจลน์ (ΣF = 0)"
        : "🟠 กล่องกำลังช้าลง: แรงเสียดทานจลน์มากกว่าแรงผลัก";
  } else {
    staticCard.className = frState.force > 0 ? "law-card active-green" : "law-card";
    staticPill.textContent = frState.force > 0 ? "● ทำงานอยู่" : "○ ยังไม่ได้ออกแรง";
    staticText.textContent =
      frState.force > 0
        ? "กล่องยังนิ่ง: f_s = F = " + frState.force + " N (ต้องออกแรงเกิน " +
          fsMax.toFixed(1) + " N กล่องจึงเริ่มขยับ)"
        : "ยังไม่ออกแรง: f_s = 0 N ลองเลื่อนแถบแรงผลักเพิ่มทีละน้อย";
    kineticCard.className = "law-card";
    kineticPill.textContent = "○ รอให้กล่องเคลื่อนที่";
    kineticText.textContent =
      "f_k = μk × N = " + s.muk + " × " + getNormal() + " = " + fk.toFixed(1) +
      " N (เกิดเมื่อกล่องกำลังไถล) และมักน้อยกว่า f_s,max";
    banner.style.color = "#7dd3fc";
    banner.textContent =
      frState.force > 0
        ? "🔵 แรงเสียดทานสถิตต้านไว้: กล่องยังไม่ขยับ (ΣF = 0)"
        : "กล่องหยุดนิ่ง — เลื่อนแถบแรงผลักเพื่อออกแรงดันกล่อง";
  }
}

export function renderFrictionCanvas(): void {
  const setup = setupCanvas(document.getElementById("frictionCanvas") as HTMLCanvasElement | null);
  if (!setup) return;
  const { ctx, width, height } = setup;
  const s = SURFACES[frState.surface];

  ctx.clearRect(0, 0, width, height);
  const groundY = height * 0.7;

  drawSkyBackdrop(ctx, width, height, groundY, {
    skyTop: frState.surface === "ice" ? "#bae6fd" : frState.surface === "sand" ? "#fed7aa" : "#fde68a",
    skyBottom: "#f8fafc",
    hillBack: frState.surface === "ice" ? "rgba(186, 230, 253, 0.7)" : "rgba(253, 186, 116, 0.35)",
    hillFront: frState.surface === "ice" ? "rgba(125, 211, 252, 0.45)" : "rgba(251, 146, 60, 0.25)",
  });

  const gGrad = ctx.createLinearGradient(0, groundY, 0, height);
  gGrad.addColorStop(0, s.ground);
  gGrad.addColorStop(1, frState.surface === "ice" ? "#7dd3fc" : frState.surface === "wood" ? "#b45309" : "#44403c");
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, groundY, width, height - groundY);

  // เส้น/จุดบนพื้นเลื่อนตามการเคลื่อนที่ เพื่อให้เห็นว่ากล่องไถลไป
  const offset = -(frState.worldX * PIXELS_PER_METER) % 60;
  ctx.strokeStyle = s.line;
  ctx.fillStyle = s.line;
  ctx.lineWidth = 2;
  for (let x = offset - 60; x < width + 60; x += 60) {
    if (frState.surface === "wood") {
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x, height);
      ctx.stroke();
      ctx.fillStyle = "rgba(120, 53, 15, 0.35)";
      ctx.beginPath();
      ctx.arc(x + 8, groundY + 12, 2, 0, Math.PI * 2);
      ctx.arc(x + 52, groundY + 12, 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (frState.surface === "sand") {
      ctx.fillStyle = s.line;
      for (let k = 0; k < 7; k++) {
        ctx.fillRect(x + ((k * 23) % 55), groundY + 6 + ((k * 17) % (height - groundY - 12)), 3, 3);
      }
    } else {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, groundY + 14);
      ctx.lineTo(x + 30, groundY + 6);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, groundY - 2, width, 3.5);

  const size = 54 + frState.mass * 1.4;
  const bx = width / 2 - size / 2;
  const by = groundY - size;

  if (frState.vel > 0.25) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(bx - 10 - i * 11, groundY - 5 - i * 3, 5 + i * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  draw3DCrate(ctx, bx, by, size, size, frState.mass + " kg", {
    shadowY: groundY + 1,
  });

  const cx = bx + size / 2;
  const cy = by + size / 2;
  const scale = 0.7;
  if (frState.force > 0) {
    drawVectorArrow(ctx, bx + size, cy, bx + size + Math.max(14, frState.force * scale), cy,
      "#2563eb", 4, "F = " + frState.force + " N", -22);
  }
  if (frState.friction > 0.5) {
    drawVectorArrow(ctx, bx, groundY - 6, bx - Math.max(14, frState.friction * scale), groundY - 6,
      "#dc2626", 4, "f = " + frState.friction.toFixed(0) + " N", 18);
  }
  drawVectorArrow(ctx, cx, by, cx, by - 34, "#16a34a", 3, "N", -2);
  drawVectorArrow(ctx, cx, groundY, cx, groundY + 26, "#475569", 3);
}
