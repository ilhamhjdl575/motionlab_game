// =========================================================================
// ฐานที่ 1: สนามประลองแรงลัพธ์ (Net Force Arena — กฎนิวตันข้อที่ 1 & 2)
// =========================================================================
import {
  canCompleteQuest,
  completeQuest,
  getQuestParams,
  getDoneQuestIds,
} from "@/app/lib/quests";
import type { LevelRow } from "@/app/lib/levelStore";
import {
  setupCanvas,
  fillRoundRect,
  drawVectorArrow,
} from "./canvas";

type ForceMag = 10 | 20 | 50;
type ForceSide = "left" | "right";
type MotionKind = "const" | "accel" | "decel";

interface MotionDot {
  pos: number;
  kind: MotionKind;
}

const nfState = {
  left: { 10: 0, 20: 0, 50: 0 } as Record<ForceMag, number>,
  right: { 10: 0, 20: 0, 50: 0 } as Record<ForceMag, number>,
  mass: 10,
  pos: 0,
  vel: 0,
  isRunning: false,
  maxPos: 10,
  showDots: true,
  slowMo: false,
  motionDots: [] as MotionDot[],
  dotTimer: 0,
  wheelAngle: 0,
  animTime: 0,
};

const DOT_INTERVAL = 0.4;
const MAX_DOTS = 36;

function getLeftForce(): number {
  return nfState.left[10] * 10 + nfState.left[20] * 20 + nfState.left[50] * 50;
}

function getRightForce(): number {
  return (
    nfState.right[10] * 10 + nfState.right[20] * 20 + nfState.right[50] * 50
  );
}

export function updateForce(
  side: ForceSide,
  mag: ForceMag,
  delta: number
): void {
  const next = Math.max(0, Math.min(4, nfState[side][mag] + delta));
  nfState[side][mag] = next;
  const el = document.getElementById("cnt-" + side + "-" + mag);
  if (el) el.textContent = String(next);
  updateNetForceUI();
  renderNetForceCanvas();
}

/** สถานะแรงปัจจุบัน (อ่านอย่างเดียว) ใช้กับโหมดท้าทาย */
export function getNetForceInfo(): { left: number; right: number; net: number; mass: number } {
  const left = getLeftForce();
  const right = getRightForce();
  return { left, right, net: right - left, mass: nfState.mass };
}

export function setNetForceMass(mass: number): void {
  nfState.mass = mass;
  [5, 10, 20].forEach((m) => {
    const btn = document.getElementById("nf-mass-" + m);
    if (btn) btn.classList.toggle("active", m === mass);
  });
  const header = document.getElementById("nf-mass-header");
  if (header) {
    header.textContent = "สถานะของแรงกระทำ (มวลกล่อง m = " + mass + " kg)";
  }
  updateNetForceUI();
  renderNetForceCanvas();
}

export function toggleNetForceDots(): void {
  nfState.showDots = !nfState.showDots;
  const btn = document.getElementById("nf-dots-btn");
  if (btn) btn.classList.toggle("active", nfState.showDots);
  renderNetForceCanvas();
}

export function toggleNetForceSlowMo(): void {
  nfState.slowMo = !nfState.slowMo;
  const btn = document.getElementById("nf-slow-btn");
  if (btn) btn.classList.toggle("active", nfState.slowMo);
}

export function updateNetForceUI(): void {
  const fLeft = getLeftForce();
  const fRight = getRightForce();
  const netF = fRight - fLeft;
  const acc = netF / nfState.mass;
  const m = nfState.mass;

  const leftTotalEl = document.getElementById("nf-left-total");
  const rightTotalEl = document.getElementById("nf-right-total");
  const accValEl = document.getElementById("nf-acc-val");
  if (leftTotalEl) leftTotalEl.textContent = fLeft + " N";
  if (rightTotalEl) rightTotalEl.textContent = fRight + " N";
  if (accValEl) {
    accValEl.innerHTML =
      Math.abs(acc).toFixed(1) + ' <span class="unit">m/s²</span>';
  }

  const statusCard = document.getElementById("nf-status-card");
  const statusTitle = document.getElementById("nf-status-title");
  const statusDesc = document.getElementById("nf-status-desc");
  const netVal = document.getElementById("nf-net-val");

  const law1Card = document.getElementById("nf-law1-card");
  const law1Pill = document.getElementById("nf-law1-pill");
  const law1Desc = document.getElementById("nf-law1-desc");

  const law2Card = document.getElementById("nf-law2-card");
  const law2Pill = document.getElementById("nf-law2-pill");
  const law2Formula = document.getElementById("nf-law2-formula");
  const law2Desc = document.getElementById("nf-law2-desc");

  if (
    !statusCard ||
    !statusTitle ||
    !statusDesc ||
    !netVal ||
    !law1Card ||
    !law1Pill ||
    !law1Desc ||
    !law2Card ||
    !law2Pill ||
    !law2Formula ||
    !law2Desc
  ) {
    return;
  }

  if (netF === 0) {
    statusCard.className = "card status-banner balanced";
    statusTitle.style.color = "#047857";
    statusTitle.textContent = "⚖️ แรงสมดุล (ΣF = 0 N)";
    statusDesc.textContent =
      Math.abs(nfState.vel) < 0.05
        ? "แรงฝั่งซ้ายเท่ากับแรงฝั่งขวา วัตถุจึงหยุดนิ่งอยู่กับที่"
        : "แรงสมดุลแล้ว! แม้แรงลัพธ์เป็น 0 แต่วัตถุยังคงเคลื่อนที่ด้วยความเร็วคงที่ (สังเกตรอยจุดสีเขียวที่ห่างเท่ากัน)";
    netVal.style.color = "#047857";
    netVal.textContent = "0 N";

    law1Card.className = "law-card active-green";
    law1Pill.textContent = "● กำลังทำงาน (ΣF = 0)";
    law1Desc.textContent =
      Math.abs(nfState.vel) < 0.05
        ? "แรงสมดุล: วัตถุหยุดนิ่ง (v = 0 m/s) และไม่มีความเร่ง (a = 0 m/s²)"
        : "แรงสมดุล: วัตถุเคลื่อนที่ด้วยความเร็วคงที่ " +
          Math.abs(nfState.vel).toFixed(1) +
          " m/s (รอยจุดห่างเท่ากัน)";

    law2Card.className = "law-card";
    law2Pill.textContent = "○ รอแรงลัพธ์ ≠ 0";
    law2Formula.textContent = "ΣF = m × a  →  a = 0 / " + m + " kg = 0.0 m/s²";
    law2Desc.textContent =
      "เมื่อมีแรงลัพธ์ที่ไม่เป็นศูนย์มากระทำ วัตถุจะเคลื่อนที่ด้วยความเร่งในทิศทางเดียวกับแรงลัพธ์";
  } else {
    const absNet = Math.abs(netF);
    const absAcc = Math.abs(acc);
    const dirText = netF > 0 ? "ขวา ▶" : "◀ ซ้าย";
    const isDecelerating =
      Math.abs(nfState.vel) > 0.15 && netF * nfState.vel < 0;

    if (netF > 0) {
      statusCard.className = "card status-banner unbalanced-right";
      statusTitle.style.color = "#c2410c";
      statusTitle.textContent = isDecelerating
        ? "▶ แรงลัพธ์สวนทาง! (กำลังช้าลง)"
        : "▶ มีแรงลัพธ์กระทำไปทางขวา";
      statusDesc.textContent = isDecelerating
        ? "กล่องกำลังไปทางซ้าย แต่แรงลัพธ์ดึงไปทางขวา " +
          absNet +
          " N กล่องจึงค่อยๆ ช้าลง"
        : "ฝั่งขวาชนะฝั่งซ้ายอยู่ " + absNet + " N เกิดความเร่งไปทางขวา";
      netVal.style.color = "#ea580c";
      netVal.textContent = absNet + " N ▶";
    } else {
      statusCard.className = "card status-banner unbalanced-left";
      statusTitle.style.color = "#1d4ed8";
      statusTitle.textContent = isDecelerating
        ? "◀ แรงลัพธ์สวนทาง! (กำลังช้าลง)"
        : "◀ มีแรงลัพธ์กระทำไปทางซ้าย";
      statusDesc.textContent = isDecelerating
        ? "กล่องกำลังไปทางขวา แต่แรงลัพธ์ดึงไปทางซ้าย " +
          absNet +
          " N กล่องจึงค่อยๆ ช้าลง"
        : "ฝั่งซ้ายชนะฝั่งขวาอยู่ " + absNet + " N เกิดความเร่งไปทางซ้าย";
      netVal.style.color = "#2563eb";
      netVal.textContent = "◀ " + absNet + " N";
    }

    law1Card.className = "law-card";
    law1Pill.textContent = "○ ไม่สมดุล (ΣF ≠ 0)";

    law2Card.className = "law-card active-orange";
    law2Pill.textContent = "● กำลังทำงาน (ΣF = " + absNet + " N)";
    law2Formula.textContent =
      "a = ΣF / m = " + absNet + " / " + m + " kg = " + absAcc.toFixed(1) + " m/s²";
    law2Desc.textContent = isDecelerating
      ? "แรงลัพธ์ " +
        absNet +
        " N ต้านทิศการเคลื่อนที่ของกล่องมวล " +
        m +
        " kg ทำให้ความเร็วลดลงเรื่อยๆ (รอยจุดสีแดงถี่ลง)"
      : "แรงลัพธ์ " +
        absNet +
        " N กระทำต่อกล่องมวล " +
        m +
        " kg ทำให้เกิดความเร่ง " +
        absAcc.toFixed(1) +
        " m/s² ไปทาง" +
        dirText;
  }
}

export function toggleNetForceRun(): void {
  nfState.isRunning = !nfState.isRunning;
  const btn = document.getElementById("nf-go-btn");
  const icon = document.getElementById("nf-go-icon");
  const label = document.getElementById("nf-go-label");
  if (!btn || !icon || !label) return;

  if (nfState.isRunning) {
    if (nfState.motionDots.length === 0) {
      const netF = getRightForce() - getLeftForce();
      nfState.motionDots.push({
        pos: nfState.pos,
        kind: netF === 0 ? "const" : "accel",
      });
      nfState.dotTimer = 0;
    }
    btn.className = "btn btn-amber";
    icon.textContent = "❚❚";
    label.textContent = "หยุดชั่วคราว (Pause)";
  } else {
    btn.className = "btn btn-green";
    icon.textContent = "▶";
    label.textContent = "เริ่มเคลื่อนที่ (Go!)";
  }
}

export function resetNetForce(): void {
  nfState.isRunning = false;
  nfState.pos = 0;
  nfState.vel = 0;
  nfState.motionDots = [];
  nfState.dotTimer = 0;
  nfState.wheelAngle = 0;
  const btn = document.getElementById("nf-go-btn");
  const icon = document.getElementById("nf-go-icon");
  const label = document.getElementById("nf-go-label");
  const velVal = document.getElementById("nf-vel-val");
  const posVal = document.getElementById("nf-pos-val");

  if (btn) btn.className = "btn btn-green";
  if (icon) icon.textContent = "▶";
  if (label) label.textContent = "เริ่มเคลื่อนที่ (Go!)";
  if (velVal) velVal.innerHTML = '0.0 <span class="unit">m/s</span>';
  if (posVal) posVal.innerHTML = '0.0 <span class="unit">m</span>';

  updateNetForceUI();
  renderNetForceCanvas();
}

let inertiaTime = 0;

/** คืนห้องทดลองเป็นค่าเริ่มต้นทั้งหมด: ไม่มีแรง, มวล 10 kg, กล่องอยู่ตำแหน่งเริ่ม */
export function resetNetForceAll(): void {
  (["left", "right"] as ForceSide[]).forEach((side) => {
    ([10, 20, 50] as ForceMag[]).forEach((mag) => {
      nfState[side][mag] = 0;
      const el = document.getElementById("cnt-" + side + "-" + mag);
      if (el) el.textContent = "0";
    });
  });
  inertiaTime = 0;
  setNetForceMass(10);
  resetNetForce();
}

/** ให้คะแนนภารกิจ โดยนับเฉพาะด่านย่อยปัจจุบันหรือก่อนหน้า และผ่านเงื่อนไข gate (ถ้ามี) */
function award(id: string): void {
  if (canCompleteQuest(1, id, getDoneQuestIds())) completeQuest(id);
}

function totalChips(): number {
  return (
    nfState.left[10] + nfState.left[20] + nfState.left[50] +
    nfState.right[10] + nfState.right[20] + nfState.right[50]
  );
}

function sameComposition(): boolean {
  return ([10, 20, 50] as ForceMag[]).every(
    (m) => nfState.left[m] === nfState.right[m]
  );
}

export type SnapshotResult =
  | { ok: true; cells: string[]; key: string }
  | { ok: false; message: string };

/** บันทึกผลลงตาราง (ด่านย่อยแบบเก็บข้อมูล): มวล, ΣF, a */
export function snapshotNetForce(rows: LevelRow[], level = 5): SnapshotResult {
  const netF = Math.abs(getRightForce() - getLeftForce());
  if (netF === 0) {
    return { ok: false, message: "ต้องมีแรงลัพธ์ไม่เป็น 0 ก่อนบันทึก" };
  }
  // ด่านย่อย 5 (index 4): ผลของแรงลัพธ์ — มวลเท่ากันทุกแถว เปลี่ยนแรงลัพธ์
  if (level === 4) {
    if (rows.length > 0 && Number(rows[0].cells[0]) !== nfState.mass) {
      return { ok: false, message: "ใช้มวลเท่ากับแถวแรก (" + rows[0].cells[0] + " kg)" };
    }
    return {
      ok: true,
      cells: [String(nfState.mass), String(netF), (netF / nfState.mass).toFixed(1)],
      key: String(netF),
    };
  }
  if (rows.length > 0 && Number(rows[0].cells[1]) !== netF) {
    return {
      ok: false,
      message: "แรงลัพธ์ต้องเท่ากับแถวแรก (" + rows[0].cells[1] + " N)",
    };
  }
  return {
    ok: true,
    cells: [String(nfState.mass), String(netF), (netF / nfState.mass).toFixed(1)],
    key: String(nfState.mass),
  };
}

function trackQuests(netF: number, acc: number, dt: number): void {
  const vel = nfState.vel;
  const mass = nfState.mass;

  const L = getLeftForce();
  const R = getRightForce();
  const chips = (side: ForceSide) =>
    nfState[side][10] + nfState[side][20] + nfState[side][50];

  // ด่านย่อย 1: แรงสมดุล
  if (netF === 0 && L > 0) award("nf-balance");
  if (netF === 0 && L >= 50) award("nf-balance-big");

  // ด่านย่อย 2: แรงทิศเดียวกัน (อีกฝั่งไม่มีแรง)
  if (L === 0 && chips("right") >= 2 && R >= 40 && vel >= 0.3) award("nf-same-dir");
  if (R === 0 && chips("left") >= 2 && L >= 40 && vel <= -0.3) award("nf-same-dir");
  const T = getQuestParams("nf-same-big").T ?? 70;
  if (L === 0 && R >= T && vel >= 0.5) award("nf-same-big");
  if (R === 0 && L >= T && vel <= -0.5) award("nf-same-big");

  // ด่านย่อย 3: แรงทิศตรงข้าม
  if (L > 0 && R > 0 && Math.abs(netF) === (getQuestParams("nf-sub").D ?? 10) && netF * vel > 0 && Math.abs(vel) >= 0.3) {
    award("nf-sub");
  }
  if (netF > 0 && vel >= 0.3) award("nf-right");
  if (netF < 0 && vel <= -0.3) award("nf-left");
  // ด่านย่อย 4: ความเฉื่อย / ช้าลงเมื่อแรงลัพธ์สวนทิศการเคลื่อนที่
  if (Math.abs(vel) >= 0.5 && netF * vel < 0) award("nf-brake");
  if (netF === 0 && Math.abs(vel) >= 1) {
    inertiaTime += dt;
    if (inertiaTime >= 2) award("nf-inertia");
  } else {
    inertiaTime = 0;
  }

  // ด่านย่อย 7: คำนวณ a = ΣF / m (ต้องตอบโจทย์คำนวณถูกก่อน — ตรวจใน canCompleteQuest)
  const a2 = getQuestParams("nf-acc2");
  if (mass === a2.m && Math.abs(acc - a2.a) < 1e-9) award("nf-acc2");
  const a15 = getQuestParams("nf-acc15");
  if (mass === a15.m && Math.abs(netF - a15.F) < 1e-9) award("nf-acc15");

  // ด่านย่อย 8: ปริศนาจำกัดเงื่อนไข
  if (netF === 0 && totalChips() === 5 && !sameComposition()) award("nf-multi");
  const la = getQuestParams("nf-left-acc2");
  if (mass === la.m && Math.abs(acc + la.a) < 1e-9 && totalChips() <= 3) {
    award("nf-left-acc2");
  }
  const ra = getQuestParams("nf-acc6");
  if (mass === ra.m && Math.abs(acc - ra.a) < 1e-9 && totalChips() <= 3) {
    award("nf-acc6");
  }
}

export function stepNetForce(dt: number): void {
  nfState.animTime += dt;
  if (!nfState.isRunning) return;

  const netF = getRightForce() - getLeftForce();
  const acc = netF / nfState.mass;
  trackQuests(netF, acc, dt);
  const timeScale = nfState.slowMo ? 0.225 : 0.45;
  const simDt = dt * timeScale;

  nfState.vel += acc * simDt;
  nfState.pos += nfState.vel * simDt;
  nfState.wheelAngle += nfState.vel * simDt * 3.8;

  if (Math.abs(nfState.vel) > 0.05) {
    nfState.dotTimer += simDt;
    if (nfState.dotTimer >= DOT_INTERVAL) {
      nfState.dotTimer -= DOT_INTERVAL;
      let kind: MotionKind = "const";
      if (netF !== 0) {
        kind = netF * nfState.vel < -0.01 ? "decel" : "accel";
      }
      nfState.motionDots.push({ pos: nfState.pos, kind });
      if (nfState.motionDots.length > MAX_DOTS) {
        nfState.motionDots.shift();
      }
    }
  }

  if (nfState.pos >= nfState.maxPos) {
    nfState.pos = nfState.maxPos;
    nfState.vel = 0;
    toggleNetForceRun();
  } else if (nfState.pos <= -nfState.maxPos) {
    nfState.pos = -nfState.maxPos;
    nfState.vel = 0;
    toggleNetForceRun();
  }

  const velVal = document.getElementById("nf-vel-val");
  const posVal = document.getElementById("nf-pos-val");
  if (velVal) {
    velVal.innerHTML =
      Math.abs(nfState.vel).toFixed(1) + ' <span class="unit">m/s</span>';
  }
  if (posVal) {
    posVal.innerHTML = nfState.pos.toFixed(1) + ' <span class="unit">m</span>';
  }
  updateNetForceUI();
}

function drawWheel(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  angle: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = "#334155";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-r + 1.5, 0);
  ctx.lineTo(r - 1.5, 0);
  ctx.moveTo(0, -r + 1.5);
  ctx.lineTo(0, r - 1.5);
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.beginPath();
  ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderNetForceCanvas(): void {
  const canvas = document.getElementById(
    "netForceCanvas"
  ) as HTMLCanvasElement | null;
  const setup = setupCanvas(canvas);
  if (!setup) return;
  const { ctx, width: w, height: h } = setup;
  ctx.clearRect(0, 0, w, h);

  const isCompact = w < 480;
  const trackY = h * 0.69;
  const centerX = w / 2;
  const trackHalfW = w * (isCompact ? 0.34 : 0.37);
  const boxX = centerX + (nfState.pos / nfState.maxPos) * trackHalfW;

  const fLeft = getLeftForce();
  const fRight = getRightForce();
  const netF = fRight - fLeft;

  if (nfState.showDots) {
    ctx.save();
    const legendText = isCompact
      ? "รอยจุดทุก 0.4 วิ: 🟢 คงที่  🟠 เร่ง  🔴 ช้าลง"
      : "รอยจุดทุก 0.4 วิ:  🟢 ห่างเท่ากัน = เร็วคงที่   🟠 ห่างขึ้น = มีความเร่ง   🔴 ถี่ลง = ช้าลง";
    ctx.font =
      (isCompact ? "600 10px" : "600 11px") + ' "Prompt", sans-serif';
    const tw = ctx.measureText(legendText).width;
    const lx = 10;
    const ly = 10;
    ctx.fillStyle = "rgba(255, 255, 255, 0.86)";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1;
    fillRoundRect(ctx, lx, ly, tw + 16, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#334155";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(legendText, lx + 8, ly + 11.5);
    ctx.restore();
  }

  if (nfState.slowMo) {
    ctx.save();
    const slowText = "สโลว์ 0.5×";
    ctx.font = 'bold 11px "Prompt", sans-serif';
    const tw = ctx.measureText(slowText).width;
    const rx = w - tw - 24;
    ctx.fillStyle = "rgba(2, 132, 199, 0.14)";
    ctx.strokeStyle = "#0284c7";
    ctx.lineWidth = 1.2;
    fillRoundRect(ctx, rx, 10, tw + 14, 22, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0369a1";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(slowText, rx + 7, 21.5);
    ctx.restore();
  }

  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(0, trackY, w, h - trackY);
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, trackY);
  ctx.lineTo(w, trackY);
  ctx.stroke();

  ctx.fillStyle = "#334155";
  ctx.font = (isCompact ? "10px" : "11px") + ' "Prompt", sans-serif';
  ctx.textAlign = "center";
  const tickStep = isCompact ? 5 : 2;
  for (let m = -10; m <= 10; m += tickStep) {
    const tx = centerX + (m / nfState.maxPos) * trackHalfW;
    ctx.beginPath();
    ctx.moveTo(tx, trackY);
    ctx.lineTo(tx, trackY + 7);
    ctx.stroke();
    ctx.fillText(m + "m", tx, trackY + 20);
  }

  if (nfState.showDots && nfState.motionDots.length > 0) {
    const total = nfState.motionDots.length;
    nfState.motionDots.forEach((dot, idx) => {
      const dx = centerX + (dot.pos / nfState.maxPos) * trackHalfW;
      const alpha = 0.35 + 0.65 * ((idx + 1) / total);
      const color =
        dot.kind === "const"
          ? "rgba(16, 185, 129, " + alpha + ")"
          : dot.kind === "decel"
            ? "rgba(225, 29, 72, " + alpha + ")"
            : "rgba(249, 115, 22, " + alpha + ")";

      ctx.beginPath();
      ctx.arc(dx, trackY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, " + alpha + ")";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  }

  const postOffset = isCompact ? 38 : 48;
  ctx.fillStyle = "#ef4444";
  ctx.fillRect(centerX - trackHalfW - postOffset, trackY - 34, 8, 34);
  ctx.fillRect(centerX + trackHalfW + postOffset - 8, trackY - 34, 8, 34);

  const massScale =
    nfState.mass === 5 ? 0.85 : nfState.mass === 20 ? 1.18 : 1.0;
  const boxW = (isCompact ? 54 : 68) * massScale;
  const boxH = (isCompact ? 46 : 56) * massScale;

  const ropeY = trackY - boxH * 0.52 - 6;
  const ropeReach = isCompact ? Math.min(108, w * 0.34) : 140;
  const leftEnd = Math.max(12, boxX - ropeReach);
  const rightEnd = Math.min(w - 12, boxX + ropeReach);
  const tension = Math.min(1, (fLeft + fRight) / 160);
  const quiver =
    tension > 0 && nfState.isRunning
      ? Math.sin(nfState.animTime * 45) * tension * 1.4
      : 0;

  ctx.strokeStyle = "#92400e";
  ctx.lineWidth = isCompact ? 3 : 4;
  ctx.beginPath();
  ctx.moveTo(leftEnd, ropeY);
  ctx.quadraticCurveTo(boxX - boxW * 0.6, ropeY + quiver, boxX, ropeY);
  ctx.quadraticCurveTo(boxX + boxW * 0.6, ropeY - quiver, rightEnd, ropeY);
  ctx.stroke();

  const pullerStart = boxW / 2 + (isCompact ? 14 : 20);
  const pullerGap = isCompact ? 13 : 20;
  const pullerScale = isCompact ? 0.78 : 1;

  const leftPullers: ForceMag[] = [];
  ([50, 20, 10] as ForceMag[]).forEach((mag) => {
    for (let i = 0; i < nfState.left[mag]; i++) leftPullers.push(mag);
  });
  leftPullers.forEach((mag, idx) => {
    const px = boxX - pullerStart - idx * pullerGap;
    const r = (mag === 50 ? 12 : mag === 20 ? 9.5 : 7.5) * pullerScale;
    ctx.save();
    ctx.translate(px, trackY);
    ctx.rotate(-0.16);
    ctx.fillStyle = "#2563eb";
    const bodyH = 20 * pullerScale;
    const headY = -(bodyH + r + 4);
    ctx.beginPath();
    ctx.arc(0, headY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-r * 0.65, -bodyH - 2, r * 1.3, bodyH);
    ctx.restore();
  });

  const rightPullers: ForceMag[] = [];
  ([50, 20, 10] as ForceMag[]).forEach((mag) => {
    for (let i = 0; i < nfState.right[mag]; i++) rightPullers.push(mag);
  });
  rightPullers.forEach((mag, idx) => {
    const px = boxX + pullerStart + idx * pullerGap;
    const r = (mag === 50 ? 12 : mag === 20 ? 9.5 : 7.5) * pullerScale;
    ctx.save();
    ctx.translate(px, trackY);
    ctx.rotate(0.16);
    ctx.fillStyle = "#ea580c";
    const bodyH = 20 * pullerScale;
    const headY = -(bodyH + r + 4);
    ctx.beginPath();
    ctx.arc(0, headY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-r * 0.65, -bodyH - 2, r * 1.3, bodyH);
    ctx.restore();
  });

  ctx.fillStyle = "#f59e0b";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 3;
  fillRoundRect(ctx, boxX - boxW / 2, trackY - boxH - 8, boxW, boxH, 8);
  ctx.fill();
  ctx.stroke();

  const wheelR = isCompact ? 5.5 : 6.5;
  drawWheel(
    ctx,
    boxX - boxW * 0.27,
    trackY - wheelR + 0.5,
    wheelR,
    nfState.wheelAngle
  );
  drawWheel(
    ctx,
    boxX + boxW * 0.27,
    trackY - wheelR + 0.5,
    wheelR,
    nfState.wheelAngle
  );

  ctx.fillStyle = "#ffffff";
  ctx.font = (isCompact ? "bold 12px" : "bold 14px") + ' "Prompt", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(nfState.mass + " kg", boxX, trackY - boxH / 2 - 8);

  const scale = isCompact ? 0.3 : 0.42;
  const maxSideArrow = Math.min(165, w * 0.36);
  const maxNetArrow = Math.min(190, w * 0.42);
  const arrowY = trackY - boxH - (isCompact ? 28 : 34);

  if (fLeft > 0) {
    drawVectorArrow(
      ctx,
      boxX,
      arrowY,
      boxX - Math.min(maxSideArrow, fLeft * scale + 22),
      arrowY,
      "#2563eb",
      4,
      "Fซ้าย = " + fLeft + " N",
      -14
    );
  }
  if (fRight > 0) {
    drawVectorArrow(
      ctx,
      boxX,
      arrowY,
      boxX + Math.min(maxSideArrow, fRight * scale + 22),
      arrowY,
      "#ea580c",
      4,
      "Fขวา = " + fRight + " N",
      -14
    );
  }

  const netArrowY = arrowY - (isCompact ? 32 : 38);
  if (netF !== 0) {
    const dir = netF > 0 ? 1 : -1;
    const len = Math.min(maxNetArrow, Math.abs(netF) * scale + 26);
    drawVectorArrow(
      ctx,
      boxX,
      netArrowY,
      boxX + dir * len,
      netArrowY,
      "#16a34a",
      5,
      "แรงลัพธ์ ΣF = " + Math.abs(netF) + " N",
      -14
    );
  } else if (fLeft > 0 || fRight > 0) {
    ctx.fillStyle = "#15803d";
    ctx.font = (isCompact ? "bold 12px" : "bold 13px") + ' "Prompt", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("ΣF = 0 N (แรงสมดุล)", boxX, netArrowY);
  }

  const velY = trackY + (isCompact ? 42 : 44);
  if (Math.abs(nfState.vel) > 0.08) {
    const vDir = nfState.vel > 0 ? 1 : -1;
    const maxVelArrow = Math.min(175, w * 0.4);
    const vLen = Math.min(maxVelArrow, Math.abs(nfState.vel) * 14 + 26);
    const vLabel = "ความเร็ว v = " + Math.abs(nfState.vel).toFixed(1) + " m/s";
    drawVectorArrow(
      ctx,
      boxX,
      velY,
      boxX + vDir * vLen,
      velY,
      "#0284c7",
      4,
      vLabel,
      17
    );
  } else {
    ctx.save();
    ctx.font =
      (isCompact ? "600 10.5px" : "600 11.5px") + ' "Prompt", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#475569";
    ctx.fillText("ความเร็ว v = 0.0 m/s (หยุดนิ่ง)", boxX, velY + 6);
    ctx.restore();
  }
}
