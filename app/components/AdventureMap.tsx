"use client";

import React from "react";
import { Crown, Lock, Medal, Star } from "lucide-react";
import { STAGES, type StageId } from "@/app/lib/stages";
import type { BossId } from "@/app/lib/bossStore";
import { Mascot } from "@/app/components/Mascot";

export type WorldSelectTarget = StageId | "final";

export interface MapNode {
  id: StageId;
  unlocked: boolean;
  completed: boolean;
  done: number;
  total: number;
  stars: number;
  maxStars: number;
}

/** แผนที่เมืองแห่งแรงในชีวิตประจำวัน (คลิกเลือกโซนเพื่อดูรายละเอียดและเข้าเล่นด้านล่าง) */
export function AdventureMap({
  nodes,
  defeated = [],
  finalUnlocked = false,
  finalDefeated = false,
  selected,
  onSelect,
}: {
  nodes: MapNode[];
  defeated?: BossId[];
  finalUnlocked?: boolean;
  finalDefeated?: boolean;
  selected: WorldSelectTarget;
  onSelect: (target: WorldSelectTarget) => void;
}) {
  const current: WorldSelectTarget | undefined =
    nodes.find((n) => n.unlocked && !n.completed)?.id ??
    (finalUnlocked && !finalDefeated ? "final" : undefined);

  return (
    <section className="overworld-map-wrap" aria-label="แผนที่เมืองแห่งแรงในชีวิตประจำวัน">
      <div className="overworld-map-head">
        <div className="overworld-map-title">
          <span className="overworld-map-badge">WORLD MAP</span>
          <span>แผนที่เมืองแห่งแรงในชีวิตประจำวัน</span>
        </div>
        <span className="overworld-map-hint">คลิกแต่ละโซนเพื่อดูสถานการณ์จริงและเข้าลุยด่าน</span>
      </div>

      <nav className="overworld-track" aria-label="เส้นทางผจญภัย 6 โซนและบอสรวม">
        {nodes.map((n, i) => {
          const info = STAGES.find((s) => s.id === n.id)!;
          const state = n.completed ? "done" : n.unlocked ? "open" : "locked";
          const isCurrent = current === n.id;
          const isSelected = selected === n.id;
          const bossCleared = defeated.includes(String(n.id) as BossId);
          const offsetClass = i % 2 === 1 ? " is-low" : " is-high";

          return (
            <div className="ow-step" key={n.id}>
              {i > 0 && (
                <span
                  className={`ow-path${nodes[i - 1].completed ? " lit" : ""}${i % 2 === 1 ? " slope-down" : " slope-up"}`}
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                onClick={() => onSelect(n.id)}
                className={`ow-stop ow-stop-btn${!n.unlocked ? " locked" : ""}${isSelected ? " selected" : ""}`}
                aria-pressed={isSelected}
                title={`${info.shortLabel}: ${info.worldName}`}
              >
                <div className={`ow-node-col${offsetClass}`}>
                  <div className="ow-node-stage">
                    {isCurrent && (
                      <div className="ow-mascot-pin" aria-hidden="true">
                        <Mascot mood="happy" size={34} />
                        <span className="ow-here-tag">ลุยต่อ!</span>
                      </div>
                    )}
                    <span
                      className={`ow-circle ${state}${isCurrent ? " current" : ""}${isSelected ? " is-selected" : ""}`}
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
              </button>
            </div>
          );
        })}

        {/* ปราสาทบอสรวมปลายทาง */}
        <div className="ow-step">
          <span
            className={`ow-path${finalUnlocked ? " lit" : ""} slope-up`}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => onSelect("final")}
            className={`ow-stop ow-stop-btn${!finalUnlocked ? " locked" : ""}${selected === "final" ? " selected" : ""}`}
            aria-pressed={selected === "final"}
            title="ปราสาทราชาห้องทดลอง (บอสรวม)"
          >
            <div className="ow-node-col is-high">
              <div className="ow-node-stage">
                {current === "final" && (
                  <div className="ow-mascot-pin" aria-hidden="true">
                    <Mascot mood="cheer" size={34} />
                    <span className="ow-here-tag">บอสใหญ่!</span>
                  </div>
                )}
                <span
                  className={`ow-circle boss ${finalDefeated ? "done" : finalUnlocked ? "open" : "locked"}${
                    current === "final" ? " current" : ""
                  }${selected === "final" ? " is-selected" : ""}`}
                >
                  {finalUnlocked ? <Crown className="ic" /> : <Lock className="ic" />}
                </span>
              </div>
              <span className="ow-zone-name">ปราสาทบอสรวม</span>
              <span className="ow-zone-meta">
                {finalDefeated
                  ? "พิชิตแล้ว 👑"
                  : finalUnlocked
                  ? "พร้อมท้า!"
                  : `${defeated.filter((d) => d !== "final").length}/6 เหรียญบอส`}
              </span>
            </div>
          </button>
        </div>
      </nav>
    </section>
  );
}
