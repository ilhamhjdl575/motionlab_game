"use client";

import React from "react";
import { Hourglass, Ruler, Target, Timer } from "lucide-react";
import {
  moveExplorer,
  undoExplorerStep,
  resetExplorer,
  setExplorerSpeed,
  toggleMapTriangle,
} from "@/app/lib/explorerMap";

interface ExplorerMapLabProps {
  isActive: boolean;
}

const SPEED_OPTIONS = [
  { speed: 5, label: "ช้า" },
  { speed: 10, label: "ปกติ" },
  { speed: 20, label: "เร็ว" },
];

export function ExplorerMapLab({ isActive }: ExplorerMapLabProps) {
  return (
    <section
      id="tab-panel-2"
      className={`tab-panel${isActive ? " active" : ""}`}
    >
      <div className="card" style={{ borderColor: "var(--indigo-light)" }}>
        <div className="quest-card-header">
          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--indigo-primary)" }}>
            <Target className="ic" /> ทำภารกิจที่กำลังทำอยู่ตามแผงด้านข้าง (ขึ้นข้อถัดไปให้อัตโนมัติ)
          </span>
          <div
            id="map-mission-badge"
            style={{
              padding: "5px 12px",
              borderRadius: "999px",
              fontSize: "0.78rem",
              fontWeight: 700,
              background: "var(--bg-main)",
              color: "var(--text-secondary)",
            }}
          >
            <Hourglass className="ic" /> กำลังปฏิบัติภารกิจ...
          </div>
        </div>

        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "8px" }}>
          คำแนะนำ: คลิกช่องบนแผนที่ที่อยู่ติดกับตัวละคร 🚶
          หรือกดปุ่มลูกศรเพื่อเดิน (1 ช่อง = 10 m) • ห้ามเดินผ่านสิ่งกีดขวาง
          🌲/🌊
        </p>
      </div>

      <div className="map-layout-grid">
        <div className="card">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "0.78rem",
              marginBottom: "8px",
              flexWrap: "wrap",
              gap: "6px",
            }}
          >
            <div style={{ display: "flex", gap: "12px" }}>
              <span style={{ color: "var(--text-blue-dark)", fontWeight: 700 }}>
                ┄┄ ระยะทาง (s)
              </span>
              <span style={{ color: "var(--red-primary)", fontWeight: 700 }}>
                ──▶ การกระจัด (<span className="vec">s</span>)
              </span>
            </div>
            <span style={{ fontWeight: 700, color: "var(--text-secondary)" }}>
              ตาราง 8×6 (1 ช่อง = 10 m)
            </span>
          </div>

          <div className="map-sim-bar">
            <div
              className="map-pill-group guided-lock"
              role="group"
              aria-label="เลือกความเร็วเดิน"
            >
              <span className="map-pill-label">ความเร็วเดิน:</span>
              {SPEED_OPTIONS.map((opt) => (
                <button
                  key={opt.speed}
                  id={`map-spd-${opt.speed}`}
                  className={`map-pill-btn${opt.speed === 10 ? " active" : ""}`}
                  onClick={() => setExplorerSpeed(opt.speed)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              id="map-tri-btn"
              className="map-toggle-btn active"
              onClick={toggleMapTriangle}
              title="แสดงเส้นช่วยสามเหลี่ยมมุมฉาก Δx, Δy เพื่อดูที่มาของการกระจัดแนวเฉียง"
            >
              <Ruler className="ic" /> เส้นช่วยมุมฉาก (Δx, Δy)
            </button>
          </div>

          <div className="canvas-stage map-stage">
            <canvas id="mapCanvas" style={{ cursor: "pointer" }}></canvas>
          </div>

          <div className="dpad-wrapper">
            <div className="dpad-grid">
              <div></div>
              <button
                className="dpad-btn"
                onClick={() => moveExplorer(0, -1)}
                title="ขึ้น"
              >
                ▲
              </button>
              <div></div>
              <button
                className="dpad-btn"
                onClick={() => moveExplorer(-1, 0)}
                title="ซ้าย"
              >
                ◀
              </button>
              <button
                className="dpad-btn"
                onClick={() => moveExplorer(0, 1)}
                title="ลง"
              >
                ▼
              </button>
              <button
                className="dpad-btn"
                onClick={() => moveExplorer(1, 0)}
                title="ขวา"
              >
                ▶
              </button>
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                flex: 1,
              }}
            >
              <button
                className="btn"
                style={{
                  background: "var(--amber-light)",
                  color: "var(--text-amber-dark)",
                  border: "1px solid var(--border-color)",
                }}
                onClick={undoExplorerStep}
              >
                ↩ ย้อนกลับ 1 ก้าว
              </button>
              <button className="btn btn-slate" onClick={resetExplorer}>
                ↺ ล้างเส้นทาง / เริ่มใหม่
              </button>
            </div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div className="grid-2-keep">
            <div className="metric-card-blue">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "var(--text-blue-dark)",
                }}
              >
                <span>ปริมาณสเกลาร์</span>
                <span>s</span>
              </div>
              <div
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  marginTop: "2px",
                }}
              >
                ระยะทางรวม
              </div>
              <div
                id="map-dist-val"
                style={{
                  fontSize: "1.65rem",
                  fontWeight: 800,
                  color: "var(--text-blue-dark)",
                  margin: "2px 0",
                }}
              >
                0{" "}
                <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>m</span>
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                บอกเฉพาะ <strong>ขนาด</strong>
              </div>
            </div>

            <div className="metric-card-red">
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  color: "var(--text-red-dark)",
                }}
              >
                <span>ปริมาณเวกเตอร์</span>
                <span>
                  <span className="vec">s</span>
                </span>
              </div>
              <div
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  marginTop: "2px",
                }}
              >
                ขนาดการกระจัด
              </div>
              <div
                id="map-disp-val"
                style={{
                  fontSize: "1.65rem",
                  fontWeight: 800,
                  color: "var(--red-primary)",
                  margin: "2px 0",
                }}
              >
                0.0{" "}
                <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>m</span>
              </div>
              <div
                id="map-disp-dir"
                style={{
                  fontSize: "0.72rem",
                  color: "var(--text-red-dark)",
                  fontWeight: 600,
                }}
              >
                ทิศ: อยู่ที่จุดเริ่มต้น
              </div>
            </div>
          </div>

          <div
            className="card"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
            }}
          >
            <div>
              <div style={{ fontSize: "0.82rem", fontWeight: 700 }}>
                <Timer className="ic" /> เวลาในการเดินทาง (t)
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--text-secondary)" }}>
                เริ่มจับเวลาอัตโนมัติเมื่อก้าวแรก
              </div>
            </div>
            <div
              id="map-time-val"
              style={{
                fontSize: "1.45rem",
                fontWeight: 800,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              0.0{" "}
              <span
                style={{
                  fontSize: "0.85rem",
                  fontWeight: 500,
                  color: "var(--text-secondary)",
                }}
              >
                s
              </span>
            </div>
          </div>

          <div className="grid-2-keep">
            <div
              className="card"
              style={{ border: "2px solid var(--border-color)", padding: "12px" }}
            >
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "var(--text-blue-dark)",
                }}
              >
                อัตราเร็วเฉลี่ย (สเกลาร์)
              </div>
              <div
                id="map-speed-val"
                style={{
                  fontSize: "1.35rem",
                  fontWeight: 800,
                  color: "var(--text-blue-dark)",
                  marginTop: "2px",
                }}
              >
                0.00{" "}
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    color: "var(--text-muted)",
                  }}
                >
                  m/s
                </span>
              </div>
              <div
                id="map-speed-formula"
                className="formula-pill"
                style={{ background: "var(--blue-light)", color: "var(--text-heading-blue)" }}
              >
                v = s / t = 0 / 0.0
              </div>
            </div>

            <div
              className="card"
              style={{ border: "2px solid var(--border-color)", padding: "12px" }}
            >
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "var(--text-red-dark)",
                }}
              >
                ความเร็วเฉลี่ย (เวกเตอร์)
              </div>
              <div
                id="map-vel-val"
                style={{
                  fontSize: "1.35rem",
                  fontWeight: 800,
                  color: "var(--red-primary)",
                  marginTop: "2px",
                }}
              >
                0.00{" "}
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    color: "var(--text-muted)",
                  }}
                >
                  m/s
                </span>
              </div>
              <div
                id="map-vel-formula"
                className="formula-pill"
                style={{ background: "var(--red-light)", color: "var(--text-red-dark)" }}
              >
                <span className="vec">v</span> = <span className="vec">s</span>{" "}
                / t = 0.0 / 0.0
              </div>
            </div>
          </div>

          <div
            style={{
              background: "#1e293b",
              color: "#e2e8f0",
              borderRadius: "12px",
              padding: "10px 14px",
              fontSize: "0.78rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: "6px",
            }}
          >
            <span>
              🏠 บ้าน: <strong id="map-home-coord">(1, 4)</strong>
            </span>
            <span>
              🚶 ปัจจุบัน:{" "}
              <strong id="map-curr-coord" style={{ color: "#fde047" }}>
                (1, 4)
              </strong>
            </span>
            <span>
              🏫 โรงเรียน:{" "}
              <strong id="map-school-coord" style={{ color: "#6ee7b7" }}>(6, 1)</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
