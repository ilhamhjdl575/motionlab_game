"use client";

import { WorkChallenge } from "@/app/components/WorkChallenge";
import React from "react";
import { Dumbbell, Pause, RotateCcw, Timer } from "lucide-react";
import {
  MASSES,
  MAX_WORK_FORCE,
  MODES,
  TARGETS,
  WorkMode,
  resetWorkAll,
  setWorkForce,
  setWorkMass,
  setWorkMode,
  setWorkTarget,
  startWorkRun,
} from "@/app/lib/work";

const MODE_KEYS = Object.keys(MODES) as WorkMode[];

export function WorkLab({ isActive }: { isActive: boolean }) {
  return (
    <section className={`tab-panel${isActive ? " active" : ""}`}>
      <div className="grid-3">
        <div className="card telemetry-item">
          <div className="lbl">แรงที่ออก (F)</div>
          <div id="wk-force-val" className="num" style={{ color: "#2563eb" }}>
            20 <span className="unit">N</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">ระยะทางที่เคลื่อนที่ (s)</div>
          <div id="wk-dist-val" className="num" style={{ color: "#dc2626" }}>
            0.0 <span className="unit">m</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">งานที่ทำ (W)</div>
          <div id="wk-work-val" className="num" style={{ color: "#16a34a" }}>
            0 <span className="unit">J</span>
          </div>
        </div>
      </div>

      <div className="canvas-card">
        <div className="canvas-stage">
          <canvas id="workCanvas"></canvas>
        </div>
        <div className="control-bar">
          <div className="sim-controls-left" style={{ flexWrap: "wrap", gap: "10px" }}>
            <button type="button" className="btn btn-green" onClick={startWorkRun}>
              ▶ เริ่ม
            </button>
            <button type="button" className="sim-toggle-btn" onClick={resetWorkAll}>
              <RotateCcw className="ic" /> รีเซ็ต
            </button>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "0.85rem" }}>
              <Dumbbell className="ic" /> แรง:
              <input
                id="wk-force-input"
                type="range"
                min={10}
                max={MAX_WORK_FORCE}
                step={10}
                defaultValue={20}
                onChange={(e) => setWorkForce(Number(e.target.value))}
                style={{ width: "150px" }}
              />
              <span id="wk-force-label" style={{ minWidth: "52px", color: "#2563eb" }}>
                20 N
              </span>
            </label>
            <span
              className="puzzle-only"
              style={{ fontWeight: 800, color: "#7c3aed", fontSize: "0.85rem" }}
            >
              <Timer className="ic" /> <span id="wk-timer">0.0 s</span>
            </span>
          </div>
          <span id="wk-status-text" style={{ fontSize: "0.83rem", fontWeight: 600, color: "#475569" }}>
            <Pause className="ic" /> ตั้งค่าแล้วกด &quot;เริ่ม&quot; เพื่อดูงานที่เกิดขึ้น
          </span>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            รูปแบบการออกแรง:
          </div>
          <div className="grid-3-keep guided-lock">
            {MODE_KEYS.map((k) => (
              <button
                key={k}
                id={`wk-mode-${k}`}
                className={`mass-btn${k === "push" ? " active" : ""}`}
                onClick={() => setWorkMode(k)}
              >
                {MODES[k].icon}
                <br />
                <span style={{ fontSize: "0.78rem" }}>{MODES[k].label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            ระยะทางเป้าหมาย (m):
          </div>
          <div className="grid-3-keep" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            {TARGETS.map((t) => (
              <button
                key={t}
                id={`wk-target-${t}`}
                className={`mass-btn${t === 2 ? " active" : ""}`}
                onClick={() => setWorkTarget(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            มวลกล่อง (ใช้ตอนยก, F = mg):
          </div>
          <div className="grid-3-keep guided-lock">
            {MASSES.map((m) => (
              <button
                key={m}
                id={`wk-mass-${m}`}
                className={`mass-btn${m === 5 ? " active" : ""}`}
                onClick={() => setWorkMass(m)}
              >
                {m} kg
              </button>
            ))}
          </div>
          <div id="wk-info-text" style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "8px" }}></div>
        </div>
      </div>

      <div className="grid-3">
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">งาน</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>W = F × s</div>
          <div className="law-desc">งาน (J) = แรงในแนวการเคลื่อนที่ (N) × ระยะทางที่เคลื่อนที่ตามแนวแรง (m)</div>
        </div>
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">แรงตั้งฉากกับการเคลื่อนที่</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>W = 0</div>
          <div className="law-desc">ถือของเดินในแนวราบ แรงยกตั้งฉากกับการเคลื่อนที่ จึงไม่ทำงาน</div>
        </div>
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">การยกของ</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>W = mg × h</div>
          <div className="law-desc">ยกวัตถุขึ้นด้วยความเร็วคงที่ แรงยก = น้ำหนัก (mg) และ s คือความสูงที่ยก</div>
        </div>
      </div>
      <WorkChallenge />
    </section>
  );
}
