"use client";

import { BuoyancyChallenge } from "@/app/components/BuoyancyChallenge";
import React from "react";
import { ArrowDownToLine, Pause, RotateCcw, Ruler, Timer } from "lucide-react";
import {
  LIQUIDS,
  LiquidKey,
  MATERIALS,
  MAX_PROBE_CM,
  MaterialKey,
  VOLUMES,
  dropObject,
  resetBuoyancyAll,
  setBuoyancyLiquid,
  setBuoyancyMaterial,
  setBuoyancyVolume,
  setProbeDepth,
} from "@/app/lib/buoyancy";

const MATERIAL_KEYS = Object.keys(MATERIALS) as MaterialKey[];
const LIQUID_KEYS = Object.keys(LIQUIDS) as LiquidKey[];

export function BuoyancyLab({ isActive }: { isActive: boolean }) {
  return (
    <section className={`tab-panel${isActive ? " active" : ""}`}>
      <div className="grid-4">
        <div className="card telemetry-item">
          <div className="lbl">น้ำหนักวัตถุ (W)</div>
          <div id="bu-weight-val" className="num" style={{ color: "#dc2626" }}>
            0.00 <span className="unit">N</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">แรงพยุง (B)</div>
          <div id="bu-buoy-val" className="num" style={{ color: "#16a34a" }}>
            0.00 <span className="unit">N</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">ความดันที่หัววัด (P)</div>
          <div id="bu-pressure-val" className="num" style={{ color: "#2563eb" }}>
            0 <span className="unit">Pa</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">ρ วัตถุ / ρ ของเหลว</div>
          <div id="bu-dens-val" className="num" style={{ color: "#7e22ce", fontSize: "1.2rem" }}>
            600 / 1000 <span className="unit">kg/m³</span>
          </div>
        </div>
      </div>

      <div className="canvas-card">
        <div className="canvas-stage">
          <canvas id="buoyancyCanvas"></canvas>
        </div>
        <div className="control-bar">
          <div className="sim-controls-left" style={{ flexWrap: "wrap", gap: "10px" }}>
            <button type="button" className="btn btn-green" onClick={() => dropObject(true)}>
              <ArrowDownToLine className="ic" /> ปล่อยวัตถุ
            </button>
            <button type="button" className="sim-toggle-btn" onClick={resetBuoyancyAll}>
              <RotateCcw className="ic" /> รีเซ็ต
            </button>
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 700, fontSize: "0.85rem" }}>
              <Ruler className="ic" /> ความลึกหัววัด:
              <input
                id="bu-probe-input"
                type="range"
                min={0}
                max={MAX_PROBE_CM}
                step={1}
                defaultValue={0}
                onChange={(e) => setProbeDepth(Number(e.target.value))}
                style={{ width: "160px" }}
              />
              <span id="bu-probe-label" style={{ minWidth: "48px", color: "#dc2626" }}>
                0 cm
              </span>
            </label>
            <span
              className="puzzle-only"
              style={{ fontWeight: 800, color: "#7c3aed", fontSize: "0.85rem" }}
            >
              <Timer className="ic" /> <span id="bu-timer">0.0 s</span>
            </span>
          </div>
          <span id="bu-status-text" style={{ fontSize: "0.83rem", fontWeight: 600, color: "#475569" }}>
            <Pause className="ic" /> ยังไม่ปล่อยวัตถุ
          </span>
        </div>
      </div>

      <div className="grid-3">
        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            เลือกวัตถุ (ความหนาแน่น):
          </div>
          <div className="grid-3-keep guided-lock" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
            {MATERIAL_KEYS.map((k) => (
              <button
                key={k}
                id={`bu-mat-${k}`}
                className={`mass-btn${k === "wood" ? " active" : ""}`}
                onClick={() => setBuoyancyMaterial(k)}
              >
                {MATERIALS[k].label}
                <br />
                <span style={{ fontSize: "0.8rem" }}>{MATERIALS[k].rho} g/cm³</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            เลือกของเหลว:
          </div>
          <div className="grid-3-keep guided-lock">
            {LIQUID_KEYS.map((k) => (
              <button
                key={k}
                id={`bu-liq-${k}`}
                className={`mass-btn${k === "water" ? " active" : ""}`}
                onClick={() => setBuoyancyLiquid(k)}
              >
                {LIQUIDS[k].label}
                <br />
                <span style={{ fontSize: "0.8rem" }}>{LIQUIDS[k].rho} g/cm³</span>
              </button>
            ))}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: "0.78rem", fontWeight: 600, color: "#64748b", marginBottom: "10px" }}>
            ปริมาตรวัตถุ:
          </div>
          <div className="grid-3-keep guided-lock">
            {VOLUMES.map((v) => (
              <button
                key={v}
                id={`bu-vol-${v}`}
                className={`mass-btn${v === 200 ? " active" : ""}`}
                onClick={() => setBuoyancyVolume(v)}
              >
                {v} cm³
              </button>
            ))}
          </div>
          <div id="bu-info-text" style={{ fontSize: "0.72rem", color: "#64748b", marginTop: "8px" }}></div>
        </div>
      </div>

      <div className="grid-3">
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">ความดันในของเหลว</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>P = ρ × g × h</div>
          <div className="law-desc">ยิ่งลึกยิ่งมีความดันมาก และของเหลวที่หนาแน่นกว่าให้ความดันมากกว่าที่ความลึกเท่ากัน</div>
        </div>
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">แรงพยุง</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>B = ρของเหลว × g × V_จม</div>
          <div className="law-desc">แรงพยุงเท่ากับน้ำหนักของของเหลวที่วัตถุแทนที่ (หลักของอาร์คิมีดีส)</div>
        </div>
        <div className="law-card">
          <div className="law-card-top">
            <span className="law-tag">ลอย–จม</span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>ρวัตถุ &lt; ρของเหลว → ลอย</div>
          <div className="law-desc">ρวัตถุ &gt; ρของเหลว จม | ρวัตถุ = ρของเหลว ลอยนิ่งกลางของเหลว</div>
        </div>
      </div>
      <BuoyancyChallenge />
    </section>
  );
}
