// =========================================================================
// ห้องทดลองความดันในของเหลวและแรงพยุง (ว 2.2): P = ρgh, B = ρ_ของเหลว·g·V_จม, ลอย/จม
// ถังของเหลว + วัตถุ: เลือกวัตถุ ของเหลว ปริมาตร แล้วปล่อยวัตถุ; เลื่อนหัววัดความดันตามความลึก
// =========================================================================
import type { LevelRow } from "@/app/lib/levelStore";
import {
  canCompleteQuest,
  completeQuest,
  getDoneQuestIds,
  getQuestParams,
  LIQUID_KEYS,
  LIQ_RHO,
  MATERIAL_KEYS,
} from "@/app/lib/quests";
import { setupCanvas, drawVectorArrow, fillRoundRect } from "./canvas";

export type MaterialKey = "wood" | "ice" | "plastic" | "alu";
export type LiquidKey = "oil" | "water" | "salt";

/** ความหนาแน่นหน่วย g/cm³ */
export const MATERIALS: Record<MaterialKey, { label: string; rho: number; color: string }> = {
  wood: { label: "ไม้", rho: 0.6, color: "#b45309" },
  ice: { label: "น้ำแข็ง", rho: 0.9, color: "#bae6fd" },
  plastic: { label: "พลาสติกพิเศษ", rho: 1.2, color: "#a78bfa" },
  alu: { label: "อะลูมิเนียม", rho: 2.7, color: "#94a3b8" },
};

export const LIQUIDS: Record<LiquidKey, { label: string; rho: number; color: string }> = {
  oil: { label: "น้ำมัน", rho: 0.8, color: "rgba(250, 204, 21, 0.42)" },
  water: { label: "น้ำ", rho: 1.0, color: "rgba(56, 189, 248, 0.42)" },
  salt: { label: "น้ำเกลือ", rho: 1.2, color: "rgba(20, 184, 166, 0.45)" },
};

export const VOLUMES = [100, 200, 300] as const;
export const MAX_PROBE_CM = 30;

const G = 10;
const TANK_DEPTH = 0.3; // m
const START_Y = -0.1; // ศูนย์กลางวัตถุก่อนปล่อย (เหนือผิวของเหลว)
const DRAG = 5;

const bState = {
  material: "wood" as MaterialKey,
  liquid: "water" as LiquidKey,
  volume: 200 as number,
  probeCm: 0,
  released: false,
  y: START_Y,
  v: 0,
  restTime: 0,
  sinceReset: 0,
  probeTime: 0,
  calcTime: 0, // เวลาที่ค้างหัววัดตรงความลึกของโจทย์คำนวณ
};

function sideLength(): number {
  return Math.cbrt(bState.volume * 1e-6);
}

function submergedFraction(): number {
  const hh = sideLength() / 2;
  return Math.max(0, Math.min(1, (bState.y + hh) / (2 * hh)));
}

function getForces() {
  const vm3 = bState.volume * 1e-6;
  const rhoO = MATERIALS[bState.material].rho * 1000;
  const rhoL = LIQUIDS[bState.liquid].rho * 1000;
  const weight = rhoO * vm3 * G;
  const frac = submergedFraction();
  const buoy = rhoL * G * vm3 * frac;
  return { weight, buoy, frac, rhoO, rhoL, mass: rhoO * vm3 };
}

function probePressure(): number {
  return LIQUIDS[bState.liquid].rho * 1000 * G * (bState.probeCm / 100);
}

function setActive(prefix: string, keys: string[], active: string): void {
  keys.forEach((k) => {
    document.getElementById(prefix + k)?.classList.toggle("active", k === active);
  });
}

/** สถานะการตั้งค่าปัจจุบัน (อ่านอย่างเดียว) ใช้กับโหมดท้าทาย */
export function getBuoyancyInfo(): { material: MaterialKey; liquid: LiquidKey; rhoObj: number; rhoLiq: number; volume: number } {
  return {
    volume: bState.volume,
    material: bState.material,
    liquid: bState.liquid,
    rhoObj: MATERIALS[bState.material].rho,
    rhoLiq: LIQUIDS[bState.liquid].rho,
  };
}

export function setBuoyancyMaterial(key: MaterialKey): void {
  bState.material = key;
  setActive("bu-mat-", Object.keys(MATERIALS), key);
  dropObject(false);
}

export function setBuoyancyLiquid(key: LiquidKey): void {
  bState.liquid = key;
  setActive("bu-liq-", Object.keys(LIQUIDS), key);
  dropObject(false);
}

export function setBuoyancyVolume(v: number): void {
  bState.volume = v;
  setActive("bu-vol-", VOLUMES.map(String), String(v));
  dropObject(false);
}

export function setProbeDepth(cm: number): void {
  bState.probeCm = Math.max(0, Math.min(MAX_PROBE_CM, cm));
  const label = document.getElementById("bu-probe-label");
  if (label) label.textContent = bState.probeCm + " cm";
}

/** ปล่อยวัตถุ (release=true) หรือวางกลับตำแหน่งเริ่มต้น (release=false) */
export function dropObject(release: boolean): void {
  bState.released = release;
  bState.y = START_Y;
  bState.v = 0;
  bState.restTime = 0;
}

/** คืนห้องทดลองเป็นค่าเริ่มต้นทั้งหมด: ไม้ 200 cm³ ในน้ำ หัววัดที่ผิว */
export function resetBuoyancyAll(): void {
  setBuoyancyMaterial("wood");
  setBuoyancyLiquid("water");
  setBuoyancyVolume(200);
  setProbeDepth(0);
  const input = document.getElementById("bu-probe-input") as HTMLInputElement | null;
  if (input) input.value = "0";
  dropObject(false);
  bState.sinceReset = 0;
  bState.probeTime = 0;
  bState.calcTime = 0;
}

/** ตั้งค่าสำหรับด่านย่อยแบบนำทาง: ไม้ในน้ำ 200 cm³ */
export function applyBuoyancyGuidedPreset(): void {
  setBuoyancyMaterial("wood");
  setBuoyancyLiquid("water");
  setBuoyancyVolume(200);
}

export type SnapshotResult =
  | { ok: true; cells: string[]; key: string }
  | { ok: false; message: string };

/** บันทึกผลลงตาราง: ของเหลว, ความลึกของหัววัด, ความดัน */
export function snapshotBuoyancy(rows: LevelRow[], level = 4): SnapshotResult {
  // ด่านย่อย 6 (index 5): ลอยหรือจมตามความหนาแน่น (ในน้ำ)
  if (level === 5) {
    if (bState.liquid !== "water") {
      return { ok: false, message: "เลือกน้ำเป็นของเหลวก่อนบันทึกผล" };
    }
    if (!bState.released || bState.restTime < 1.5) {
      return { ok: false, message: "ปล่อยวัตถุและรอให้นิ่งก่อน (อย่างน้อย 1.5 วินาที)" };
    }
    const f = getForces();
    const atBottom = bState.y + sideLength() / 2 >= TANK_DEPTH - 1e-4;
    const result =
      f.frac < 0.999 ? "ลอย" : atBottom ? "จม" : "ลอยนิ่งกลางน้ำ";
    void rows;
    return {
      ok: true,
      cells: [MATERIALS[bState.material].label, String(MATERIALS[bState.material].rho), result],
      key: bState.material,
    };
  }
  if (bState.probeCm <= 0) {
    return { ok: false, message: "เลื่อนหัววัดลงใต้ผิวของเหลวก่อน (ความลึก > 0)" };
  }
  if (rows.length > 0 && Number(rows[0].cells[1]) !== bState.probeCm) {
    return { ok: false, message: "ใช้ความลึกเท่ากับแถวแรก (" + rows[0].cells[1] + " cm)" };
  }
  return {
    ok: true,
    cells: [LIQUIDS[bState.liquid].label, String(bState.probeCm), String(probePressure())],
    key: bState.liquid,
  };
}

function award(id: string): void {
  if (canCompleteQuest(5, id, getDoneQuestIds())) completeQuest(id);
}

function trackQuests(dt: number): void {
  const { material, liquid, volume, probeCm, released } = bState;
  const f = getForces();
  const rest = released && bState.restTime >= 1.5;
  const atBottom = bState.y + sideLength() / 2 >= TANK_DEPTH - 1e-4;
  const floating = rest && f.frac > 0.001 && f.frac < 0.999;
  const sunk = rest && atBottom && f.frac >= 0.999;
  const suspended = rest && !atBottom && f.frac >= 0.999 && Math.abs(f.rhoO - f.rhoL) < 5;

  // ด่านย่อย 1: นำทาง
  if (probeCm >= 20) {
    bState.probeTime += dt;
    if (bState.probeTime >= 1) award("bu-probe");
  } else {
    bState.probeTime = 0;
  }
  if (probeCm >= 30 && bState.probeTime >= 1.5) award("bu-deep");

  // ด่านย่อย 2: แรงพยุง (จมทั้งก้อน อ่านค่า B)
  const bv = getQuestParams("bu-b-vol");
  if (sunk && liquid === LIQUID_KEYS[bv.l] && volume === bv.v) award("bu-b-vol");
  const bo = getQuestParams("bu-b-oil");
  if (sunk && liquid === "oil" && volume === bo.v) award("bu-b-oil");

  // ด่านย่อย 3: การลอย
  if (floating) award("bu-float");
  const fi = getQuestParams("bu-float-ice");
  if (floating && material === MATERIAL_KEYS[fi.m] && liquid === LIQUID_KEYS[fi.l]) award("bu-float-ice");

  // ด่านย่อย 4: การจม
  if (sunk) award("bu-sink");
  const io = getQuestParams("bu-ice-oil");
  if (sunk && material === MATERIAL_KEYS[io.m] && liquid === LIQUID_KEYS[io.l]) award("bu-ice-oil");

  // ด่านย่อย 7: คำนวณ (ต้องตอบโจทย์ถูกก่อน)
  const p20 = getQuestParams("bu-p20");
  // จับเวลาแยกจาก probeTime (ซึ่งเดินเฉพาะที่ลึก ≥ 20 cm) เพราะโจทย์อาจให้ความลึกตื้นกว่านั้น
  bState.calcTime = liquid === LIQUID_KEYS[p20.l] && probeCm === p20.h ? bState.calcTime + dt : 0;
  if (bState.calcTime >= 1.5) award("bu-p20");
  const b2 = getQuestParams("bu-b2");
  if (sunk && material === "alu" && liquid === LIQUID_KEYS[b2.l] && volume === b2.v) award("bu-b2");

  // ด่านย่อย 8: ปริศนา ภายใน 40 วินาทีหลังกดรีเซ็ต
  if (bState.sinceReset <= 40) {
    if (suspended && material === "plastic" && liquid === "salt") award("bu-neutral");
    if (floating && Math.abs(f.frac - getQuestParams("bu-wood-oil").f / 100) < 0.02) {
      award("bu-wood-oil");
    }
    const b24 = getQuestParams("bu-b24");
    const liqIdx = LIQUID_KEYS.indexOf(liquid as (typeof LIQUID_KEYS)[number]);
    if (sunk && material === "alu" && liqIdx >= 0 &&
        Math.abs(LIQ_RHO[liqIdx] * volume * 0.01 - b24.B) < 1e-6) award("bu-b24");
  }
}

function setHtml(id: string, html: string): void {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

export function stepBuoyancy(dt: number): void {
  bState.sinceReset += dt;

  if (bState.released) {
    const f = getForces();
    const a = (f.weight - f.buoy) / f.mass - DRAG * bState.v;
    bState.v += a * dt;
    bState.y += bState.v * dt;
    const hh = sideLength() / 2;
    if (bState.y + hh >= TANK_DEPTH) {
      bState.y = TANK_DEPTH - hh;
      if (bState.v > 0) bState.v = 0;
    }
    if (Math.abs(bState.v) < 0.01) bState.restTime += dt;
    else bState.restTime = 0;
  }

  trackQuests(dt);

  const f = getForces();
  const atBottom = bState.y + sideLength() / 2 >= TANK_DEPTH - 1e-4;
  let state = "ยังไม่ปล่อยวัตถุ";
  let color = "#cbd5e1";
  if (bState.released) {
    if (bState.restTime < 0.5) {
      state = "วัตถุกำลังเคลื่อนที่...";
      color = "#7dd3fc";
    } else if (f.frac < 0.999 && f.frac > 0.001) {
      state = "🟢 ลอย (จมใต้ผิว " + (f.frac * 100).toFixed(0) + "% ของปริมาตร): B = W";
      color = "#6ee7b7";
    } else if (atBottom) {
      state = "🔴 จมถึงก้นถัง: B < W";
      color = "#fca5a5";
    } else {
      state = "🟣 ลอยนิ่งกลางของเหลว: B = W (ρวัตถุ = ρของเหลว)";
      color = "#d8b4fe";
    }
  }
  setHtml("bu-weight-val", f.weight.toFixed(2) + ' <span class="unit">N</span>');
  setHtml("bu-buoy-val", f.buoy.toFixed(2) + ' <span class="unit">N</span>');
  setHtml("bu-pressure-val", probePressure().toFixed(0) + ' <span class="unit">Pa</span>');
  setHtml("bu-dens-val", f.rhoO.toFixed(0) + " / " + f.rhoL.toFixed(0) + ' <span class="unit">kg/m³</span>');
  const st = document.getElementById("bu-status-text");
  if (st) {
    st.textContent = state;
    st.style.color = color;
  }
  const info = document.getElementById("bu-info-text");
  if (info) {
    info.textContent =
      "W = ρวัตถุ·V·g = " + f.weight.toFixed(2) + " N | B = ρของเหลว·V_จม·g = " +
      f.buoy.toFixed(2) + " N | P(" + bState.probeCm + " cm) = ρ·g·h = " +
      probePressure().toFixed(0) + " Pa";
  }
  const timer = document.getElementById("bu-timer");
  if (timer) timer.textContent = bState.sinceReset.toFixed(1) + " s";
}

export function renderBuoyancyCanvas(): void {
  const setup = setupCanvas(document.getElementById("buoyancyCanvas") as HTMLCanvasElement | null);
  if (!setup) return;
  const { ctx, width, height } = setup;
  ctx.clearRect(0, 0, width, height);

  // พื้นหลังห้องแลปของเหลวไล่เฉด + โต๊ะไม้ด้านล่าง
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, "#e0f2fe");
  bg.addColorStop(0.82, "#f8fafc");
  bg.addColorStop(1, "#e2e8f0");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const tankW = Math.min(260, width * 0.5);
  const tankX = width / 2 - tankW / 2;
  const surfaceY = 95;
  const bottomY = height - 24;
  const scale = (bottomY - surfaceY) / TANK_DEPTH; // px ต่อเมตร

  // พื้นโต๊ะรองถัง
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(0, bottomY, width, height - bottomY);
  ctx.fillStyle = "#94a3b8";
  ctx.fillRect(0, bottomY, width, 3);

  // เงาใต้ถัง
  ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
  ctx.beginPath();
  ctx.ellipse(width / 2, bottomY + 3, tankW * 0.52, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // พื้นกระจกด้านหลังถัง
  ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
  ctx.fillRect(tankX, surfaceY - 40, tankW, bottomY - (surfaceY - 40));

  // ตัววัตถุแบบ 2.5D มีขอบและไฮไลต์
  const side = sideLength() * scale;
  const cx = width / 2;
  const cy = surfaceY + bState.y * scale;
  ctx.save();
  ctx.fillStyle = MATERIALS[bState.material].color;
  fillRoundRect(ctx, cx - side / 2, cy - side / 2, side, side, 6);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  fillRoundRect(ctx, cx - side / 2 + 3, cy - side / 2 + 3, side - 6, Math.max(6, side * 0.25), 3);
  ctx.fill();
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 2;
  fillRoundRect(ctx, cx - side / 2, cy - side / 2, side, side, 6);
  ctx.stroke();
  ctx.restore();

  // ของเหลวพร้อมผิวน้ำคลื่นและฟองอากาศเล็ก ๆ
  ctx.save();
  ctx.fillStyle = LIQUIDS[bState.liquid].color;
  ctx.beginPath();
  ctx.moveTo(tankX, surfaceY);
  for (let x = 0; x <= tankW; x += 20) {
    const wy = surfaceY + Math.sin((x / tankW) * Math.PI * 4) * 2;
    ctx.lineTo(tankX + x, wy);
  }
  ctx.lineTo(tankX + tankW, bottomY);
  ctx.lineTo(tankX, bottomY);
  ctx.closePath();
  ctx.fill();

  // แถบผิวน้ำสะท้อนแสง
  ctx.strokeStyle = "rgba(255, 255, 255, 0.7)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tankX + 2, surfaceY);
  ctx.lineTo(tankX + tankW - 2, surfaceY);
  ctx.stroke();

  // ฟองอากาศตกแต่งเล็กน้อย
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  [0.18, 0.32, 0.78, 0.85].forEach((rx, idx) => {
    ctx.beginPath();
    ctx.arc(tankX + tankW * rx, surfaceY + 28 + idx * 24, 3 + (idx % 2), 0, Math.PI * 2);
    ctx.fill();
  });

  // แสงสะท้อนกระจกด้านหน้าถัง
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(tankX + 8, surfaceY - 34, 10, bottomY - surfaceY + 26);

  // สเกลวัดความลึกข้างถังทุก 10 cm
  ctx.strokeStyle = "rgba(51, 65, 85, 0.45)";
  ctx.lineWidth = 1.2;
  for (let cm = 10; cm < TANK_DEPTH * 100; cm += 10) {
    const ty = surfaceY + (cm / 100) * scale;
    ctx.beginPath();
    ctx.moveTo(tankX, ty);
    ctx.lineTo(tankX + 8, ty);
    ctx.stroke();
  }
  ctx.restore();

  // ขอบถังแก้ว
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(tankX, surfaceY - 40);
  ctx.lineTo(tankX, bottomY);
  ctx.lineTo(tankX + tankW, bottomY);
  ctx.lineTo(tankX + tankW, surfaceY - 40);
  ctx.stroke();

  // หัววัดความดัน
  if (bState.probeCm > 0) {
    const py = surfaceY + (bState.probeCm / 100) * scale;
    ctx.strokeStyle = "#dc2626";
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tankX, py);
    ctx.lineTo(tankX + tankW, py);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(tankX + tankW - 10, py, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const pText = "h = " + bState.probeCm + " cm  P = " + probePressure().toFixed(0) + " Pa";
    ctx.font = 'bold 11.5px "Prompt", sans-serif';
    const tw = ctx.measureText(pText).width;
    const px = Math.min(width - tw - 18, tankX + tankW + 8);
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    fillRoundRect(ctx, px, py - 11, tw + 12, 22, 7);
    ctx.fill();
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = "#dc2626";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(pText, px + 6, py);
    ctx.textBaseline = "alphabetic";
  }

  // ลูกศรแรง (น้ำหนักลง แรงพยุงขึ้น)
  const f = getForces();
  const k = 18; // px ต่อนิวตัน
  drawVectorArrow(ctx, cx - side / 2 - 10, cy, cx - side / 2 - 10, cy + Math.max(16, f.weight * k), "#dc2626", 3, "W", 0);
  if (f.buoy > 0.01) {
    drawVectorArrow(ctx, cx + side / 2 + 10, cy, cx + side / 2 + 10, cy - Math.max(16, f.buoy * k), "#16a34a", 3, "B", 0);
  }

  // ป้ายชื่อของเหลว
  const liqLabel = LIQUIDS[bState.liquid].label + " (ρ = " + LIQUIDS[bState.liquid].rho + " g/cm³)";
  ctx.font = 'bold 11.5px "Prompt", sans-serif';
  const lw = ctx.measureText(liqLabel).width;
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  fillRoundRect(ctx, tankX, surfaceY - 64, lw + 16, 22, 99);
  ctx.fill();
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = "#1e293b";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(liqLabel, tankX + 8, surfaceY - 53);
  ctx.textBaseline = "alphabetic";
}
