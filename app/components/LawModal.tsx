"use client";

import React from "react";
import { closeLawModal, closeModalOnBackdrop } from "@/app/lib/modal";

const NEWTON_LAWS = [
  {
    title: "กฎข้อที่ 1: กฎของความเฉื่อย (Law of Inertia)",
    formula: "ΣF = 0",
    bg: "#ecfdf5",
    border: "#6ee7b7",
    titleColor: "#065f46",
    badgeBg: "#059669",
    textColor: "#064e3b",
    quote:
      '"วัตถุจะรักษาสภาพหยุดนิ่ง หรือสภาพการเคลื่อนที่อย่างสม่ำเสมอในแนวเส้นตรง (ความเร็วคงที่) นอกจากจะมีแรงลัพธ์ที่ไม่เป็นศูนย์มากระทำ"',
  },
  {
    title: "กฎข้อที่ 2: กฎของความเร่ง (Law of Acceleration)",
    formula: "ΣF = m × a",
    bg: "#fff7ed",
    border: "#fdba74",
    titleColor: "#9a3412",
    badgeBg: "#ea580c",
    textColor: "#7c2d12",
    quote:
      '"เมื่อมีแรงลัพธ์ที่ไม่เป็นศูนย์มากระทำต่อวัตถุ จะทำให้วัตถุเกิดความเร่งในทิศทางเดียวกับแรงลัพธ์ โดย a = ΣF / m (หน่วย: m/s²)"',
  },
  {
    title: "กฎข้อที่ 3: กฎของแรงกิริยา-แรงปฏิกิริยา (Action - Reaction)",
    formula: "F_กิริยา = -F_ปฏิกิริยา",
    bg: "#f0f9ff",
    border: "#7dd3fc",
    titleColor: "#075985",
    badgeBg: "#0284c7",
    textColor: "#0c4a6e",
    quote:
      '"ทุกแรงกิริยา (Action) ย่อมมีแรงปฏิกิริยา (Reaction) ที่มีขนาดเท่ากันแต่มีทิศทางตรงกันข้ามเสมอ และกระทำต่อวัตถุคนละก้อน"',
  },
];

export function LawModal() {
  return (
    <div
      id="law-modal"
      className="modal-backdrop"
      onClick={closeModalOnBackdrop}
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <div>
            <h2 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
              📖 คู่มือสรุปกฎฟิสิกส์และสูตรพื้นฐาน (ม.ต้น)
            </h2>
            <div style={{ fontSize: "0.78rem", color: "#64748b" }}>
              สาระวิทยาศาสตร์กายภาพ: แรงและการเคลื่อนที่เบื้องต้น
            </div>
          </div>
          <button
            className="close-btn"
            onClick={closeLawModal}
            aria-label="ปิด"
          >
            ✕
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <h3
            style={{
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "#1e40af",
            }}
          >
            1. กฎการเคลื่อนที่ของเซอร์ไอแซก นิวตัน (Newton&apos;s Laws of Motion)
          </h3>

          {NEWTON_LAWS.map((law) => (
            <div
              key={law.title}
              style={{
                background: law.bg,
                border: `1px solid ${law.border}`,
                borderRadius: "12px",
                padding: "12px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontWeight: 700,
                  color: law.titleColor,
                  fontSize: "0.88rem",
                }}
              >
                <span>{law.title}</span>
                <span
                  style={{
                    background: law.badgeBg,
                    color: "#fff",
                    padding: "2px 8px",
                    borderRadius: "6px",
                  }}
                >
                  {law.formula}
                </span>
              </div>
              <p
                style={{
                  fontSize: "0.82rem",
                  color: law.textColor,
                  marginTop: "6px",
                }}
              >
                {law.quote}
              </p>
            </div>
          ))}

          <h3
            style={{
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "#3730a3",
              marginTop: "4px",
            }}
          >
            2. ตารางเปรียบเทียบปริมาณสเกลาร์ vs ปริมาณเวกเตอร์
          </h3>
          <div className="table-scroll">
            <table className="summary-table">
              <thead>
                <tr>
                  <th>หัวข้อเปรียบเทียบ</th>
                  <th style={{ color: "#1d4ed8" }}>ปริมาณสเกลาร์ (Scalar)</th>
                  <th style={{ color: "#b91c1c" }}>ปริมาณเวกเตอร์ (Vector)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>นิยาม</strong>
                  </td>
                  <td>
                    บอกเฉพาะ <strong>ขนาด</strong> เพียงอย่างเดียว
                  </td>
                  <td>
                    ต้องบอกทั้ง <strong>ขนาดและทิศทาง</strong>
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>ความยาวการเคลื่อนที่</strong>
                  </td>
                  <td>
                    <strong>ระยะทาง (s)</strong>: ความยาวตามเส้นทางจริง (m)
                  </td>
                  <td>
                    <strong>
                      การกระจัด (<span className="vec">s</span>)
                    </strong>
                    : เส้นตรงจากจุดเริ่มต้นไปจุดสุดท้าย (m)
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>อัตราการเคลื่อนที่</strong>
                  </td>
                  <td>
                    <strong>อัตราเร็วเฉลี่ย:</strong> v = s / t (m/s)
                  </td>
                  <td>
                    <strong>ความเร็วเฉลี่ย:</strong>{" "}
                    <span className="vec">v</span> ={" "}
                    <span className="vec">s</span> / t (m/s)
                  </td>
                </tr>
                <tr>
                  <td>
                    <strong>ปริมาณอื่นที่เกี่ยวข้อง</strong>
                  </td>
                  <td>เวลา (t), มวล (m), อัตราเร็ว</td>
                  <td>
                    แรง (<span className="vec">F</span>), ความเร่ง (
                    <span className="vec">a</span>), น้ำหนัก (
                    <span className="vec">W</span>)
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ textAlign: "right", marginTop: "6px" }}>
            <button className="btn btn-slate" onClick={closeLawModal}>
              เข้าใจแล้ว กลับสู่ห้องทดลอง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
