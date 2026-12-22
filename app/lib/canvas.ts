// =========================================================================
// เครื่องมือช่วยวาดบน Canvas (High-DPI Setup, สี่เหลี่ยมมุมมน, ลูกศรเวกเตอร์)
// =========================================================================

export interface CanvasSetup {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
}

/** ชื่อฟอนต์จริงที่ next/font ตั้งให้ (ไม่ใช่ "Prompt" ตรง ๆ) อ่านจาก CSS ของ body */
function appFontFamily(): string {
  const f = getComputedStyle(document.body).fontFamily;
  return f && f.trim() ? f : '"Prompt", sans-serif';
}

const patched = new WeakSet<CanvasRenderingContext2D>();

/** แทนที่ "Prompt" ในค่า ctx.font ด้วยฟอนต์จริงของแอป โดยไม่ต้องแก้ทุกจุดที่ตั้งฟอนต์ */
function patchFont(ctx: CanvasRenderingContext2D): void {
  if (patched.has(ctx)) return;
  patched.add(ctx);
  const proto = Object.getPrototypeOf(ctx) as object;
  const desc = Object.getOwnPropertyDescriptor(proto, "font");
  if (!desc?.set || !desc.get) return;
  const { get, set } = desc;
  Object.defineProperty(ctx, "font", {
    configurable: true,
    get: () => get.call(ctx),
    set: (v: string) => set.call(ctx, v.replace(/"Prompt",\s*sans-serif/, appFontFamily())),
  });
}

export function setupCanvas(canvas: HTMLCanvasElement | null): CanvasSetup | null {
  if (!canvas || !canvas.parentElement) return null;
  const parent = canvas.parentElement;
  const cssWidth = parent.clientWidth > 0 ? parent.clientWidth : 640;
  const cssHeight = parent.clientHeight > 0 ? parent.clientHeight : 300;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  if (
    canvas.width !== Math.round(cssWidth * dpr) ||
    canvas.height !== Math.round(cssHeight * dpr)
  ) {
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  patchFont(ctx);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: cssWidth, height: cssHeight };
}

export function fillRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawVectorArrow(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  color: string,
  lineWidth: number,
  label?: string,
  labelOffsetY?: number
): void {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const length = Math.hypot(dx, dy);
  if (length < 4) return;

  const headlen = Math.min(13, length * 0.38);
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = 4;
  ctx.shadowOffsetY = 2;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(
    toX - headlen * 0.55 * Math.cos(angle),
    toY - headlen * 0.55 * Math.sin(angle)
  );
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(toX, toY);
  ctx.lineTo(
    toX - headlen * Math.cos(angle - Math.PI / 6),
    toY - headlen * Math.sin(angle - Math.PI / 6)
  );
  ctx.lineTo(
    toX - headlen * Math.cos(angle + Math.PI / 6),
    toY - headlen * Math.sin(angle + Math.PI / 6)
  );
  ctx.closePath();
  ctx.fill();

  if (label) {
    const canvasW = ctx.canvas.clientWidth || 640;
    const isCompact = canvasW < 460;
    let midX = (fromX + toX) / 2;
    const midY = (fromY + toY) / 2 + (labelOffsetY || -14);
    ctx.font =
      (isCompact ? "bold 10.5px" : "bold 12px") + ' "Prompt", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const padX = isCompact ? 5 : 7;
    const boxH = isCompact ? 18 : 20;
    const textW = ctx.measureText(label).width;
    const halfBoxW = textW / 2 + padX;
    midX = Math.max(halfBoxW + 6, Math.min(canvasW - halfBoxW - 6, midX));

    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    fillRoundRect(ctx, midX - halfBoxW, midY - boxH / 2, halfBoxW * 2, boxH, 6);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.fillText(label, midX, midY);
  }
  ctx.restore();
}

/** วาดฉากท้องฟ้า เมฆ และเนินเขาไกล ๆ เพื่อให้หน้าจอเกมมีมิติ */
export function drawSkyBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  groundY: number,
  palette: {
    skyTop: string;
    skyBottom: string;
    hillBack: string;
    hillFront: string;
    sun?: boolean;
  }
): void {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, groundY);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(1, palette.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, groundY);

  if (palette.sun !== false) {
    const sunX = w * 0.86;
    const sunY = Math.min(48, groundY * 0.24);
    const glow = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 44);
    glow.addColorStop(0, "rgba(254, 240, 138, 0.9)");
    glow.addColorStop(0.45, "rgba(253, 224, 71, 0.35)");
    glow.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
    ctx.fill();
  }

  // เมฆนุ่ม ๆ
  const drawCloud = (cx: number, cy: number, s: number) => {
    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    ctx.beginPath();
    ctx.ellipse(cx, cy, 28 * s, 11 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 16 * s, cy + 3 * s, 18 * s, 8 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 18 * s, cy + 3 * s, 20 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawCloud(w * 0.22, Math.max(46, groundY * 0.26), 0.95);
  drawCloud(w * 0.62, Math.max(36, groundY * 0.2), 0.8);

  // เนินเขา 2 ชั้นเพิ่มระยะตื้นลึก
  ctx.fillStyle = palette.hillBack;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(w * 0.25, groundY - 46, w * 0.52, groundY - 14);
  ctx.quadraticCurveTo(w * 0.78, groundY - 52, w, groundY - 12);
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = palette.hillFront;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.quadraticCurveTo(w * 0.18, groundY - 22, w * 0.42, groundY - 4);
  ctx.quadraticCurveTo(w * 0.72, groundY - 30, w, groundY - 6);
  ctx.lineTo(w, groundY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** วาดกล่องมวลแบบมีมิติ 2.5D พร้อมเงา ขอบนูน และลายลังไม้ */
export function draw3DCrate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  opts?: {
    topColor?: string;
    bottomColor?: string;
    borderColor?: string;
    textColor?: string;
    radius?: number;
    shadowY?: number;
  }
): void {
  const top = opts?.topColor ?? "#fbbf24";
  const bot = opts?.bottomColor ?? "#d97706";
  const border = opts?.borderColor ?? "#92400e";
  const textCol = opts?.textColor ?? "#ffffff";
  const r = opts?.radius ?? 8;

  ctx.save();
  // เงาตกกระทบบนพื้น
  if (opts?.shadowY !== undefined) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.18)";
    ctx.beginPath();
    ctx.ellipse(x + w / 2, opts.shadowY, w * 0.48, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ตัวกล่องไล่สี
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, top);
  grad.addColorStop(1, bot);
  ctx.fillStyle = grad;
  fillRoundRect(ctx, x, y, w, h, r);
  ctx.fill();

  // แสงสะท้อนขอบบน
  ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
  fillRoundRect(ctx, x + 3, y + 3, w - 6, Math.max(8, h * 0.22), Math.max(3, r - 2));
  ctx.fill();

  // เส้นกากบาทลายลังไม้จาง ๆ
  ctx.strokeStyle = "rgba(120, 53, 15, 0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 8);
  ctx.lineTo(x + w - 8, y + h - 8);
  ctx.moveTo(x + w - 8, y + 8);
  ctx.lineTo(x + 8, y + h - 8);
  ctx.stroke();

  // กรอบกล่อง
  ctx.strokeStyle = border;
  ctx.lineWidth = 2.5;
  fillRoundRect(ctx, x, y, w, h, r);
  ctx.stroke();

  // ป้ายข้อความตรงกลาง
  ctx.fillStyle = textCol;
  ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
  ctx.shadowBlur = 2;
  ctx.shadowOffsetY = 1;
  ctx.font = (w < 56 ? "bold 12px" : "bold 14px") + ' "Prompt", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}
