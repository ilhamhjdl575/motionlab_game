"use client";

import { FrictionChallenge } from "@/app/components/FrictionChallenge";
import React from "react";
import { MoveRight, RotateCcw, Timer } from "lucide-react";
import {
  MAX_FORCE,
  SURFACES,
  SurfaceKey,
  resetFriction,
  setFrictionForce,
  setFrictionMass,
  setFrictionSurface,
} from "@/app/lib/friction";

interface FrictionLabProps {
  isActive: boolean;
}

const MASS_OPTIONS = [5, 10, 20] as const;
const SURFACE_KEYS: SurfaceKey[] = ["ice", "wood", "sand"];

export function FrictionLab({ isActive }: FrictionLabProps) {
  return (
    <section
      id="tab-panel-3"
      className={`tab-panel${isActive ? " active" : ""}`}
    >
      <div className="grid-4">
        <div className="card telemetry-item">
          <div className="lbl">แรงผลัก (F)</div>
          <div id="fr-applied-val" className="num" style={{ color: "#2563eb" }}>
            0 <span className="unit">N</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">แรงเสียดทาน (f)</div>
          <div id="fr-fric-val" className="num" style={{ color: "#dc2626" }}>
            0.0 <span className="unit">N</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">แรงกดตั้งฉาก (N = mg)</div>
          <div id="fr-normal-val" className="num" style={{ color: "#16a34a" }}>
            100 <span className="unit">N</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">ความเร็ว / ความเร่ง</div>
          <div id="fr-vel-val" className="num" style={{ color: "#0284c7" }}>
            0.0 <span className="unit">m/s</span>
          </div>
          <div id="fr-acc-val" style={{ fontSize: "0.8rem", fontWeight: 700, color: "#7e22ce" }}>
            0.00 <span className="unit">m/s²</span>
          </div>
        </div>
      </div>

      <div className="canvas-card">
        <div className="canvas-stage">
          <canvas id="frictionCanvas"></canvas>
        </div>
        <div className="control-bar">
          <div className="sim-controls-left" style={{ flexWrap: "wrap", gap: "10px" }}>
            <label
              style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "0.85rem" }}
            >
              <MoveRight className="ic" /> แรงผลัก:
              <input
                id="fr-force-input"
                type="range"
                min={0}
                max={MAX_FORCE}
                step={5}
                defaultValue={0}
                onChange={(e) => setFrictionForce(Number(e.target.value))}
                style={{ width: "200px" }}
              />
              <span id="fr-force-label" style={{ minWidth: "52px", color: "#2563eb" }}>
                0 N
              </span>
            </label>
            <button type="button" className="sim-toggle-btn" onClick={resetFriction}>
              <RotateCcw className="ic" /> รีเซ็ต
            </button>
            <span
              className="puzzle-only"
              style={{ fontWeight: 800, color: "#7c3aed", fontSize: "0.85rem" }}
            >
              <Timer className="ic" /> <span id="fr-timer">0.0 s</span>
            </span>
          </div>
          <span
            id="fr-status-text"
            style={{ fontSize: "0.83rem", fontWeight: 600, color: "#0369a1" }}
          >
            กล่องหยุดนิ่ง — เลื่อนแถบแรงผลักเพื่อออกแรงดันกล่อง
          </span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            เลือกพื้นผิว (ผิวสัมผัสหยาบ → μ มาก):
          </div>
          <div className="grid-3-keep guided-lock">
            {SURFACE_KEYS.map((key) => (
              <button
                key={key}
                id={`fr-surf-${key}`}
                className={`mass-btn${key === "wood" ? " active" : ""}`}
                onClick={() => setFrictionSurface(key)}
              >
                {SURFACES[key].label}
                <br />
                <span style={{ fontSize: "0.8rem" }}>
                  μs {SURFACES[key].mus} / μk {SURFACES[key].muk}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            เลือกมวลกล่อง (มวลมาก → แรงกดตั้งฉาก N มาก):
          </div>
          <div className="grid-3-keep guided-lock">
            {MASS_OPTIONS.map((m) => (
              <button
                key={m}
                id={`fr-mass-btn-${m}`}
                className={`mass-btn${m === 10 ? " active" : ""}`}
                onClick={() => setFrictionMass(m)}
              >
                <span style={{ fontSize: "1rem" }}>{m} kg</span>
              </button>
            ))}
          </div>
          <div
            id="fr-factor-text"
            style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "8px" }}
          ></div>
        </div>
      </div>

      <div className="grid-3">
        <div id="fr-static-card" className="law-card">
          <div className="law-card-top">
            <span className="law-tag">แรงเสียดทานสถิต (f_s)</span>
            <span id="fr-static-pill" className="law-status-pill">
              ○ ยังไม่ได้ออกแรง
            </span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>
            f_s = F เมื่อ F ≤ f_s,max = μs·N
          </div>
          <div id="fr-static-text" className="law-desc">
            ยังไม่ออกแรง: f_s = 0 N ลองเลื่อนแถบแรงผลักเพิ่มทีละน้อย
          </div>
        </div>

        <div id="fr-kinetic-card" className="law-card">
          <div className="law-card-top">
            <span className="law-tag">แรงเสียดทานจลน์ (f_k)</span>
            <span id="fr-kinetic-pill" className="law-status-pill">
              ○ รอให้กล่องเคลื่อนที่
            </span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>
            f_k = μk·N
          </div>
          <div id="fr-kinetic-text" className="law-desc">
            เกิดเมื่อกล่องกำลังไถล และมักน้อยกว่า f_s,max
          </div>
        </div>

        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">ปัจจัยที่มีผล</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>
            ผิวสัมผัส (μ) และแรงกดตั้งฉาก (N)
          </div>
          <div className="law-desc">
            พื้นหยาบมากหรือวัตถุหนักมาก แรงเสียดทานยิ่งมาก
            ส่วนความเร็วและพื้นที่สัมผัสไม่ทำให้ค่าแรงเสียดทานเปลี่ยน
          </div>
        </div>
      </div>
      <FrictionChallenge />
    </section>
  );
}
