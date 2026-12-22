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
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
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
