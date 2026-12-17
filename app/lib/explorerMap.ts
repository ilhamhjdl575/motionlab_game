// =========================================================================
// ฐานที่ 2: แผนที่นักสำรวจ (Distance vs Displacement — สเกลาร์ vs เวกเตอร์)
// =========================================================================
import { completeQuest } from "@/app/lib/quests";
import {
  setupCanvas,
  fillRoundRect,
  drawVectorArrow,
} from "./canvas";

interface GridPoint {
  x: number;
  y: number;
}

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
  cols: 8,
  rows: 6,
  start: { x: 1, y: 4 },
  goal: { x: 6, y: 1 },
  obstacles: [
    { x: 3, y: 3, icon: "🌲" },
    { x: 4, y: 2, icon: "🌊" },
  ],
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

export function resetExplorer(): void {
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

export function selectMission(): void {
  const sel = document.getElementById(
    "map-mission-select"
  ) as HTMLSelectElement | null;
  if (!sel) return;
  mapState.mission = parseInt(sel.value, 10);
  resetExplorer();
}

export function stepExplorerMap(dt: number): void {
  let needsRender = false;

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

function checkMissionStatus(): void {
  const curr = mapState.path[mapState.path.length - 1];
  const distance = (mapState.path.length - 1) * 10;
  const dx = (curr.x - mapState.start.x) * 10;
  const dy = (curr.y - mapState.start.y) * 10;
  const dispMag = Math.hypot(dx, dy);

  let passed = false;
  if (
    mapState.mission === 1 &&
    curr.x === mapState.goal.x &&
    curr.y === mapState.goal.y
  ) {
    passed = true;
  } else if (mapState.mission === 2 && distance >= 80 && dispMag === 0) {
    passed = true;
  } else if (
    mapState.mission === 3 &&
    Math.abs(dispMag - 50) < 0.05 &&
    distance === 70
  ) {
    passed = true;
  }

  mapState.missionPassed = passed;
  if (passed) {
    completeQuest("map-m" + mapState.mission);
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
      badge.style.background = "#dcfce7";
      badge.style.color = "#14532d";
      badge.style.border = "1px solid #16a34a";
      badge.textContent = "🎉 ภารกิจสำเร็จ! ยอดเยี่ยมมาก";
    } else {
      badge.style.background = "#f1f5f9";
      badge.style.color = "#475569";
      badge.style.border = "none";
      badge.textContent = "⏳ กำลังปฏิบัติภารกิจ...";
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

  ctx.strokeStyle = "#cbd5e1";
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

  const planned = getPlannedEndPos();
  const dirs: GridPoint[] = [
    { x: planned.x + 1, y: planned.y },
    { x: planned.x - 1, y: planned.y },
    { x: planned.x, y: planned.y + 1 },
    { x: planned.x, y: planned.y - 1 },
  ];
  ctx.fillStyle = "rgba(79, 70, 229, 0.12)";
  dirs.forEach((n) => {
    if (
      n.x >= 0 &&
      n.x < mapState.cols &&
      n.y >= 0 &&
      n.y < mapState.rows &&
      !isObstacle(n.x, n.y)
    ) {
      ctx.fillRect(n.x * cellW + 2, n.y * cellH + 2, cellW - 4, cellH - 4);
    }
  });

  ctx.font = Math.min(cellW, cellH) * 0.52 + "px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  mapState.obstacles.forEach((o) => {
    const c = centerOf(o);
    ctx.fillStyle = "rgba(148, 163, 184, 0.25)";
    ctx.fillRect(o.x * cellW + 1, o.y * cellH + 1, cellW - 2, cellH - 2);
    ctx.fillText(o.icon, c.px, c.py);
  });

  const startPx = centerOf(mapState.start);
  const goalPx = centerOf(mapState.goal);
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
