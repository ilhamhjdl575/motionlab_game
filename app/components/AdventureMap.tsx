"use client";

import React from "react";
import Link from "next/link";
import { Crown, Lock, Medal, Star } from "lucide-react";
import { STAGES, type StageId } from "@/app/lib/stages";
import type { BossId } from "@/app/lib/bossStore";
import { Mascot } from "@/app/components/Mascot";

export interface MapNode {
  id: StageId;
  unlocked: boolean;
  completed: boolean;
  done: number;
  total: number;
  stars: number;
  maxStars: number;
}

/** แผนที่โลกเกม: เส้นทางผจญภัย "เมืองแห่งแรงในชีวิตประจำวัน" เชื่อม 6 โซน + ปราสาทบอสรวม */
export function AdventureMap({
  nodes,
  defeated = [],
  finalUnlocked = false,
  finalDefeated = false,
}: {
  nodes: MapNode[];
  defeated?: BossId[];
  finalUnlocked?: boolean;
  finalDefeated?: boolean;
}) {
  const current =
    nodes.find((n) => n.unlocked && !n.completed)?.id ??
    (finalUnlocked && !finalDefeated ? "final" : undefined);

  return (
    <section className="overworld-map-wrap" aria-label="แผนที่เมืองแห่งแรงในชีวิตประจำวัน">
      <div className="overworld-map-head">
        <div className="overworld-map-title">
          <span className="overworld-map-badge">WORLD MAP</span>
          <span>แผนที่เมืองแห่งแรงในชีวิตประจำวัน</span>
        </div>
        <span className="overworld-map-hint">คลิกโซนที่ปลดล็อกเพื่อเข้าลุยด่านย่อย</span>
      </div>

      <nav className="overworld-track" aria-label="เส้นทางผจญภัย 6 โซน">
        {nodes.map((n, i) => {
          const info = STAGES.find((s) => s.id === n.id)!;
          const state = n.completed ? "done" : n.unlocked ? "open" : "locked";
          const isCurrent = current === n.id;
          const bossCleared = defeated.includes(String(n.id) as BossId);
          // ทำเส้นทางโค้งขึ้น-ลงเล็กน้อยเหมือนแผนที่เกม
          const offsetClass = i % 2 === 1 ? " is-low" : " is-high";

          const content = (
            <div className={`ow-node-col${offsetClass}`}>
              <div className="ow-node-stage">
                {isCurrent && (
                  <div className="ow-mascot-pin" aria-hidden="true">
                    <Mascot mood="happy" size={34} />
                    <span className="ow-here-tag">ลุยต่อ!</span>
                  </div>
                )}
                <span
                  className={`ow-circle ${state}${isCurrent ? " current" : ""}`}
                  style={
                    n.unlocked
                      ? ({ "--node-accent": info.theme.primary, "--node-dark": info.theme.dark } as React.CSSProperties)
                      : undefined
                  }
                >
                  {n.completed ? (
                    <Medal className="ic" />
                  ) : n.unlocked ? (
                    <span className="ow-emoji">{info.icon}</span>
                  ) : (
                    <Lock className="ic" />
                  )}
                  <span className="ow-num">{n.id}</span>
                  {bossCleared && (
                    <span className="ow-boss-medal" title="ปราบบอสประจำโซนแล้ว">
                      🏅
                    </span>
                  )}
                </span>
              </div>
              <span className="ow-zone-name">{info.worldName}</span>
              <span className="ow-zone-meta">
                {n.unlocked ? (
                  <>
                    <Star className="ic ow-star-ic" /> {n.stars}/{n.maxStars}
                  </>
                ) : (
                  "ล็อกอยู่"
                )}
              </span>
            </div>
          );

          return (
            <div className="ow-step" key={n.id}>
              {i > 0 && (
                <span
                  className={`ow-path${nodes[i - 1].completed ? " lit" : ""}${i % 2 === 1 ? " slope-down" : " slope-up"}`}
                  aria-hidden="true"
                />
              )}
              {n.unlocked ? (
                <Link href={info.href} className="ow-stop" title={`${info.shortLabel}: ${info.worldName}`}>
                  {content}
                </Link>
              ) : (
                <span className="ow-stop locked" title={`ผ่านโซน ${n.id - 1} เพื่อปลดล็อก`}>
                  {content}
                </span>
              )}
            </div>
          );
        })}

        {/* ปราสาทบอสรวมปลายทาง */}
        <div className="ow-step">
          <span
            className={`ow-path${finalUnlocked ? " lit" : ""} slope-up`}
            aria-hidden="true"
          />
          {finalUnlocked ? (
            <Link href="/boss/final" className="ow-stop" title="ปราสาทราชาห้องทดลอง (บอสรวม)">
              <div className="ow-node-col is-high">
                <div className="ow-node-stage">
                  {current === "final" && (
                    <div className="ow-mascot-pin" aria-hidden="true">
                      <Mascot mood="cheer" size={34} />
                      <span className="ow-here-tag">บอสใหญ่!</span>
                    </div>
                  )}
                  <span className={`ow-circle boss ${finalDefeated ? "done" : "open"}${current === "final" ? " current" : ""}`}>
                    <Crown className="ic" />
                  </span>
                </div>
                <span className="ow-zone-name">ปราสาทบอสรวม</span>
                <span className="ow-zone-meta">{finalDefeated ? "พิชิตแล้ว 👑" : "พร้อมท้า!"}</span>
              </div>
            </Link>
          ) : (
            <span className="ow-stop locked" title="ปราบบอสครบทั้ง 6 โซนเพื่อเปิด">
              <div className="ow-node-col is-high">
                <div className="ow-node-stage">
                  <span className="ow-circle boss locked">
                    <Lock className="ic" />
                  </span>
                </div>
                <span className="ow-zone-name">ปราสาทบอสรวม</span>
                <span className="ow-zone-meta">
                  {defeated.filter((d) => d !== "final").length}/6 เหรียญบอส
                </span>
              </div>
            </span>
          )}
        </div>
      </nav>
    </section>
  );
}
