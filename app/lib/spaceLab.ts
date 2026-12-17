// =========================================================================
// ฐานที่ 3: ห้องทดลองอวกาศ (Push & Glide — กฎนิวตันครบทั้ง 3 ข้อ)
// =========================================================================
import { completeQuest } from "@/app/lib/quests";
import {
  setupCanvas,
  fillRoundRect,
  drawVectorArrow,
} from "./canvas";

type SpaceMotionKind = "const" | "accel" | "decel";

interface SpaceDot {
  worldX: number;
  kind: SpaceMotionKind;
}

interface GasParticle {
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  warm: boolean;
}

interface VelSample {
  v: number;
  kind: SpaceMotionKind;
}

const pgState = {
  mass: 1,
  pushForce: 20,
  pushDir: 0,
  vel: 0,
  worldX: 0,
  bgOffset: 0,
  showDots: true,
  showGraph: true,
  motionDots: [] as SpaceDot[],
  dotTimer: 0,
  particles: [] as GasParticle[],
  velHistory: [] as VelSample[],
  graphTimer: 0,
};

const PIXELS_PER_METER = 24;
const DOT_INTERVAL = 0.35;
const MAX_DOTS = 45;
const GRAPH_SAMPLE_INTERVAL = 0.06;
const MAX_GRAPH_POINTS = 150;

export function setSpaceMass(m: number): void {
  pgState.mass = m;
  const massVal = document.getElementById("pg-mass-val");
  if (massVal) massVal.innerHTML = m + ' <span class="unit">kg</span>';
  document
    .querySelectorAll(".mass-btn")
    .forEach((btn) => btn.classList.remove("active"));
  document.getElementById("mass-btn-" + m)?.classList.add("active");
}

export function setSpaceForce(force: number): void {
  pgState.pushForce = force;
  [10, 20, 40].forEach((f) => {
    const btn = document.getElementById("pg-force-" + f);
    if (btn) btn.classList.toggle("active", f === force);
  });
  const hint = document.getElementById("pg-push-hint");
  if (hint) {
    hint.textContent =
      "กดปุ่มค้างไว้เพื่อจุดไอพ่นออกแรง " +
      force +
      " N (ปล่อยมือเมื่อต้องการหยุดออกแรง)";
  }
}

export function toggleSpaceDots(): void {
  pgState.showDots = !pgState.showDots;
  const btn = document.getElementById("pg-dots-btn");
  if (btn) btn.classList.toggle("active", pgState.showDots);
  renderSpaceCanvas();
}

export function toggleSpaceGraph(): void {
  pgState.showGraph = !pgState.showGraph;
  const btn = document.getElementById("pg-graph-btn");
  const wrap = document.getElementById("pg-graph-wrap");
  if (btn) btn.classList.toggle("active", pgState.showGraph);
  if (wrap) wrap.classList.toggle("hidden", !pgState.showGraph);
  if (pgState.showGraph) renderSpaceGraph();
}

export function stopSpacecraft(): void {
  pgState.pushDir = 0;
  pgState.vel = 0;
  pgState.motionDots = [];
  pgState.dotTimer = 0;
  pgState.particles = [];
  pgState.velHistory = [];
  pgState.graphTimer = 0;
}

export function setSpacePushDir(dir: number): void {
  pgState.pushDir = dir;
}

export function releaseSpacePushDir(dir: number): void {
  if (pgState.pushDir === dir) {
    pgState.pushDir = 0;
  }
}

function bindHoldButton(btnId: string, dir: number): () => void {
  const btn = document.getElementById(btnId);
  if (!btn) return () => {};
  const startPush = (e: Event) => {
    e.preventDefault();
    setSpacePushDir(dir);
  };
  const endPush = (e: Event) => {
    e.preventDefault();
    releaseSpacePushDir(dir);
  };

  btn.addEventListener("mousedown", startPush);
  btn.addEventListener("mouseup", endPush);
  btn.addEventListener("mouseleave", endPush);
  btn.addEventListener("touchstart", startPush, { passive: false });
  btn.addEventListener("touchend", endPush, { passive: false });
  btn.addEventListener("touchcancel", endPush, { passive: false });

  return () => {
    btn.removeEventListener("mousedown", startPush);
    btn.removeEventListener("mouseup", endPush);
    btn.removeEventListener("mouseleave", endPush);
    btn.removeEventListener("touchstart", startPush);
    btn.removeEventListener("touchend", endPush);
    btn.removeEventListener("touchcancel", endPush);
  };
}

export function initSpaceLab(): () => void {
  const cleanLeft = bindHoldButton("pg-push-left", -1);
  const cleanRight = bindHoldButton("pg-push-right", 1);
  return () => {
    cleanLeft();
    cleanRight();
  };
}

function getMotionKind(force: number, vel: number): SpaceMotionKind {
  if (force === 0) return "const";
  if (Math.abs(vel) > 0.25 && force * vel < 0) return "decel";
  return "accel";
}

function spawnGasParticles(): void {
  if (pgState.pushDir === 0) return;
  const gasDir = -pgState.pushDir;
  const count =
    pgState.pushForce === 40 ? 6 : pgState.pushForce === 20 ? 4 : 3;
  const speedBase =
    pgState.pushForce === 40 ? 230 : pgState.pushForce === 20 ? 175 : 130;

  for (let i = 0; i < count; i++) {
    pgState.particles.push({
      ox: gasDir * (4 + Math.random() * 6),
      oy: (Math.random() - 0.5) * 14,
      vx: gasDir * (speedBase + Math.random() * 80),
      vy: (Math.random() - 0.5) * 46,
      r: 3 + Math.random() * (pgState.pushForce === 40 ? 4.5 : 3.2),
      life: 0,
      maxLife: 0.34 + Math.random() * 0.24,
      warm: pgState.pushDir === 1,
    });
  }
}

let coastTime = 0;
let boostTimer = 0;
const boostTimes: Record<number, number> = {};

function trackQuests(dt: number): void {
  const speed = Math.abs(pgState.vel);
  if (speed >= 10) completeQuest("sp-speed10");

  // ปิดเครื่อง (ไม่มีแรง) แล้วลอยต่อที่ความเร็ว >= 5 m/s
  if (pgState.pushDir === 0 && speed >= 5) {
    coastTime += dt;
    if (coastTime >= 3) completeQuest("sp-coast");
  } else {
    coastTime = 0;
  }

  // เร่งจากหยุดนิ่งให้ถึง 5 m/s ด้วยมวลต่างกันอย่างน้อย 2 ค่า
  if (pgState.pushDir !== 0 && speed < 5) boostTimer += dt;
  if (speed < 0.05) boostTimer = 0;
  if (speed >= 5 && boostTimer > 0) {
    boostTimes[pgState.mass] = boostTimer;
    boostTimer = 0;
    if (Object.keys(boostTimes).length >= 2) completeQuest("sp-mass");
  }
}

export function stepPushGlide(dt: number): void {
  const force = pgState.pushDir * pgState.pushForce;
  const acc = force / pgState.mass;
  pgState.vel += acc * dt;
  pgState.vel = Math.max(-40, Math.min(40, pgState.vel));

  if (pgState.pushDir === 0 && Math.abs(pgState.vel) < 0.05) {
    pgState.vel = 0;
  }

  trackQuests(dt);

  pgState.worldX += pgState.vel * dt;
  pgState.bgOffset = -pgState.worldX * PIXELS_PER_METER;

  const kind = getMotionKind(force, pgState.vel);

  spawnGasParticles();
  for (let i = pgState.particles.length - 1; i >= 0; i--) {
    const p = pgState.particles[i];
    p.life += dt;
    p.ox += p.vx * dt;
    p.oy += p.vy * dt;
    if (p.life >= p.maxLife) {
      pgState.particles.splice(i, 1);
    }
  }

  if (Math.abs(pgState.vel) > 0.2) {
    pgState.dotTimer += dt;
    if (pgState.dotTimer >= DOT_INTERVAL) {
      pgState.dotTimer -= DOT_INTERVAL;
      pgState.motionDots.push({ worldX: pgState.worldX, kind });
      if (pgState.motionDots.length > MAX_DOTS) {
        pgState.motionDots.shift();
      }
    }
  }

  pgState.graphTimer += dt;
  if (pgState.graphTimer >= GRAPH_SAMPLE_INTERVAL) {
    pgState.graphTimer -= GRAPH_SAMPLE_INTERVAL;
    pgState.velHistory.push({ v: pgState.vel, kind });
    if (pgState.velHistory.length > MAX_GRAPH_POINTS) {
      pgState.velHistory.shift();
    }
  }

  const forceVal = document.getElementById("pg-force-val");
  const accVal = document.getElementById("pg-acc-val");
  const velVal = document.getElementById("pg-vel-val");
  if (forceVal) forceVal.innerHTML = force + ' <span class="unit">N</span>';
  if (accVal) {
    accVal.innerHTML = acc.toFixed(1) + ' <span class="unit">m/s²</span>';
  }
  if (velVal) {
    velVal.innerHTML = pgState.vel.toFixed(1) + ' <span class="unit">m/s</span>';
  }

  const l1Card = document.getElementById("pg-law1-card");
  const l1Pill = document.getElementById("pg-law1-pill");
  const l1Text = document.getElementById("pg-law1-text");

  const l2Card = document.getElementById("pg-law2-card");
  const l2Pill = document.getElementById("pg-law2-pill");
  const l2Text = document.getElementById("pg-law2-text");

  const l3Card = document.getElementById("pg-law3-card");
  const l3Pill = document.getElementById("pg-law3-pill");
  const l3Text = document.getElementById("pg-law3-text");

  const banner = document.getElementById("pg-dynamic-text");

  if (
    !l1Card ||
    !l1Pill ||
    !l1Text ||
    !l2Card ||
    !l2Pill ||
    !l2Text ||
    !l3Card ||
    !l3Pill ||
    !l3Text ||
    !banner
  ) {
    return;
  }

  if (force === 0) {
    l1Card.className = "law-card active-green";
    l1Pill.textContent = "● ทำงานอยู่";
    l1Text.textContent =
      Math.abs(pgState.vel) > 0
        ? "ปล่อยมือแล้ว (F = 0 N): ยานเคลื่อนที่ด้วยความเร็วคงที่ " +
          pgState.vel.toFixed(1) +
          " m/s (สังเกตกราฟ v–t เป็นเส้นตรงแนวนอน)"
        : "ปล่อยมือแล้ว (F = 0 N): ยานหยุดนิ่งอยู่กับที่ (v = 0 m/s) ตามกฎความเฉื่อย";

    l2Card.className = "law-card";
    l2Pill.textContent = "○ รอการกดผลัก";
    l2Text.textContent =
      "a = F / m = 0 / " +
      pgState.mass +
      " = 0.0 m/s² (ไม่มีความเร่งเมื่อหยุดออกแรง)";

    l3Card.className = "law-card";
    l3Pill.textContent = "○ รอจุดไอพ่น";
    l3Text.textContent =
      "ยานพ่นก๊าซไปด้านหนึ่ง (แรงกิริยา " +
      pgState.pushForce +
      " N) ก๊าซจึงดันยานไปทิศตรงข้าม (แรงปฏิกิริยา " +
      pgState.pushForce +
      " N)";

    if (Math.abs(pgState.vel) > 0) {
      banner.style.color = "#6ee7b7";
      banner.textContent =
        "✨ กฎข้อ 1 (F = 0 N): ยานไหลด้วยความเร็วคงที่ " +
        pgState.vel.toFixed(1) +
        " m/s — รอยจุดห่างเท่ากัน & กราฟเป็นเส้นนอน!";
    } else {
      banner.style.color = "#7dd3fc";
      banner.textContent =
        "🛑 วัตถุหยุดนิ่ง (F = 0 N, v = 0 m/s) — กดปุ่มผลักค้างไว้แล้วปล่อยมือเพื่อสังเกตกฎทั้ง 3 ข้อ";
    }
  } else {
    l1Card.className = "law-card";
    l1Pill.textContent = "○ ΣF ≠ 0";

    l2Card.className = "law-card active-orange";
    l2Pill.textContent = "● ทำงานอยู่";
    l2Text.textContent =
      "a = F / m = " +
      Math.abs(force) +
      " / " +
      pgState.mass +
      " = " +
      Math.abs(acc).toFixed(1) +
      " m/s² (มวล " +
      pgState.mass +
      " kg)";

    l3Card.className = "law-card active-sky";
    l3Pill.textContent = "● ทำงานอยู่";
    const gasDirText = pgState.pushDir === 1 ? "ซ้าย" : "ขวา";
    const shipDirText = pgState.pushDir === 1 ? "ขวา" : "ซ้าย";
    l3Text.textContent =
      "ยานพ่นก๊าซไปทาง" +
      gasDirText +
      " " +
      pgState.pushForce +
      " N (กิริยา) = ก๊าซดันยานไปทาง" +
      shipDirText +
      " " +
      pgState.pushForce +
      " N (ปฏิกิริยา)";

    if (kind === "decel") {
      banner.style.color = "#fda4af";
      banner.textContent =
        "🛑 จุดไอพ่นต้านทิศการเคลื่อนที่! แรง " +
        Math.abs(force) +
        " N ทำให้ยานช้าลง (a = " +
        Math.abs(acc).toFixed(1) +
        " m/s²)";
    } else {
      banner.style.color = "#fde047";
      banner.textContent =
        "🚀 กฎข้อ 2 & 3: ยานพ่นก๊าซ " +
        Math.abs(force) +
        " N → ก๊าซดันยานเร่ง " +
        Math.abs(acc).toFixed(1) +
        " m/s²!";
    }
  }
}

export function renderSpaceGraph(): void {
  if (!pgState.showGraph) return;
  const canvas = document.getElementById(
    "spaceGraphCanvas"
  ) as HTMLCanvasElement | null;
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, width: w, height: h } = setup;
  ctx.clearRect(0, 0, w, h);

  const padLeft = 40;
  const padRight = 10;
  const padTop = 8;
  const padBottom = 10;
  const plotW = w - padLeft - padRight;
  const plotH = h - padTop - padBottom;
  const midY = padTop + plotH / 2;

  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padLeft, padTop);
  ctx.lineTo(w - padRight, padTop);
  ctx.moveTo(padLeft, h - padBottom);
  ctx.lineTo(w - padRight, h - padBottom);
  ctx.stroke();

  ctx.save();
  ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.moveTo(padLeft, midY);
  ctx.lineTo(w - padRight, midY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#94a3b8";
  ctx.font = '600 9.5px "Prompt", sans-serif';
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillText("+40", padLeft - 6, padTop + 2);
  ctx.fillText("0", padLeft - 6, midY);
  ctx.fillText("-40", padLeft - 6, h - padBottom - 2);

  const pts = pgState.velHistory;
  if (pts.length < 2) return;

  const toY = (v: number) => midY - (v / 40) * (plotH / 2);
  const stepX = plotW / (MAX_GRAPH_POINTS - 1);
  const startX = padLeft + (MAX_GRAPH_POINTS - pts.length) * stepX;

  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    ctx.strokeStyle =
      p1.kind === "const"
        ? "#34d399"
        : p1.kind === "decel"
          ? "#fb7185"
          : "#fb923c";
    ctx.beginPath();
    ctx.moveTo(startX + (i - 1) * stepX, toY(p0.v));
    ctx.lineTo(startX + i * stepX, toY(p1.v));
    ctx.stroke();
  }

  const last = pts[pts.length - 1];
  const lx = startX + (pts.length - 1) * stepX;
  const ly = toY(last.v);
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(lx, ly, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

export function renderSpaceCanvas(): void {
  const canvas = document.getElementById(
    "spaceCanvas"
  ) as HTMLCanvasElement | null;
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, width: w, height: h } = setup;
  ctx.clearRect(0, 0, w, h);

  const gridSize = 48;
  const offsetX = ((pgState.bgOffset % gridSize) + gridSize) % gridSize;
  ctx.strokeStyle = "rgba(56, 189, 248, 0.14)";
  ctx.lineWidth = 1;
  for (let x = offsetX; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
  for (let i = 0; i < 16; i++) {
    const sx = (((i * 97 + pgState.bgOffset * 0.35) % w) + w) % w;
    const sy = (i * 53) % h;
    ctx.beginPath();
    ctx.arc(sx, sy, (i % 2) + 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const isCompact = w < 480;
  const cx = w / 2;
  const cy = h * 0.54;
  const baseScale =
    pgState.mass === 1 ? 0.85 : pgState.mass === 2 ? 1.05 : 1.28;
  const scale = baseScale * (isCompact ? 0.82 : 1);
  const shipW = 84 * scale;
  const shipH = 52 * scale;

  if (pgState.showDots) {
    ctx.save();
    const legendText = isCompact
      ? "รอยจุดทุก 0.35 วิ: 🟢 คงที่  🟠 เร่ง  🔴 ช้าลง"
      : "รอยจุดทุก 0.35 วิ:  🟢 ห่างเท่ากัน = เร็วคงที่ (กฎข้อ 1)   🟠 ห่างขึ้น = เร่ง   🔴 ถี่ลง = ช้าลง";
    ctx.font =
      (isCompact ? "600 10px" : "600 11px") + ' "Prompt", sans-serif';
    const tw = ctx.measureText(legendText).width;
    ctx.fillStyle = "rgba(15, 23, 42, 0.8)";
    ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 1;
    fillRoundRect(ctx, 10, 10, tw + 16, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(legendText, 18, 21.5);
    ctx.restore();
  }

  if (pgState.showDots && pgState.motionDots.length > 0) {
    const total = pgState.motionDots.length;
    pgState.motionDots.forEach((dot, idx) => {
      const screenX = cx + (dot.worldX - pgState.worldX) * PIXELS_PER_METER;
      if (screenX < -10 || screenX > w + 10) return;
      const alpha = 0.3 + 0.7 * ((idx + 1) / total);
      const color =
        dot.kind === "const"
          ? "rgba(52, 211, 153, " + alpha + ")"
          : dot.kind === "decel"
            ? "rgba(251, 113, 133, " + alpha + ")"
            : "rgba(251, 146, 60, " + alpha + ")";
      ctx.beginPath();
      ctx.arc(screenX, cy, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, " + alpha * 0.75 + ")";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });
  }

  pgState.particles.forEach((p) => {
    const ratio = 1 - p.life / p.maxLife;
    const nozzleX = p.warm ? cx - shipW / 2 : cx + shipW / 2;
    const px = nozzleX + p.ox;
    const py = cy + p.oy;
    ctx.save();
    ctx.globalAlpha = Math.max(0, ratio);
    ctx.fillStyle = p.warm
      ? ratio > 0.55
        ? "#fde047"
        : "#f97316"
      : ratio > 0.55
        ? "#bae6fd"
        : "#3b82f6";
    ctx.beginPath();
    ctx.arc(px, py, p.r * (0.55 + 0.6 * ratio), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  const thrustArrowLen =
    Math.min(125, w * 0.28) *
    (pgState.pushForce === 40 ? 1.15 : pgState.pushForce === 10 ? 0.8 : 1);
  const fVal = pgState.pushForce;
  const actionLabel = isCompact
    ? "กิริยา: ดันก๊าซ " + fVal + " N"
    : "แรงกิริยา: ยานดันก๊าซ " + fVal + " N";
  const reactionLabel = isCompact
    ? "ปฏิกิริยา: ดันยาน " + fVal + " N"
    : "แรงปฏิกิริยา: ก๊าซดันยาน " + fVal + " N";

  if (pgState.pushDir === 1) {
    drawVectorArrow(
      ctx,
      cx - shipW / 2 - 8,
      cy - 30,
      cx - shipW / 2 - thrustArrowLen,
      cy - 30,
      "#f43f5e",
      4,
      actionLabel,
      -14
    );
    drawVectorArrow(
      ctx,
      cx,
      cy - shipH / 2 - 28,
      cx + thrustArrowLen,
      cy - shipH / 2 - 28,
      "#fb923c",
      5,
      reactionLabel,
      -14
    );
  } else if (pgState.pushDir === -1) {
    drawVectorArrow(
      ctx,
      cx + shipW / 2 + 8,
      cy - 30,
      cx + shipW / 2 + thrustArrowLen,
      cy - 30,
      "#f43f5e",
      4,
      actionLabel,
      -14
    );
    drawVectorArrow(
      ctx,
      cx,
      cy - shipH / 2 - 28,
      cx - thrustArrowLen,
      cy - shipH / 2 - 28,
      "#60a5fa",
      5,
      reactionLabel,
      -14
    );
  }

  ctx.save();
  ctx.fillStyle = "#475569";
  ctx.fillRect(cx - shipW / 2 - 6, cy - 9, 7, 18);
  ctx.fillRect(cx + shipW / 2 - 1, cy - 9, 7, 18);

  ctx.fillStyle = "#e2e8f0";
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 3;
  fillRoundRect(ctx, cx - shipW / 2, cy - shipH / 2, shipW, shipH, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0284c7";
  fillRoundRect(
    ctx,
    cx - shipW * 0.25,
    cy - shipH * 0.28,
    shipW * 0.5,
    shipH * 0.35,
    8
  );
  ctx.fill();

  ctx.fillStyle = "#1e293b";
  ctx.font =
    (isCompact ? "bold 11.5px" : "bold 13px") + ' "Prompt", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(pgState.mass + " kg", cx, cy + shipH * 0.26);
  ctx.restore();

  if (Math.abs(pgState.vel) > 0.1) {
    const vDir = pgState.vel > 0 ? 1 : -1;
    const maxVelArrow = Math.min(160, w * 0.4);
    const vLen = Math.min(maxVelArrow, Math.abs(pgState.vel) * 3.2 + 22);
    drawVectorArrow(
      ctx,
      cx,
      cy + shipH / 2 + 22,
      cx + vDir * vLen,
      cy + shipH / 2 + 22,
      "#38bdf8",
      4,
      "ความเร็ว v = " + Math.abs(pgState.vel).toFixed(1) + " m/s",
      18
    );
  }

  renderSpaceGraph();
}
