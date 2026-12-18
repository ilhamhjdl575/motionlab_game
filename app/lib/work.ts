// =========================================================================
// ห้องทดลองงาน (ว 2.2 เชื่อมโยง ว 2.3): W = F × s เมื่อแรงอยู่ในแนวการเคลื่อนที่
// ผลักกล่องไปตามพื้น / ยกกล่องขึ้นตรง ๆ / ถือกล่องเดิน (แรงตั้งฉากกับการเคลื่อนที่ → W = 0)
// =========================================================================
import type { LevelRow } from "@/app/lib/levelStore";
import {
  canCompleteQuest,
  completeQuest,
  getDoneQuestIds,
} from "@/app/lib/quests";
import { setupCanvas, fillRoundRect, drawVectorArrow } from "./canvas";

export type WorkMode = "push" | "lift" | "carry";
export const MODES: Record<WorkMode, { label: string; icon: string }> = {
  push: { label: "ผลักไปตามพื้น", icon: "➡" },
  lift: { label: "ยกขึ้นตรง ๆ", icon: "⬆" },
  carry: { label: "ถือแล้วเดิน", icon: "🚶" },
};
export const MASSES = [2, 5, 10] as const;
export const TARGETS = [1, 2, 4, 5] as const;
export const MAX_WORK_FORCE = 100;

const G = 10;
const DEFAULTS = { mode: "push" as WorkMode, force: 20, mass: 5 as number, target: 2 as number };

interface Run {
  mode: WorkMode;
  force: number;
  mass: number;
  s: number;
  work: number;
}

const wState = {
  ...DEFAULTS,
  running: false,
  s: 0,
  finished: false,
  lastRun: null as Run | null,
  sinceReset: 0,
};

function effectiveForce(): number {
  return wState.mode === "lift" ? wState.mass * G : wState.force;
}

function currentWork(): number {
  return wState.mode === "carry" ? 0 : effectiveForce() * wState.s;
}

function clearRun(): void {
  wState.running = false;
  wState.s = 0;
  wState.finished = false;
}

function setActive(prefix: string, keys: string[], active: string): void {
  keys.forEach((k) => document.getElementById(prefix + k)?.classList.toggle("active", k === active));
}

export function setWorkMode(mode: WorkMode): void {
  wState.mode = mode;
  setActive("wk-mode-", Object.keys(MODES), mode);
  clearRun();
}

export function setWorkForce(f: number): void {
  wState.force = Math.max(10, Math.min(MAX_WORK_FORCE, f));
  const label = document.getElementById("wk-force-label");
  if (label) label.textContent = wState.force + " N";
  clearRun();
}

export function setWorkMass(m: number): void {
  wState.mass = m;
  setActive("wk-mass-", MASSES.map(String), String(m));
  clearRun();
}

export function setWorkTarget(t: number): void {
  wState.target = t;
  setActive("wk-target-", TARGETS.map(String), String(t));
  clearRun();
}

export function startWorkRun(): void {
  if (wState.running) return;
  clearRun();
  wState.running = true;
}

/** คืนห้องทดลองเป็นค่าเริ่มต้น */
export function resetWorkAll(): void {
  setWorkMode(DEFAULTS.mode);
  setWorkForce(DEFAULTS.force);
  setWorkMass(DEFAULTS.mass);
  setWorkTarget(DEFAULTS.target);
  const input = document.getElementById("wk-force-input") as HTMLInputElement | null;
  if (input) input.value = String(DEFAULTS.force);
  wState.lastRun = null;
  wState.sinceReset = 0;
}

/** ด่านย่อยแบบนำทาง: ล็อกโหมดผลัก (มวลที่ใช้ตอนยกไม่เกี่ยว) */
export function applyWorkGuidedPreset(): void {
  setWorkMode("push");
  setWorkMass(5);
}

export type SnapshotResult =
  | { ok: true; cells: string[]; key: string }
  | { ok: false; message: string };

/** บันทึกผลลงตาราง (ผลักจนถึงเป้าหมายแล้ว): แรง, ระยะทาง, งาน */
export function snapshotWork(rows: LevelRow[]): SnapshotResult {
  const run = wState.lastRun;
  if (!run || run.mode !== "push" || !wState.finished) {
    return { ok: false, message: "ผลักกล่องจนถึงเป้าหมาย (กดเริ่ม) ก่อน แล้วจึงบันทึกผล" };
  }
  if (rows.length > 0 && Number(rows[0].cells[1]) !== run.s) {
    return { ok: false, message: "ใช้ระยะทางเท่ากับแถวแรก (" + rows[0].cells[1] + " m)" };
  }
  return { ok: true, cells: [String(run.force), String(run.s), String(run.work)], key: String(run.force) };
}

function award(id: string): void {
  if (canCompleteQuest(6, id, getDoneQuestIds())) completeQuest(id);
}

function onFinish(run: Run): void {
  const fast = wState.sinceReset <= 30; // ด่านย่อย 5 จับเวลา

  // ด่านย่อย 1: นำทาง
  if (run.mode === "push") award("wk-run");
  if (run.mode === "push" && run.work >= 100) award("wk-w100");

  // ด่านย่อย 2: สำรวจอิสระ
  if (run.mode === "carry" && run.s >= 2) award("wk-carry");
  if (run.mode === "lift" && run.s >= 1) award("wk-lift");

  // ด่านย่อย 4: คำนวณ (ต้องตอบโจทย์ถูกก่อน)
  if (run.mode === "push" && run.force === 30 && run.s === 4) award("wk-c1");
  if (run.mode === "lift" && run.mass === 5 && run.s === 2) award("wk-c2");

  // ด่านย่อย 5: ปริศนา ภายใน 30 วินาทีหลังกดรีเซ็ต
  if (fast) {
    if (run.mode === "push" && run.force <= 40 && run.work === 200) award("wk-p1");
    if (run.mode === "carry" && run.force === 100 && run.s === 5) award("wk-p2");
    if (run.mode === "lift" && run.mass === 10 && run.work === 200) award("wk-p3");
  }
}

function setHtml(id: string, html: string): void {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

export function stepWork(dt: number): void {
  wState.sinceReset += dt;

  if (wState.running) {
    const speed = wState.mode === "lift" ? 1 : 2;
    wState.s = Math.min(wState.target, wState.s + speed * dt);
    if (wState.s >= wState.target) {
      wState.running = false;
      wState.finished = true;
      const run: Run = {
        mode: wState.mode,
        force: effectiveForce(),
        mass: wState.mass,
        s: wState.s,
        work: currentWork(),
      };
      wState.lastRun = run;
      onFinish(run);
    }
  }

  const f = effectiveForce();
  setHtml("wk-force-val", f + ' <span class="unit">N</span>');
  setHtml("wk-dist-val", wState.s.toFixed(1) + ' <span class="unit">m</span>');
  setHtml("wk-work-val", currentWork().toFixed(0) + ' <span class="unit">J</span>');

  const st = document.getElementById("wk-status-text");
  const info = document.getElementById("wk-info-text");
  if (st) {
    if (wState.mode === "carry") {
      st.textContent = "🚶 แรงยกพุ่งขึ้น แต่กล่องเคลื่อนที่ไปด้านข้าง (ตั้งฉากกัน) → งานเป็น 0";
      st.style.color = "#6d28d9";
    } else if (wState.finished) {
      st.textContent = "✅ ถึงเป้าหมายแล้ว: W = F × s = " + f + " × " + wState.s.toFixed(1) + " = " + currentWork().toFixed(0) + " J";
      st.style.color = "#047857";
    } else if (wState.running) {
      st.textContent = "▶ กำลังเคลื่อนที่... งานเพิ่มตามระยะทาง";
      st.style.color = "#0369a1";
    } else {
      st.textContent = "⏸ ตั้งค่าแล้วกด \"เริ่ม\" เพื่อดูงานที่เกิดขึ้น";
      st.style.color = "#475569";
    }
  }
  if (info) {
    info.textContent =
      wState.mode === "lift"
        ? "ยกกล่อง " + wState.mass + " kg ต้องออกแรง F = mg = " + f + " N ไปตามแนวที่กล่องเคลื่อนที่ (ขึ้น)"
        : wState.mode === "push"
        ? "ผลักด้วยแรง " + f + " N ในแนวเดียวกับการเคลื่อนที่ (ไปข้างหน้า)"
        : "ถือกล่องด้วยแรง " + f + " N ในแนวดิ่ง ขณะเดินในแนวราบ";
  }
  const timer = document.getElementById("wk-timer");
  if (timer) timer.textContent = "⏱ " + wState.sinceReset.toFixed(1) + " s";
}

export function renderWorkCanvas(): void {
  const setup = setupCanvas(document.getElementById("workCanvas") as HTMLCanvasElement | null);
  if (!setup) return;
  const { ctx, width, height } = setup;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(0, 0, width, height);

  const groundY = height - 46;
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(0, groundY, width, height - groundY);
  ctx.fillStyle = "#334155";
  ctx.fillRect(0, groundY - 2, width, 3);

  const size = 34 + (wState.mode === "lift" ? wState.mass : 5) * 1.6;
  const f = effectiveForce();
  const arrow = Math.max(24, Math.min(110, f * 1.1));
  ctx.font = 'bold 12px "Prompt", sans-serif';
  ctx.textAlign = "center";

  const drawBox = (x: number, y: number, label: string) => {
    ctx.fillStyle = "#f59e0b";
    fillRoundRect(ctx, x, y, size, size, 6);
    ctx.fill();
    ctx.strokeStyle = "#b45309";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#451a03";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + size / 2, y + size / 2);
    ctx.textBaseline = "alphabetic";
  };

  if (wState.mode === "lift") {
    const pxPerM = (groundY - 70) / 5;
    const x = width / 2 - size / 2;
    const y = groundY - size - wState.s * pxPerM;
    // เส้นเป้าหมาย
    const ty = groundY - size - wState.target * pxPerM;
    ctx.strokeStyle = "#16a34a";
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(width / 2 - 90, ty);
    ctx.lineTo(width / 2 + 90, ty);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#16a34a";
    ctx.textAlign = "left";
    ctx.fillText("เป้าหมาย " + wState.target + " m", width / 2 + 96, ty + 4);
    ctx.textAlign = "center";
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2, 14);
    ctx.lineTo(width / 2, y);
    ctx.stroke();
    drawBox(x, y, wState.mass + " kg");
    drawVectorArrow(ctx, x + size + 14, y + size / 2, x + size + 14, y + size / 2 - arrow, "#2563eb", 4, "F = " + f + " N", -6);
    if (wState.s > 0.05) {
      drawVectorArrow(ctx, x - 16, groundY - size / 2, x - 16, y + size / 2, "#dc2626", 3, "s = " + wState.s.toFixed(1) + " m", 0);
    }
    return;
  }

  const left = 70;
  const pxPerM = (width - left - 90) / 5;
  const x = left + wState.s * pxPerM;
  const tx = left + wState.target * pxPerM;
  ctx.strokeStyle = "#16a34a";
  ctx.setLineDash([6, 4]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(tx + size, groundY - 90);
  ctx.lineTo(tx + size, groundY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#16a34a";
  ctx.fillText("เป้าหมาย " + wState.target + " m", tx + size, groundY - 96);

  if (wState.mode === "push") {
    drawBox(x, groundY - size, "กล่อง");
    drawVectorArrow(ctx, x - arrow - 6, groundY - size / 2, x - 6, groundY - size / 2, "#2563eb", 4, "F = " + f + " N", -26);
  } else {
    const y = groundY - size - 22;
    drawBox(x, y, "กล่อง");
    drawVectorArrow(ctx, x + size / 2, y, x + size / 2, y - arrow * 0.6, "#2563eb", 4, "F = " + f + " N", -8);
    ctx.font = '22px sans-serif';
    ctx.fillText("🚶", x + size / 2, groundY - 4);
    ctx.font = 'bold 12px "Prompt", sans-serif';
  }
  if (wState.s > 0.05) {
    drawVectorArrow(ctx, left + size / 2, groundY + 24, x + size / 2, groundY + 24, "#dc2626", 3, "s = " + wState.s.toFixed(1) + " m", 12);
  }
}
