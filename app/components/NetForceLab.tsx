"use client";

import React from "react";
import {
  updateForce,
  setNetForceMass,
  toggleNetForceDots,
  toggleNetForceSlowMo,
  toggleNetForceRun,
  resetNetForce,
} from "@/app/lib/netForce";
import { QuizBox } from "@/app/components/QuizBox";

interface NetForceLabProps {
  isActive: boolean;
}

const MASS_OPTIONS = [5, 10, 20] as const;

const PULLER_MAGS = [
  { mag: 10 as const, label: "ตัวช่วยเล็ก" },
  { mag: 20 as const, label: "ตัวช่วยกลาง" },
  { mag: 50 as const, label: "ตัวช่วยใหญ่" },
];

const TEAMS = [
  {
    side: "left" as const,
    panelClass: "team-panel-left",
    title: "🔵 ฝั่งซ้าย (ทีมสีน้ำเงิน ◀)",
    headerColor: "#1e3a8a",
    badgeBg: "#2563eb",
    magColor: "#1d4ed8",
    plusClass: "step-plus-left",
  },
  {
    side: "right" as const,
    panelClass: "team-panel-right",
    title: "🟠 ฝั่งขวา (ทีมสีส้มแดง ▶)",
    headerColor: "#7c2d12",
    badgeBg: "#ea580c",
    magColor: "#c2410c",
    plusClass: "step-plus-right",
  },
];

const QUIZ_OPTIONS = [
  { choice: "A" as const, label: "ก. ไปทางขวา ด้วยความเร่ง 8.0 m/s²" },
  { choice: "B" as const, label: "ข. ไปทางซ้าย ด้วยความเร่ง 2.0 m/s²" },
  { choice: "C" as const, label: "ค. หยุดนิ่ง ไม่เคลื่อนที่ (a = 0 m/s²)" },
];

export function NetForceLab({ isActive }: NetForceLabProps) {
  return (
    <section
      id="tab-panel-1"
      className={`tab-panel${isActive ? " active" : ""}`}
    >
      <div className="status-header-grid">
        <div id="nf-status-card" className="card status-banner balanced">
          <div>
            <div id="nf-mass-header" className="status-label">
              สถานะของแรงกระทำ (มวลกล่อง m = 10 kg)
            </div>
            <div
              id="nf-status-title"
              className="status-title"
              style={{ color: "#047857" }}
            >
              ⚖️ แรงสมดุล (ΣF = 0 N)
            </div>
            <div id="nf-status-desc" className="status-desc">
              แรงฝั่งซ้ายเท่ากับแรงฝั่งขวา วัตถุจึงรักษาสภาพการเคลื่อนที่เดิม
            </div>
          </div>
          <div className="net-force-badge">
            <div
              style={{
                fontSize: "0.72rem",
                color: "#64748b",
                fontWeight: 600,
              }}
            >
              แรงลัพธ์ (ΣF)
            </div>
            <div
              id="nf-net-val"
              className="val"
              style={{ color: "#047857" }}
            >
              0 N
            </div>
          </div>
        </div>

        <div className="card telemetry-box">
          <div className="telemetry-item">
            <div className="lbl">ความเร่ง (a)</div>
            <div id="nf-acc-val" className="num" style={{ color: "#7e22ce" }}>
              0.0 <span className="unit">m/s²</span>
            </div>
          </div>
          <div className="divider-v"></div>
          <div className="telemetry-item">
            <div className="lbl">อัตราเร็ว (v)</div>
            <div id="nf-vel-val" className="num" style={{ color: "#0284c7" }}>
              0.0 <span className="unit">m/s</span>
            </div>
          </div>
          <div className="divider-v"></div>
          <div className="telemetry-item">
            <div className="lbl">ตำแหน่ง (x)</div>
            <div id="nf-pos-val" className="num" style={{ color: "#4338ca" }}>
              0.0 <span className="unit">m</span>
            </div>
          </div>
        </div>
      </div>

      {/* หน้าจอจำลองแรงลัพธ์ (Canvas) */}
      <div className="canvas-card">
        <div className="canvas-stage">
          <canvas id="netForceCanvas"></canvas>
        </div>
        <div className="control-bar">
          <div className="sim-controls-left">
            <div
              className="sim-pill-group"
              role="group"
              aria-label="เลือกมวลกล่อง"
            >
              <span className="sim-pill-label">📦 มวล:</span>
              {MASS_OPTIONS.map((m) => (
                <button
                  key={m}
                  id={`nf-mass-${m}`}
                  className={`sim-pill-btn${m === 10 ? " active" : ""}`}
                  onClick={() => setNetForceMass(m)}
                >
                  {m} kg
                </button>
              ))}
            </div>
            <button
              id="nf-dots-btn"
              className="sim-toggle-btn active"
              onClick={toggleNetForceDots}
              title="แสดงรอยจุดตำแหน่งทุก 0.4 วินาที"
            >
              ● รอยจุดเวลา
            </button>
            <button
              id="nf-slow-btn"
              className="sim-toggle-btn"
              onClick={toggleNetForceSlowMo}
              title="ชะลอความเร็วภาพ 0.5 เท่าเพื่อสังเกตง่ายขึ้น"
            >
              🐢 สโลว์ 0.5×
            </button>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              id="nf-go-btn"
              className="btn btn-green"
              onClick={toggleNetForceRun}
            >
              <span id="nf-go-icon">▶</span>{" "}
              <span id="nf-go-label">เริ่มเคลื่อนที่ (Go!)</span>
            </button>
            <button className="btn btn-slate" onClick={resetNetForce}>
              ↺ รีเซ็ต (Reset)
            </button>
          </div>
        </div>
      </div>

      {/* การ์ดกฎข้อที่ 1 และ 2 */}
      <div className="grid-2">
        <div id="nf-law1-card" className="law-card active-green">
          <div className="law-card-top">
            <span className="law-tag">
              กฎข้อที่ 1 ของนิวตัน (กฎความเฉื่อย)
            </span>
            <span id="nf-law1-pill" className="law-status-pill">
              ● กำลังทำงาน (ΣF = 0)
            </span>
          </div>
          <div className="law-formula">ΣF = 0 N &nbsp;→&nbsp; a = 0 m/s²</div>
          <div id="nf-law1-desc" className="law-desc">
            แรงสมดุล: เมื่อแรงลัพธ์เป็นศูนย์ วัตถุที่หยุดนิ่งจะหยุดนิ่งตลอดไป
            หรือหากกำลังเคลื่อนที่จะเคลื่อนที่ด้วยความเร็วคงที่
          </div>
        </div>

        <div id="nf-law2-card" className="law-card">
          <div className="law-card-top">
            <span className="law-tag">
              กฎข้อที่ 2 ของนิวตัน (กฎความเร่ง)
            </span>
            <span id="nf-law2-pill" className="law-status-pill">
              ○ รอแรงลัพธ์ ≠ 0
            </span>
          </div>
          <div id="nf-law2-formula" className="law-formula">
            ΣF = m × a &nbsp;→&nbsp; a = 0 / 10 kg = 0.0 m/s²
          </div>
          <div id="nf-law2-desc" className="law-desc">
            เมื่อมีแรงลัพธ์ที่ไม่เป็นศูนย์มากระทำ
            วัตถุจะเคลื่อนที่ด้วยความเร่งในทิศทางเดียวกับแรงลัพธ์
          </div>
        </div>
      </div>

      {/* แผงควบคุมการเพิ่ม/ลดแรง ฝั่งซ้าย vs ฝั่งขวา */}
      <div className="grid-2">
        {TEAMS.map((team) => (
          <div key={team.side} className={team.panelClass}>
            <div className="team-header" style={{ color: team.headerColor }}>
              <span>{team.title}</span>
              <span
                id={`nf-${team.side}-total`}
                style={{
                  background: team.badgeBg,
                  color: "#fff",
                  padding: "3px 10px",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                }}
              >
                0 N
              </span>
            </div>
            <div className="grid-3-keep">
              {PULLER_MAGS.map(({ mag, label }) => (
                <div key={mag} className="puller-box">
                  <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                    {label}
                  </div>
                  <div className="puller-mag" style={{ color: team.magColor }}>
                    {mag} N
                  </div>
                  <div className="stepper">
                    <button
                      className="step-btn step-minus"
                      onClick={() => updateForce(team.side, mag, -1)}
                    >
                      -
                    </button>
                    <span
                      id={`cnt-${team.side}-${mag}`}
                      style={{ fontWeight: 800, minWidth: "16px" }}
                    >
                      0
                    </span>
                    <button
                      className={`step-btn ${team.plusClass}`}
                      onClick={() => updateForce(team.side, mag, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <QuizBox
        stage={1}
        question="คำถาม: ถ้าฝั่งซ้ายออกแรงดึง 50 N และฝั่งขวาออกแรงดึง 30 N กล่องมวล 10 kg จะเคลื่อนที่ไปทางใด และมีความเร่งเท่าใด?"
        options={QUIZ_OPTIONS}
      />
    </section>
  );
}
