"use client";

/** เอฟเฟกต์ตอบสนองผู้เล่น: เสียงสั้น ๆ (WebAudio ไม่ต้องมีไฟล์) + confetti — เคารพ prefers-reduced-motion */

const MUTE_KEY = "motionlab_sound_muted";
export const SOUND_EVENT = "motionlab:sound-changed";

export function isMuted(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function setMuted(m: boolean): void {
  try {
    window.localStorage.setItem(MUTE_KEY, m ? "1" : "0");
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(SOUND_EVENT));
}

export function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

let ctx: AudioContext | null = null;

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.12) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export type Sfx = "correct" | "wrong" | "win";

export function playSfx(kind: Sfx): void {
  if (isMuted() || typeof window === "undefined") return;
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();
    if (kind === "correct") {
      tone(659, 0, 0.14);
      tone(880, 0.1, 0.22);
    } else if (kind === "wrong") {
      tone(220, 0, 0.22, "triangle", 0.1);
    } else {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.25));
    }
  } catch {
    // เสียงเป็นส่วนเสริม ห้ามทำให้เกมพัง
  }
}

const COLORS = ["#f97316", "#22c55e", "#0ea5e9", "#a855f7", "#eab308", "#ef4444"];

/** ปล่อย confetti จากกลางจอ (DOM ล้วน ลบตัวเองหลังจบ) */
export function confetti(count = 48): void {
  if (typeof document === "undefined" || reducedMotion()) return;
  const layer = document.createElement("div");
  layer.className = "fx-confetti-layer";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < count; i++) {
    const p = document.createElement("i");
    p.className = "fx-confetti";
    p.style.left = `${35 + Math.random() * 30}%`;
    p.style.background = COLORS[i % COLORS.length];
    p.style.setProperty("--dx", `${(Math.random() - 0.5) * 70}vw`);
    p.style.setProperty("--rot", `${Math.round(Math.random() * 720 - 360)}deg`);
    p.style.animationDuration = `${1.2 + Math.random() * 1.1}s`;
    p.style.animationDelay = `${Math.random() * 0.15}s`;
    layer.appendChild(p);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 2800);
}
