"use client";

import React from "react";
import {
  moveExplorer,
  undoExplorerStep,
  resetExplorer,
  selectMission,
  setExplorerSpeed,
  toggleMapTriangle,
} from "@/app/lib/explorerMap";
import { QuizBox } from "@/app/components/QuizBox";

interface ExplorerMapLabProps {
  isActive: boolean;
}

const SPEED_OPTIONS = [
  { speed: 5, label: "🚶 ช้า" },
  { speed: 10, label: "🏃 ปกติ" },
  { speed: 20, label: "⚡ เร็ว" },
];

const QUIZ_OPTIONS = [
  { choice: "A" as const, label: "ก. 70.0 m (เท่ากับระยะทางรวม)" },
  {
    choice: "B" as const,
    label: "ข. 50.0 m (ตามทฤษฎีบทพีทาโกรัส √(30² + 40²))",
  },
  { choice: "C" as const, label: "ค. 10.0 m (นำ 40 m ลบด้วย 30 m)" },
];

export function ExplorerMapLab({ isActive }: ExplorerMapLabProps) {
  return (
    <section
      id="tab-panel-2"
      className={`tab-panel${isActive ? " active" : ""}`}
    >
      <div className="card" style={{ borderColor: "#c7d2fe" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px",
              flex: 1,
            }}
          >
            <span
              style={{
                background: "#4f46e5",
                color: "#fff",
                fontSize: "0.78rem",
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: "8px",
              }}
            >
              🎯 ภารกิจท้าทาย
            </span>
            <select
              id="map-mission-select"
              defaultValue="1"
              onChange={selectMission}
              style={{
                padding: "7px 12px",
                borderRadius: "10px",
                border: "1px solid #cbd5e1",
                fontFamily: "inherit",
                fontSize: "0.85rem",
                fontWeight: 600,
                background: "#f8fafc",
                maxWidth: "100%",
              }}
            >
              <option value="1">
                ภารกิจที่ 1: เดินทางจากบ้าน 🏠 ไปถึงโรงเรียน 🏫
              </option>
              <option value="2">
                ภารกิจที่ 2: เดินให้ได้ระยะทางอย่างน้อย 80 m แต่การกระจัดเป็น 0 m
              </option>
              <option value="3">
                ภารกิจที่ 3: เดินแนวตั้งฉาก (30 m + 40 m) ให้ได้ขนาดการกระจัด 50.0 m
              </option>
            </select>
          </div>
          <div
            id="map-mission-badge"
            style={{
              padding: "5px 12px",
              borderRadius: "999px",
              fontSize: "0.78rem",
              fontWeight: 700,
              background: "#f1f5f9",
              color: "#475569",
            }}
          >
            ⏳ กำลังปฏิบัติภารกิจ...
          </div>
        </div>
        <p style={{ fontSize: "0.8rem", color: "#64748b", marginTop: "8px" }}>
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
              <span style={{ color: "#2563eb", fontWeight: 700 }}>
                ┄┄ ระยะทาง (s)
              </span>
              <span style={{ color: "#dc2626", fontWeight: 700 }}>
                ──▶ การกระจัด (<span className="vec">s</span>)
              </span>
            </div>
            <span style={{ fontWeight: 700, color: "#334155" }}>
              ตาราง 8×6 (1 ช่อง = 10 m)
            </span>
          </div>

          <div className="map-sim-bar">
            <div
              className="map-pill-group"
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
              📐 เส้นช่วยมุมฉาก (Δx, Δy)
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
                  background: "#fef3c7",
                  color: "#92400e",
                  border: "1px solid #fcd34d",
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
                  color: "#1d4ed8",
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
                  color: "#1d4ed8",
                  margin: "2px 0",
                }}
              >
                0{" "}
                <span style={{ fontSize: "0.85rem", fontWeight: 500 }}>m</span>
              </div>
              <div style={{ fontSize: "0.72rem", color: "#475569" }}>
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
                  color: "#b91c1c",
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
                  color: "#dc2626",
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
                  color: "#b91c1c",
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
                ⏱️ เวลาในการเดินทาง (t)
              </div>
              <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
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
                  color: "#64748b",
                }}
              >
                s
              </span>
            </div>
          </div>

          <div className="grid-2-keep">
            <div
              className="card"
              style={{ border: "2px solid #bfdbfe", padding: "12px" }}
            >
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "#1d4ed8",
                }}
              >
                อัตราเร็วเฉลี่ย (สเกลาร์)
              </div>
              <div
                id="map-speed-val"
                style={{
                  fontSize: "1.35rem",
                  fontWeight: 800,
                  color: "#2563eb",
                  marginTop: "2px",
                }}
              >
                0.00{" "}
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    color: "#64748b",
                  }}
                >
                  m/s
                </span>
              </div>
              <div
                id="map-speed-formula"
                className="formula-pill"
                style={{ background: "#eff6ff", color: "#1e40af" }}
              >
                v = s / t = 0 / 0.0
              </div>
            </div>

            <div
              className="card"
              style={{ border: "2px solid #fecaca", padding: "12px" }}
            >
              <div
                style={{
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  color: "#b91c1c",
                }}
              >
                ความเร็วเฉลี่ย (เวกเตอร์)
              </div>
              <div
                id="map-vel-val"
                style={{
                  fontSize: "1.35rem",
                  fontWeight: 800,
                  color: "#dc2626",
                  marginTop: "2px",
                }}
              >
                0.00{" "}
                <span
                  style={{
                    fontSize: "0.75rem",
                    fontWeight: 500,
                    color: "#64748b",
                  }}
                >
                  m/s
                </span>
              </div>
              <div
                id="map-vel-formula"
                className="formula-pill"
                style={{ background: "#fef2f2", color: "#991b1b" }}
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
              🏠 บ้าน: <strong>(1, 4)</strong>
            </span>
            <span>
              🚶 ปัจจุบัน:{" "}
              <strong id="map-curr-coord" style={{ color: "#fde047" }}>
                (1, 4)
              </strong>
            </span>
            <span>
              🏫 โรงเรียน:{" "}
              <strong style={{ color: "#6ee7b7" }}>(6, 1)</strong>
            </span>
          </div>
        </div>
      </div>

      <QuizBox
        stage={2}
        question={
          <>
            คำถาม: นักเรียนเดินไปทางทิศตะวันออก 30 m
            แล้วเลี้ยวขึ้นไปทางทิศเหนืออีก 40 m ขนาดของการกระจัด (
            <span className="vec">s</span>) จะมีค่าเท่าใด?
          </>
        }
        options={QUIZ_OPTIONS}
      />
    </section>
  );
}
