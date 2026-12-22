"use client";

import { MomentsChallenge } from "@/app/components/MomentsChallenge";
import React from "react";
import { RotateCcw, Timer } from "lucide-react";
import {
  FORCES,
  MAX_DIST_CM,
  MIN_DIST_CM,
  Side,
  resetMomentsAll,
  setMomentDist,
  setMomentForce,
} from "@/app/lib/moments";

const SIDES: { side: Side; label: string; color: string; fDefault: number; dDefault: number; lock: string }[] = [
  { side: "l", label: "ฝั่งซ้าย (ทวนเข็ม)", color: "#dc2626", fDefault: 10, dDefault: 30, lock: "" },
  { side: "r", label: "ฝั่งขวา (ตามเข็ม)", color: "#2563eb", fDefault: 20, dDefault: 30, lock: " guided-lock" },
];

export function MomentsLab({ isActive }: { isActive: boolean }) {
  return (
    <section className={`tab-panel${isActive ? " active" : ""}`}>
      <div className="grid-3">
        <div className="card telemetry-item">
          <div className="lbl">โมเมนต์ซ้าย (F × d)</div>
          <div id="mo-ml-val" className="num" style={{ color: "#dc2626" }}>
            0.00 <span className="unit">N·m</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">โมเมนต์ขวา (F × d)</div>
          <div id="mo-mr-val" className="num" style={{ color: "#2563eb" }}>
            0.00 <span className="unit">N·m</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">ผลต่างโมเมนต์</div>
          <div id="mo-net-val" className="num" style={{ color: "#7e22ce" }}>
            0.00 <span className="unit">N·m</span>
          </div>
        </div>
      </div>

      <div className="canvas-card">
        <div className="canvas-stage">
          <canvas id="momentsCanvas"></canvas>
        </div>
        <div className="control-bar">
          <div className="sim-controls-left" style={{ flexWrap: "wrap", gap: "10px" }}>
            <button type="button" className="sim-toggle-btn" onClick={resetMomentsAll}>
              <RotateCcw className="ic" /> รีเซ็ต
            </button>
            <span
              className="puzzle-only"
              style={{ fontWeight: 800, color: "#7c3aed", fontSize: "0.85rem" }}
            >
              <Timer className="ic" /> <span id="mo-timer">0.0 s</span>
            </span>
          </div>
          <span id="mo-status-text" style={{ fontSize: "0.83rem", fontWeight: 600, color: "#475569" }}>
            ปรับแรงและระยะห่างจากจุดหมุนของแต่ละฝั่ง
          </span>
        </div>
      </div>

      <div className="grid-2">
        {SIDES.map((s) => (
          <div key={s.side} className={`card${s.lock}`}>
            <div style={{ fontSize: "0.85rem", fontWeight: 800, color: s.color, marginBottom: "8px" }}>
              {s.label}
            </div>
            <div style={{ fontSize: "0.74rem", fontWeight: 600, color: "#64748b", marginBottom: "6px" }}>
              แรง (N):
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
              {FORCES.map((f) => (
                <button
                  key={f}
                  id={`mo-f${s.side}-${f}`}
                  className={`sim-pill-btn${f === s.fDefault ? " active" : ""}`}
                  onClick={() => setMomentForce(s.side, f)}
                >
                  {f}
                </button>
              ))}
            </div>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "0.82rem" }}>
              ระยะจากจุดหมุน:
              <input
                id={`mo-d${s.side}-input`}
                type="range"
                min={MIN_DIST_CM}
                max={MAX_DIST_CM}
                step={5}
                defaultValue={s.dDefault}
                onChange={(e) => setMomentDist(s.side, Number(e.target.value))}
                style={{ flex: 1 }}
              />
              <span id={`mo-d${s.side}-label`} style={{ minWidth: "58px", color: s.color }}>
                {(s.dDefault / 100).toFixed(2)} m
              </span>
            </label>
          </div>
        ))}
      </div>
      <div id="mo-info-text" style={{ fontSize: "0.76rem", color: "#64748b", margin: "-4px 4px 8px" }}></div>

      <div className="grid-3">
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">โมเมนต์ของแรง</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>M = F × d</div>
          <div className="law-desc">d คือระยะตั้งฉากจากจุดหมุนถึงแนวแรง ยิ่งไกลจุดหมุนยิ่งหมุนได้ง่าย</div>
        </div>
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">สมดุลต่อการหมุน</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>ΣM ทวนเข็ม = ΣM ตามเข็ม</div>
          <div className="law-desc">คานไม่หมุนเมื่อผลรวมโมเมนต์ทวนเข็มเท่ากับผลรวมโมเมนต์ตามเข็ม</div>
        </div>
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">หลักการของคาน</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>F₁ × d₁ = F₂ × d₂</div>
          <div className="law-desc">ออกแรงน้อยได้ ถ้าวางแรงให้ไกลจากจุดหมุนมากขึ้น</div>
        </div>
      </div>
      <MomentsChallenge />
    </section>
  );
}
