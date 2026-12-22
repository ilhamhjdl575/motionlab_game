// =========================================================================
// ฐานที่ 2: แผนที่นักสำรวจ (Distance vs Displacement — สเกลาร์ vs เวกเตอร์)
// =========================================================================
import type { LevelRow } from "@/app/lib/levelStore";
import {
  QUESTS,
  canCompleteQuest,
  completeQuest,
  firstQuestOfLevel,
  firstUnfinishedInLevel,
  getActiveLevel,
  getDoneQuestIds,
  getQuestParams,
} from "@/app/lib/quests";
import { getMapLayout, MAP_COLS, MAP_ROWS } from "@/app/lib/mapLayouts";
import { getVariantKey } from "@/app/lib/variant";
import {
  setupCanvas,
  fillRoundRect,
  drawVectorArrow,
} from "./canvas";

import type { GridPoint } from "@/app/lib/mapLayouts";

interface StepAnim {
  from: GridPoint;
  to: GridPoint;
  progress: number;
}

interface MoveDelta {
  dx: number;
  dy: number;
}

const mapState = {
  cols: MAP_COLS,
  rows: MAP_ROWS,
  start: { x: 1, y: 4 } as GridPoint,
  goal: { x: 6, y: 1 } as GridPoint,
  obstacles: [] as (GridPoint & { icon: string })[],
  path: [{ x: 1, y: 4 }] as GridPoint[],
  mission: 1,
  elapsedTime: 0,
  isTimerRunning: false,
  missionPassed: false,
  walkSpeed: 10,
  showTriangle: true,
  anim: null as StepAnim | null,
  moveQueue: [] as MoveDelta[],
  facingRight: true,
};

function isObstacle(x: number, y: number): boolean {
  return mapState.obstacles.some((o) => o.x === x && o.y === y);
}

function getPlannedEndPos(): GridPoint {
  let pt: GridPoint = mapState.anim
    ? { x: mapState.anim.to.x, y: mapState.anim.to.y }
    : { ...mapState.path[mapState.path.length - 1] };
  for (const q of mapState.moveQueue) {
    pt = { x: pt.x + q.dx, y: pt.y + q.dy };
  }
  return pt;
}

function getVisualState() {
  const last = mapState.path[mapState.path.length - 1];
  if (mapState.anim) {
    const p = mapState.anim.progress;
    return {
      x: mapState.anim.from.x + (mapState.anim.to.x - mapState.anim.from.x) * p,
      y: mapState.anim.from.y + (mapState.anim.to.y - mapState.anim.from.y) * p,
      distance: (mapState.path.length - 1 + p) * 10,
      isMoving: true,
      bob: Math.abs(Math.sin(p * Math.PI * 2)) * 4,
    };
  }
  return {
    x: last.x,
    y: last.y,
    distance: (mapState.path.length - 1) * 10,
    isMoving: false,
    bob: 0,
  };
}

function startStepAnim(dx: number, dy: number): boolean {
  const curr = mapState.path[mapState.path.length - 1];
  const nx = curr.x + dx;
  const ny = curr.y + dy;
  if (nx < 0 || nx >= mapState.cols || ny < 0 || ny >= mapState.rows) {
    return false;
  }
  if (isObstacle(nx, ny)) return false;

  if (dx > 0) mapState.facingRight = true;
  else if (dx < 0) mapState.facingRight = false;

  mapState.anim = {
    from: { x: curr.x, y: curr.y },
    to: { x: nx, y: ny },
    progress: 0,
  };
  return true;
}

/** สถานะการเดินปัจจุบัน (อ่านอย่างเดียว) ใช้กับด่านบอส ระยะ/การกระจัดเป็นเมตร (ช่องละ 10 m) */
export function getMapInfo(): {
  atGoal: boolean;
  distance: number;
  displacement: number;
  goalDisplacement: number;
  speed: number;
} {
  const last = mapState.path[mapState.path.length - 1];
  const idle = !mapState.anim && mapState.moveQueue.length === 0;
  const s = mapState.path[0];
  return {
    atGoal: idle && last.x === mapState.goal.x && last.y === mapState.goal.y,
    distance: (mapState.path.length - 1) * 10,
    displacement: Math.hypot(last.x - s.x, last.y - s.y) * 10,
    goalDisplacement: Math.hypot(mapState.goal.x - mapState.start.x, mapState.goal.y - mapState.start.y) * 10,
    speed: mapState.walkSpeed,
  };
}

export function setExplorerSpeed(speed: number): void {
  mapState.walkSpeed = speed;
  [5, 10, 20].forEach((s) => {
    const btn = document.getElementById("map-spd-" + s);
    if (btn) btn.classList.toggle("active", s === speed);
  });
}

export function toggleMapTriangle(): void {
  mapState.showTriangle = !mapState.showTriangle;
  const btn = document.getElementById("map-tri-btn");
  if (btn) btn.classList.toggle("active", mapState.showTriangle);
  renderMapCanvas();
}

export function moveExplorer(dx: number, dy: number): void {
  const end = getPlannedEndPos();
  const nx = end.x + dx;
  const ny = end.y + dy;

  if (nx < 0 || nx >= mapState.cols || ny < 0 || ny >= mapState.rows) return;
  if (isObstacle(nx, ny)) return;

  if (!mapState.isTimerRunning && !mapState.missionPassed) {
    mapState.isTimerRunning = true;
  }

  if (!mapState.anim) {
    startStepAnim(dx, dy);
  } else if (mapState.moveQueue.length < 6) {
    mapState.moveQueue.push({ dx, dy });
  }

  updateMapUI();
  renderMapCanvas();
}

export function undoExplorerStep(): void {
  mapState.moveQueue = [];
  mapState.missionPassed = false;
  if (mapState.anim) {
    mapState.anim = null;
  } else if (mapState.path.length > 1) {
    mapState.path.pop();
  }
  updateMapUI();
  renderMapCanvas();
}

/** ใช้แผนที่ของผู้เล่นปัจจุบัน (สุ่มจาก 4 แบบตาม seed) */
let layoutKey = "";

function applyLayout(): void {
  layoutKey = getVariantKey();
  const l = getMapLayout();
  mapState.start = { ...l.start };
  mapState.goal = { ...l.goal };
  mapState.obstacles = l.obstacles.map((o) => ({ ...o }));
}

export function resetExplorer(): void {
  applyLayout();
  lastGoalPathLen = -1;
  mapState.path = [{ x: mapState.start.x, y: mapState.start.y }];
  mapState.elapsedTime = 0;
  mapState.isTimerRunning = false;
  mapState.missionPassed = false;
  mapState.anim = null;
  mapState.moveQueue = [];
  mapState.facingRight = true;
  updateMapUI();
  renderMapCanvas();
}

export const MISSION_CHANGED_EVENT = "motionlab:map-mission-changed";

export function getMission(): number {
  return mapState.mission;
}

export function subscribeMission(cb: () => void): () => void {
  window.addEventListener(MISSION_CHANGED_EVENT, cb);
  return () => window.removeEventListener(MISSION_CHANGED_EVENT, cb);
}

function setMission(mission: number): void {
  if (mission === mapState.mission) return;
  mapState.mission = mission;
  speedsAtGoal.clear();
  resetExplorer();
  window.dispatchEvent(new CustomEvent(MISSION_CHANGED_EVENT));
}

/** ภารกิจปัจจุบัน = ข้อแรกที่ยังไม่เสร็จในด่านย่อยที่กำลังเล่น (ถ้าครบแล้วกลับไปข้อแรกของด่านย่อย) */
function syncMissionWithProgress(): void {
  const lv = getActiveLevel();
  // index < 0 = เล่นอิสระ/ด่านบอส (ไม่ผูกกับภารกิจของด่านย่อย)
  if (!lv || lv.stage !== 2 || lv.index < 0) return;
  const next =
    firstUnfinishedInLevel(2, lv.index, getDoneQuestIds()) ??
    firstQuestOfLevel(2, lv.index);
  setMission(next);
}

/** คืนห้องทดลองเป็นค่าเริ่มต้นทั้งหมด: กลับจุดเริ่มต้น, ความเร็วเดินปกติ */
export function resetMapAll(): void {
  setExplorerSpeed(10);
  speedsAtGoal.clear();
  resetExplorer();
}

/** เรียกจากหน้าห้องทดลองเมื่อเข้าด่านย่อยใหม่ */
export function syncMapMission(): void {
  syncMissionWithProgress();
}

export function stepExplorerMap(dt: number): void {
  let needsRender = false;

  // ผู้เล่น/รอบเปลี่ยนหลังเปิดหน้า (เช่นเพิ่งรู้ playerId) → ใช้แผนที่ของผู้เล่นนั้นและเริ่มใหม่
  const key = getVariantKey();
  if (key && key !== layoutKey) {
    resetExplorer();
    syncMissionWithProgress();
  }

  if (mapState.isTimerRunning) {
    mapState.elapsedTime += dt;
  }

  if (mapState.anim) {
    needsRender = true;
    const cellsPerSec = mapState.walkSpeed / 10;
    mapState.anim.progress += dt * cellsPerSec;

    if (mapState.anim.progress >= 1) {
      mapState.path.push({ x: mapState.anim.to.x, y: mapState.anim.to.y });
      mapState.anim = null;

      checkMissionStatus();
      if (!mapState.missionPassed && mapState.moveQueue.length > 0) {
        const next = mapState.moveQueue.shift();
        if (next) startStepAnim(next.dx, next.dy);
      } else if (mapState.missionPassed) {
        mapState.moveQueue = [];
      }
    }
  }

  if (mapState.isTimerRunning || needsRender) {
    updateMapUI();
  }
  if (needsRender) {
    renderMapCanvas();
  }
}

export type SnapshotResult =
  | { ok: true; cells: string[]; key: string }
  | { ok: false; message: string };

/** บันทึกผลลงตาราง (ด่านย่อยแบบเก็บข้อมูล): Δx, Δy, การกระจัด, ระยะทาง ณ จุดที่หยุดอยู่ */
export function snapshotMap(rows: LevelRow[]): SnapshotResult {
  void rows;
  if (mapState.anim || mapState.moveQueue.length > 0) {
    return { ok: false, message: "รอให้ตัวละครเดินหยุดก่อนจึงบันทึกผลได้" };
  }
  const curr = mapState.path[mapState.path.length - 1];
  const dx = (curr.x - mapState.start.x) * 10;
  const dy = -(curr.y - mapState.start.y) * 10; // ทิศเหนือเป็นบวก
  const disp = Math.hypot(dx, dy);
  if (disp === 0) {
    return { ok: false, message: "เดินออกจากจุดเริ่มต้นไปยังจุดอื่นก่อนจึงบันทึกผลได้" };
  }
  return {
    ok: true,
    cells: [String(dx), String(dy), disp.toFixed(1), String((mapState.path.length - 1) * 10)],
    key: dx + "," + dy,
  };
}

const speedsAtGoal = new Set<number>();
let lastGoalPathLen = -1;

function checkMissionStatus(): void {
  const curr = mapState.path[mapState.path.length - 1];
  const distance = (mapState.path.length - 1) * 10;
  const dx = (curr.x - mapState.start.x) * 10;
  const dy = (curr.y - mapState.start.y) * 10;
  const dispMag = Math.hypot(dx, dy);

  const atGoal = curr.x === mapState.goal.x && curr.y === mapState.goal.y;
  const questId = QUESTS[2][mapState.mission - 1]?.id;
  // บันทึกความเร็วเดินครั้งเดียวต่อการเดินไปถึงโรงเรียนหนึ่งรอบ (ไม่ใช่ตอนยืนอยู่เฉย ๆ)
  if (atGoal && lastGoalPathLen !== mapState.path.length) {
    lastGoalPathLen = mapState.path.length;
    speedsAtGoal.add(mapState.walkSpeed);
  }

  let passed = false;
  switch (questId) {
    case "map-m1":
      passed = atGoal;
      break;
    case "map-line":
      passed = distance === 40 && dispMag === 40;
      break;
    case "map-m2":
      passed = distance >= getQuestParams("map-m2").D && dispMag === 0;
      break;
    case "map-east30":
      passed = dx === getQuestParams("map-east30").n * 10 && dy === 0;
      break;
    case "map-north20":
      passed = dx === 0 && dy === -getQuestParams("map-north20").n * 10;
      break;
    case "map-fast":
      passed = atGoal && mapState.walkSpeed >= 20;
      break;
    case "map-slow":
      passed = atGoal && mapState.walkSpeed <= 5;
      break;
    case "map-v-east": {
      const p = getQuestParams("map-v-east");
      passed = p.dir === 0 ? dx === p.n * 10 && dy === 0 : dx === 0 && dy === -p.n * 10;
      break;
    }
    case "map-v-zero":
      passed = distance >= getQuestParams("map-v-zero").D && dispMag === 0;
      break;
    case "map-d60": {
      const p = getQuestParams("map-d60");
      passed = distance === p.s * 10 && dispMag === p.d * 10;
      break;
    }
    case "map-far": {
      const p = getQuestParams("map-far");
      passed = atGoal && distance === p.short + p.e * 10 && mapState.walkSpeed === p.v;
      break;
    }
    case "map-spd": {
      const p = getQuestParams("map-spd");
      passed = atGoal && speedsAtGoal.has(p.v1) && speedsAtGoal.has(p.v2);
      break;
    }
    case "map-loop100": {
      const R = getQuestParams("map-loop100").R;
      passed = distance >= R && distance <= R + 20 && dispMag === 0;
      break;
    }
    case "map-short":
      passed = atGoal && distance === getMapLayout().shortest;
      break;
  }

  // ภารกิจที่ยังติด gate (ยังไม่ตอบโจทย์คำนวณ) ยังไม่นับว่าสำเร็จ
  if (passed && questId && !canCompleteQuest(2, questId, getDoneQuestIds())) {
    passed = false;
  }

  mapState.missionPassed = passed;
  if (passed) {
    if (questId && canCompleteQuest(2, questId, getDoneQuestIds())) {
      completeQuest(questId);
    }
    // ไม่ขึ้นภารกิจถัดไปเอง: LabPlayer รีเซ็ตแล้วเรียก syncMapMission() เมื่อผู้เล่นกด "ถัดไป" หรือครบเวลาดูผลลัพธ์
    mapState.isTimerRunning = false;
  }
}

export function updateMapUI(): void {
  const vis = getVisualState();
  const distance = vis.distance;
  const t = mapState.elapsedTime;

  const dx = (vis.x - mapState.start.x) * 10;
  const dy = (vis.y - mapState.start.y) * 10;
  const dispMag = Math.hypot(dx, dy);

  let dirText = "อยู่ที่จุดเริ่มต้น";
  if (dispMag > 0.2) {
    let deg = Math.round(Math.atan2(-dy, dx) * (180 / Math.PI));
    if (deg < 0) deg += 360;
    if (Math.abs(dy) < 0.2 && dx > 0) dirText = "ทิศตะวันออก (0°)";
    else if (Math.abs(dy) < 0.2 && dx < 0) dirText = "ทิศตะวันตก (180°)";
    else if (Math.abs(dx) < 0.2 && dy < 0) dirText = "ทิศเหนือ (90°)";
    else if (Math.abs(dx) < 0.2 && dy > 0) dirText = "ทิศใต้ (270°)";
    else if (dx > 0 && dy < 0) dirText = "ตะวันออกเฉียงเหนือ (" + deg + "°)";
    else if (dx < 0 && dy < 0) dirText = "ตะวันตกเฉียงเหนือ (" + deg + "°)";
    else if (dx < 0 && dy > 0) dirText = "ตะวันตกเฉียงใต้ (" + deg + "°)";
    else dirText = "ตะวันออกเฉียงใต้ (" + deg + "°)";
  }

  const avgSpeed = t > 0.05 ? distance / t : 0;
  const avgVel = t > 0.05 ? dispMag / t : 0;

  const distText = vis.isMoving
    ? distance.toFixed(1)
    : Math.round(distance).toString();

  const setHtml = (id: string, html: string) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = html;
  };
  const setText = (id: string, text: string) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };

  setHtml(
    "map-dist-val",
    distText + ' <span style="font-size: 0.85rem; font-weight: 500;">m</span>'
  );
  setHtml(
    "map-disp-val",
    dispMag.toFixed(1) +
      ' <span style="font-size: 0.85rem; font-weight: 500;">m</span>'
  );
  setText("map-disp-dir", "ทิศ: " + dirText);
  setHtml(
    "map-time-val",
    t.toFixed(1) +
      ' <span style="font-size: 0.85rem; font-weight: 500; color: #64748b;">s</span>'
  );
  setHtml(
    "map-speed-val",
    avgSpeed.toFixed(2) +
      ' <span style="font-size: 0.75rem; font-weight: 500; color: #64748b;">m/s</span>'
  );
  setHtml(
    "map-vel-val",
    avgVel.toFixed(2) +
      ' <span style="font-size: 0.75rem; font-weight: 500; color: #64748b;">m/s</span>'
  );

  const curr = mapState.path[mapState.path.length - 1];
  setText("map-curr-coord", "(" + curr.x + ", " + curr.y + ")");
  setText("map-home-coord", "(" + mapState.start.x + ", " + mapState.start.y + ")");
  setText("map-school-coord", "(" + mapState.goal.x + ", " + mapState.goal.y + ")");

  setText(
    "map-speed-formula",
    "v = s / t = " + distText + " / " + t.toFixed(1)
  );
  setHtml(
    "map-vel-formula",
    '<span class="vec">v</span> = <span class="vec">s</span> / t = ' +
      dispMag.toFixed(1) +
      " / " +
      t.toFixed(1)
  );

  if (!mapState.anim) {
    checkMissionStatus();
  }

  const badge = document.getElementById("map-mission-badge");
  if (badge) {
    if (mapState.missionPassed) {
      badge.style.background = "var(--green-light)";
      badge.style.color = "var(--text-emerald)";
      badge.style.border = "1px solid var(--green-primary)";
      badge.textContent = "ภารกิจสำเร็จ! ยอดเยี่ยมมาก";
    } else {
      badge.style.background = "var(--bg-main)";
      badge.style.color = "var(--text-secondary)";
      badge.style.border = "none";
      badge.textContent = "กำลังปฏิบัติภารกิจ...";
    }
  }
}

function drawMiniPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  color: string,
  bgColor?: string
): void {
  ctx.save();
  ctx.font = 'bold 10.5px "Prompt", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tw = ctx.measureText(text).width;
  const padX = 5;
  const boxH = 17;
  const halfW = tw / 2 + padX;
  const canvasW = ctx.canvas.clientWidth || 640;
  const cx = Math.max(halfW + 4, Math.min(canvasW - halfW - 4, x));

  ctx.fillStyle = bgColor || "rgba(255, 255, 255, 0.92)";
  fillRoundRect(ctx, cx - halfW, y - boxH / 2, halfW * 2, boxH, 5);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.fillText(text, cx, y + 0.5);
  ctx.restore();
}

export function renderMapCanvas(): void {
  const canvas = document.getElementById(
    "mapCanvas"
  ) as HTMLCanvasElement | null;
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, width: w, height: h } = setup;
  ctx.clearRect(0, 0, w, h);

  const cellW = w / mapState.cols;
  const cellH = h / mapState.rows;
  const centerOf = (pt: GridPoint) => ({
    px: (pt.x + 0.5) * cellW,
    py: (pt.y + 0.5) * cellH,
  });

  // พื้นตารางสนามหญ้าแบบสลับเฉด (Checkerboard) มีมิติ
  for (let r = 0; r < mapState.rows; r++) {
    for (let c = 0; c < mapState.cols; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#ecfdf5" : "#d1fae5";
      ctx.fillRect(c * cellW, r * cellH, cellW, cellH);
    }
  }

  ctx.strokeStyle = "rgba(16, 185, 129, 0.25)";
  ctx.lineWidth = 1;
  for (let c = 0; c <= mapState.cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cellW, 0);
    ctx.lineTo(c * cellW, h);
    ctx.stroke();
  }
  for (let r = 0; r <= mapState.rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * cellH);
    ctx.lineTo(w, r * cellH);
    ctx.stroke();
  }

  // ช่องที่เดินต่อได้ (เรืองแสงขอบมน)
  const planned = getPlannedEndPos();
  const dirs: GridPoint[] = [
    { x: planned.x + 1, y: planned.y },
    { x: planned.x - 1, y: planned.y },
    { x: planned.x, y: planned.y + 1 },
    { x: planned.x, y: planned.y - 1 },
  ];
  dirs.forEach((n) => {
    if (
      n.x >= 0 &&
      n.x < mapState.cols &&
      n.y >= 0 &&
      n.y < mapState.rows &&
      !isObstacle(n.x, n.y)
    ) {
      ctx.save();
      ctx.fillStyle = "rgba(99, 102, 241, 0.16)";
      ctx.strokeStyle = "rgba(99, 102, 241, 0.45)";
      ctx.lineWidth = 1.5;
      fillRoundRect(ctx, n.x * cellW + 4, n.y * cellH + 4, cellW - 8, cellH - 8, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  });

  ctx.font = Math.min(cellW, cellH) * 0.52 + "px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  mapState.obstacles.forEach((o) => {
    const c = centerOf(o);
    ctx.save();
    ctx.fillStyle =
      o.icon === "🌊"
        ? "rgba(56, 189, 248, 0.32)"
        : o.icon === "🌲"
          ? "rgba(22, 163, 74, 0.24)"
          : "rgba(100, 116, 139, 0.26)";
    fillRoundRect(ctx, o.x * cellW + 3, o.y * cellH + 3, cellW - 6, cellH - 6, 8);
    ctx.fill();
    ctx.fillText(o.icon, c.px, c.py);
    ctx.restore();
  });

  // แท่นบ้านและโรงเรียนมีเงา
  const startPx = centerOf(mapState.start);
  const goalPx = centerOf(mapState.goal);
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  ctx.strokeStyle = "#f43f5e";
  ctx.lineWidth = 2;
  fillRoundRect(ctx, mapState.start.x * cellW + 4, mapState.start.y * cellH + 4, cellW - 8, cellH - 8, 10);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#f59e0b";
  fillRoundRect(ctx, mapState.goal.x * cellW + 4, mapState.goal.y * cellH + 4, cellW - 8, cellH - 8, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.fillText("🏠", startPx.px, startPx.py);
  ctx.fillText("🏫", goalPx.px, goalPx.py);

  const vis = getVisualState();
  const visPx = centerOf(vis);

  const dxMeters = Math.abs(vis.x - mapState.start.x) * 10;
  const dyMeters = Math.abs(vis.y - mapState.start.y) * 10;
  if (mapState.showTriangle && dxMeters > 1.5 && dyMeters > 1.5) {
    const cornerPx = { px: visPx.px, py: startPx.py };
    ctx.save();
    ctx.strokeStyle = "rgba(99, 102, 241, 0.65)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(startPx.px, startPx.py);
    ctx.lineTo(cornerPx.px, cornerPx.py);
    ctx.lineTo(visPx.px, visPx.py);
    ctx.stroke();

    ctx.setLineDash([]);
    const sq = 10;
    const sx = startPx.px < cornerPx.px ? -sq : sq;
    const sy = visPx.py < cornerPx.py ? -sq : sq;
    ctx.beginPath();
    ctx.moveTo(cornerPx.px + sx, cornerPx.py);
    ctx.lineTo(cornerPx.px + sx, cornerPx.py + sy);
    ctx.lineTo(cornerPx.px, cornerPx.py + sy);
    ctx.stroke();
    ctx.restore();

    const dxLabelY = startPx.py + (visPx.py < startPx.py ? 13 : -13);
    const dyLabelX = cornerPx.px + (startPx.px < cornerPx.px ? 26 : -26);
    drawMiniPill(
      ctx,
      (startPx.px + cornerPx.px) / 2,
      dxLabelY,
      "Δx = " + dxMeters.toFixed(0) + " m",
      "#4338ca"
    );
    drawMiniPill(
      ctx,
      dyLabelX,
      (cornerPx.py + visPx.py) / 2,
      "Δy = " + dyMeters.toFixed(0) + " m",
      "#4338ca"
    );
  }

  if (mapState.path.length > 1 || mapState.anim) {
    ctx.save();
    ctx.strokeStyle = "#2563eb";
    ctx.lineWidth = 4;
    ctx.setLineDash([7, 5]);
    ctx.lineJoin = "round";
    ctx.beginPath();
    mapState.path.forEach((pt, i) => {
      const c = centerOf(pt);
      if (i === 0) ctx.moveTo(c.px, c.py);
      else ctx.lineTo(c.px, c.py);
    });
    if (mapState.anim) {
      ctx.lineTo(visPx.px, visPx.py);
    }
    ctx.stroke();
    ctx.restore();
  }

  const dispMag = Math.hypot(dxMeters, dyMeters);
  if (dispMag > 0.5) {
    const arrowLabel = "การกระจัด = " + dispMag.toFixed(1) + " m";
    drawVectorArrow(
      ctx,
      startPx.px,
      startPx.py,
      visPx.px,
      visPx.py,
      "#dc2626",
      4,
      arrowLabel,
      -14
    );
  }

  ctx.save();
  ctx.translate(visPx.px, visPx.py - 2 - vis.bob);
  if (mapState.facingRight) {
    ctx.scale(-1, 1);
  }
  ctx.font = Math.min(cellW, cellH) * 0.56 + "px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🚶", 0, 0);
  ctx.restore();
}

export function initExplorerMap(): () => void {
  const canvas = document.getElementById("mapCanvas");
  if (!canvas) return () => {};
  applyLayout();
  if (mapState.path.length <= 1 && !mapState.anim) {
    mapState.path = [{ x: mapState.start.x, y: mapState.start.y }];
  }
  syncMissionWithProgress();

  const handleClick = (e: MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    const col = Math.floor(
      ((e.clientX - rect.left) / rect.width) * mapState.cols
    );
    const row = Math.floor(
      ((e.clientY - rect.top) / rect.height) * mapState.rows
    );
    const end = getPlannedEndPos();
    const dx = col - end.x;
    const dy = row - end.y;
    if (Math.abs(dx) + Math.abs(dy) === 1) {
      moveExplorer(dx, dy);
    }
  };

  canvas.addEventListener("click", handleClick);
  return () => {
    canvas.removeEventListener("click", handleClick);
  };
}
