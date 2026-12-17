"use client";

import React from "react";
import {
  setSpaceMass,
  setSpaceForce,
  toggleSpaceDots,
  toggleSpaceGraph,
  stopSpacecraft,
  setSpacePushDir,
  releaseSpacePushDir,
} from "@/app/lib/spaceLab";

interface SpaceLabProps {
  isActive: boolean;
}

const FORCE_OPTIONS = [10, 20, 40] as const;

const MASS_OPTIONS = [
  { mass: 1, label: "เบา" },
  { mass: 2, label: "ปานกลาง" },
  { mass: 4, label: "หนัก" },
];

export function SpaceLab({ isActive }: SpaceLabProps) {
  return (
    <section
      id="tab-panel-3"
      className={`tab-panel${isActive ? " active" : ""}`}
    >
      <div className="grid-4">
        <div className="card telemetry-item">
          <div className="lbl">แรงผลักสุทธิ (F)</div>
          <div id="pg-force-val" className="num" style={{ color: "#ea580c" }}>
            0 <span className="unit">N</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">มวลของยาน (m)</div>
          <div id="pg-mass-val" className="num" style={{ color: "#4f46e5" }}>
            1 <span className="unit">kg</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">ความเร่ง (a = F / m)</div>
          <div id="pg-acc-val" className="num" style={{ color: "#7e22ce" }}>
            0.0 <span className="unit">m/s²</span>
          </div>
        </div>
        <div className="card telemetry-item">
          <div className="lbl">
            ความเร็ว (<span className="vec">v</span>)
          </div>
          <div id="pg-vel-val" className="num" style={{ color: "#0284c7" }}>
            0.0 <span className="unit">m/s</span>
          </div>
        </div>
      </div>

      <div className="canvas-card" style={{ border: "2px solid #334155" }}>
        <div className="canvas-stage space-stage">
          <canvas id="spaceCanvas"></canvas>
        </div>
        <div id="pg-graph-wrap" className="space-graph-wrap">
          <div className="space-graph-header">
            <span>📈 กราฟความเร็ว-เวลา (v–t) แบบสด</span>
            <span className="space-graph-legend">
              <span style={{ color: "#34d399" }}>
                ━ เส้นนอน = เร็วคงที่ (กฎข้อ 1)
              </span>
              <span style={{ color: "#fb923c" }}>
                ╱ เส้นเฉียง = เร่ง (กฎข้อ 2)
              </span>
              <span style={{ color: "#fb7185" }}>╲ สวนทาง = ช้าลง</span>
            </span>
          </div>
          <div className="space-graph-stage">
            <canvas id="spaceGraphCanvas"></canvas>
          </div>
        </div>
        <div className="control-bar" style={{ borderTop: "1px solid #334155" }}>
          <div className="sim-controls-left">
            <div
              className="sim-pill-group"
              role="group"
              aria-label="เลือกแรงไอพ่น"
            >
              <span className="sim-pill-label">🔥 แรงไอพ่น:</span>
              {FORCE_OPTIONS.map((f) => (
                <button
                  key={f}
                  id={`pg-force-${f}`}
                  className={`sim-pill-btn${f === 20 ? " active" : ""}`}
                  onClick={() => setSpaceForce(f)}
                >
                  {f} N
                </button>
              ))}
            </div>
            <button
              id="pg-dots-btn"
              className="sim-toggle-btn active"
              onClick={toggleSpaceDots}
              title="แสดงรอยจุดตำแหน่งตามเวลา"
            >
              ● รอยจุดเวลา
            </button>
            <button
              id="pg-graph-btn"
              className="sim-toggle-btn active"
              onClick={toggleSpaceGraph}
              title="เปิด/ปิดกราฟความเร็ว-เวลา"
            >
              📈 กราฟ v–t
            </button>
          </div>
          <span
            id="pg-dynamic-text"
            style={{
              fontSize: "0.83rem",
              fontWeight: 600,
              color: "#7dd3fc",
            }}
          >
            🛑 ยานอวกาศหยุดนิ่ง (v = 0 m/s) — ลองกดปุ่ม
            &quot;ผลักไปทางขวา (▶)&quot; ค้างไว้แล้วปล่อยมือ!
          </span>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div
            id="pg-push-hint"
            style={{
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "#64748b",
              textAlign: "center",
              marginBottom: "10px",
            }}
          >
            กดปุ่มค้างไว้เพื่อจุดไอพ่นออกแรง 20 N
            (ปล่อยมือเมื่อต้องการหยุดออกแรง)
          </div>
          <div className="grid-3-keep">
            <button
              id="pg-push-left"
              type="button"
              className="hold-btn btn-blue"
              onMouseDown={(e) => {
                e.preventDefault();
                setSpacePushDir(-1);
              }}
              onMouseUp={(e) => {
                e.preventDefault();
                releaseSpacePushDir(-1);
              }}
              onMouseLeave={(e) => {
                e.preventDefault();
                releaseSpacePushDir(-1);
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                setSpacePushDir(-1);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                releaseSpacePushDir(-1);
              }}
              onTouchCancel={(e) => {
                e.preventDefault();
                releaseSpacePushDir(-1);
              }}
            >
              <span style={{ fontSize: "1.15rem" }}>◀ 🔥</span>
              <span>ผลักไปทางซ้าย (◀)</span>
            </button>
            <button
              type="button"
              className="hold-btn"
              style={{ background: "#e2e8f0", color: "#1e293b" }}
              onClick={stopSpacecraft}
            >
              <span style={{ fontSize: "1.15rem" }}>⏹</span>
              <span>หยุดยาน / รีเซ็ต</span>
            </button>
            <button
              id="pg-push-right"
              type="button"
              className="hold-btn btn-orange"
              onMouseDown={(e) => {
                e.preventDefault();
                setSpacePushDir(1);
              }}
              onMouseUp={(e) => {
                e.preventDefault();
                releaseSpacePushDir(1);
              }}
              onMouseLeave={(e) => {
                e.preventDefault();
                releaseSpacePushDir(1);
              }}
              onTouchStart={(e) => {
                e.preventDefault();
                setSpacePushDir(1);
              }}
              onTouchEnd={(e) => {
                e.preventDefault();
                releaseSpacePushDir(1);
              }}
              onTouchCancel={(e) => {
                e.preventDefault();
                releaseSpacePushDir(1);
              }}
            >
              <span style={{ fontSize: "1.15rem" }}>🔥 ▶</span>
              <span>ผลักไปทางขวา (▶)</span>
            </button>
          </div>
        </div>

        <div className="card">
          <div
            style={{
              fontSize: "0.78rem",
              fontWeight: 600,
              color: "#64748b",
              marginBottom: "10px",
            }}
          >
            เลือกมวลของยาน (ความเฉื่อย m):
          </div>
          <div className="grid-3-keep">
            {MASS_OPTIONS.map((opt) => (
              <button
                key={opt.mass}
                id={`mass-btn-${opt.mass}`}
                className={`mass-btn${opt.mass === 1 ? " active" : ""}`}
                onClick={() => setSpaceMass(opt.mass)}
              >
                {opt.label}
                <br />
                <span style={{ fontSize: "1rem" }}>{opt.mass} kg</span>
              </button>
            ))}
          </div>
          <div
            style={{ fontSize: "0.74rem", color: "#64748b", marginTop: "8px" }}
          >
            *สังเกตค่าความเร่ง a = F / m เมื่อเปลี่ยนมวลของยาน
          </div>
        </div>
      </div>

      <div className="grid-3">
        <div id="pg-law1-card" className="law-card active-green">
          <div className="law-card-top">
            <span className="law-tag">กฎข้อที่ 1 (ΣF = 0)</span>
            <span id="pg-law1-pill" className="law-status-pill">
              ● ทำงานอยู่
            </span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>
            กฎของความเฉื่อย
          </div>
          <div id="pg-law1-text" className="law-desc">
            ปล่อยมือแล้ว (F = 0 N): ยานรักษาสภาพการเคลื่อนที่เดิม
            (หยุดนิ่งหรือเคลื่อนที่ด้วยความเร็วคงที่)
          </div>
        </div>

        <div id="pg-law2-card" className="law-card">
          <div className="law-card-top">
            <span className="law-tag">กฎข้อที่ 2 (F = m × a)</span>
            <span id="pg-law2-pill" className="law-status-pill">
              ○ รอการกดผลัก
            </span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>
            กฎของความเร่ง
          </div>
          <div id="pg-law2-text" className="law-desc">
            a = F / m = 0 / 1 = 0.0 m/s² (มวลมากจะเร่งได้ช้ากว่ามวลเบา)
          </div>
        </div>

        <div id="pg-law3-card" className="law-card">
          <div className="law-card-top">
            <span className="law-tag">กฎข้อที่ 3 (F_กิริยา = -F_ปฏิกิริยา)</span>
            <span id="pg-law3-pill" className="law-status-pill">
              ○ รอจุดไอพ่น
            </span>
          </div>
          <div className="law-formula" style={{ fontSize: "0.9rem" }}>
            แรงกิริยา = แรงปฏิกิริยา
          </div>
          <div id="pg-law3-text" className="law-desc">
            ยานพ่นก๊าซไปด้านหนึ่ง (แรงกิริยา 20 N)
            ก๊าซจึงดันยานไปทิศตรงข้าม (แรงปฏิกิริยา 20 N)
          </div>
        </div>
      </div>
    </section>
  );
}
