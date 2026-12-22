"use client";

import Link from "next/link";
import { Lock, Medal } from "lucide-react";
import { STAGES } from "@/app/lib/stages";
import type { BossId } from "@/app/lib/bossStore";

export interface MapNode {
  id: number;
  unlocked: boolean;
  completed: boolean;
  done: number;
  total: number;
}

/** แผนที่ผจญภัย: เส้นทางเชื่อม 6 หัวข้อ ปลดล็อกแล้วสว่าง ผ่านแล้วได้เหรียญ */
export function AdventureMap({ nodes, defeated = [] }: { nodes: MapNode[]; defeated?: BossId[] }) {
  const current = nodes.find((n) => n.unlocked && !n.completed)?.id;
  return (
    <nav className="adv-map" aria-label="แผนที่ผจญภัย">
      {nodes.map((n, i) => {
        const info = STAGES.find((s) => s.id === n.id)!;
        const state = n.completed ? "done" : n.unlocked ? "open" : "locked";
        const inner = (
          <>
            <span className={`adv-node ${state}${current === n.id ? " current" : ""}`}>
              {n.completed ? <Medal className="ic" /> : n.unlocked ? <span>{info.icon}</span> : <Lock className="ic" />}
            </span>
            <span className="adv-label">หัวข้อ {n.id}</span>
            <span className="adv-sub">{n.done}/{n.total}{defeated.includes(String(n.id) as BossId) ? " 🏅" : ""}</span>
          </>
        );
        return (
          <div className="adv-step" key={n.id}>
            {i > 0 && <span className={`adv-link${nodes[i - 1].completed ? " lit" : ""}`} />}
            {n.unlocked ? (
              <Link href={info.href} className="adv-stop" title={info.title}>{inner}</Link>
            ) : (
              <span className="adv-stop" title="ยังไม่ปลดล็อก">{inner}</span>
            )}
          </div>
        );
      })}
    </nav>
  );
}
