"use client";

import React, { useState, useSyncExternalStore } from "react";
import { getStore } from "@/app/lib/teacherMode";
import { Gamepad2 } from "lucide-react";
import { confetti, playSfx } from "@/app/lib/fx";
import { Mascot, type MascotMood } from "@/app/components/Mascot";

export interface ChallengeItem {
  text: string;
  /** ตรวจสถานะปัจจุบันของห้องทดลอง: ok = ตรงเป้า, hint = คำใบ้เมื่อยังไม่ตรง (ห้ามเฉลยคำตอบ) */
  check: () => { ok: boolean; hint: string };
}

const SOLVED_KEY = "motionlab_challenge_v1";

/** โจทย์ที่ทำถูกแล้วต่อห้อง เก็บในเครื่อง (ไม่ซิงก์เซิร์ฟเวอร์ และไม่นับเป็นความคืบหน้าของเกม) */
function readSolved(lab: string): number[] {
  if (typeof window === "undefined") return [];
  try {
    const all = JSON.parse(getStore().getItem(SOLVED_KEY) ?? "{}") as Record<string, number[]>;
    return Array.isArray(all[lab]) ? all[lab] : [];
  } catch {
    return [];
  }
}

function writeSolved(lab: string, solved: number[]): void {
  try {
    const all = JSON.parse(getStore().getItem(SOLVED_KEY) ?? "{}") as Record<string, number[]>;
    all[lab] = solved;
    getStore().setItem(SOLVED_KEY, JSON.stringify(all));
    window.dispatchEvent(new CustomEvent("motionlab:challenge-solved"));
  } catch {
    // ignore
  }
}

const SOLVED_EVENT = "motionlab:challenge-solved";

function subscribeSolved(cb: () => void) {
  window.addEventListener(SOLVED_EVENT, cb);
  window.addEventListener("motionlab:teacher-mode", cb);
  return () => {
    window.removeEventListener(SOLVED_EVENT, cb);
    window.removeEventListener("motionlab:teacher-mode", cb);
  };
}

function solvedRaw(): string {
  try {
    return getStore().getItem(SOLVED_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}

/** จำนวนโจทย์ที่ทำถูกแล้วต่อห้อง (ใช้ในหน้ารวมโหมดท้าทาย) */
export function useSolvedCounts(): Record<string, number> {
  const raw = useSyncExternalStore(subscribeSolved, solvedRaw, () => "{}");
  const all = JSON.parse(raw) as Record<string, number[]>;
  return Object.fromEntries(Object.entries(all).map(([k, v]) => [k, Array.isArray(v) ? v.length : 0]));
}

/** โหมดท้าทายแบบเกมที่ใช้ร่วมกันทุกห้องทดลอง (ฝึกเพิ่ม ไม่กระทบดาว/ภารกิจ/ความคืบหน้า) */
export function LabChallenge({ lab, title, items }: { lab: string; title: string; items: ChallengeItem[] }) {
  const [solvedList, setSolvedList] = useState<number[]>([]);
  // เริ่มที่โจทย์แรกที่ยังไม่เคยทำถูก (อ่านตอนเปิดโหมดท้าทาย เพื่อไม่ให้ SSR/hydration ไม่ตรงกัน)
  const [idx, setIdx] = useState(0);
  const [mood, setMood] = useState<MascotMood>("happy");
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(false);

  const item = items[idx % items.length];
  const total = items.length;
  const score = solvedList.length;
  const alreadySolved = solvedList.includes(idx % total);

  const openChallenge = () => {
    const done = readSolved(lab).filter((n) => n >= 0 && n < total);
    setSolvedList(done);
    const first = items.findIndex((_, i) => !done.includes(i));
    setIdx(first === -1 ? 0 : first);
    setOpen(true);
  };

  const check = () => {
    const r = item.check();
    if (r.ok) {
      playSfx("win");
      confetti(30);
      const k = idx % total;
      if (!solvedList.includes(k)) {
        const next = [...solvedList, k];
        setSolvedList(next);
        writeSolved(lab, next);
      }
      setMood("cheer");
      setMsg("ถูกต้อง! กดข้อถัดไปได้เลย");
    } else {
      playSfx("wrong");
      setMood("oops");
      setMsg(r.hint);
    }
  };

  const next = () => {
    setIdx((i) => i + 1);
    setMood("happy");
    setMsg("");
  };

  if (!open) {
    return (
      <div className="challenge-box">
        <button type="button" className="btn btn-amber" onClick={openChallenge}>
          <Gamepad2 className="ic" /> {title}
        </button>
      </div>
    );
  }

  return (
    <div className="challenge-box open">
      <Mascot mood={mood} size={52} />
      <div className="challenge-body">
        <div className="challenge-title">
          ท้าทาย #{(idx % total) + 1}/{total} · ทำถูกแล้ว {score}/{total}
          {alreadySolved && <span title="เคยทำถูกแล้ว"> ✓</span>}
        </div>
        <div>{item.text}</div>
        {msg && <div className="challenge-msg" role="status">{msg}</div>}
      </div>
      <div className="challenge-actions">
        <button type="button" className="btn btn-green" onClick={check}>ตรวจ</button>
        <button type="button" className="btn btn-slate" onClick={next}>ข้อถัดไป</button>
      </div>
    </div>
  );
}
