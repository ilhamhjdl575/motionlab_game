"use client";

import React from "react";
import { KeyRound } from "lucide-react";
import { QuizQuestion } from "@/app/lib/quiz";
import { renderVectorText } from "@/app/components/VectorText";

const LETTERS = ["ก", "ข", "ค", "ง"];

const fmt = (n: number) => String(Math.round(n * 10000) / 10000);

const box: React.CSSProperties = {
  background: "var(--amber-light)",
  border: "1px dashed var(--orange-primary)",
  borderRadius: 10,
  padding: "10px 12px",
  fontSize: "0.85rem",
  lineHeight: 1.6,
  color: "var(--text-amber-dark)",
};

/** เฉลยของข้อเดียว (เฉพาะโหมดครู) */
export function AnswerKeyBody({ q }: { q: QuizQuestion }) {
  if (q.kind === "mcq") {
    return (
      <div>
        <div>
          <b>คำตอบที่ถูก: </b>
          {LETTERS[q.correct]}. {renderVectorText(q.options[q.correct])}
        </div>
        <div style={{ marginTop: 4 }}>
          <b>คำอธิบาย: </b>
          <div style={{ whiteSpace: "pre-line" }}>{renderVectorText(q.explain)}</div>
        </div>
        <div style={{ marginTop: 4 }}>
          <b>ตัวลวง (แต่ละข้อมาจากความเข้าใจผิดที่พบบ่อย) :</b>
          <ul style={{ margin: "2px 0 0 18px", listStyle: "disc" }}>
            {q.options.map((o, i) =>
              i === q.correct ? null : (
                <li key={i}>
                  {LETTERS[i]}. {renderVectorText(o)}
                </li>
              )
            )}
          </ul>
        </div>
      </div>
    );
  }
  return (
    <div>
      <div>
        <b>คำตอบที่ถูก: </b>
        {fmt(q.answer)} {q.unit}
      </div>
      <div style={{ marginTop: 4 }}>
        <b>ช่วงที่ระบบรับว่าถูก: </b>
        {fmt(q.answer - q.tol)} – {fmt(q.answer + q.tol)} {q.unit} (คลาดเคลื่อน ±{fmt(q.tol)})
      </div>
      <div style={{ marginTop: 4 }}>
        <b>วิธีคิด: </b>
        <div style={{ whiteSpace: "pre-line" }}>{renderVectorText(q.explain)}</div>
      </div>
    </div>
  );
}

/** แผงเฉลยสำหรับครู: เฉลยข้อปัจจุบันทันที + เปิดดูเฉลยทั้งชุดได้ โดยไม่ต้องรอตอบ */
export function TeacherAnswerKey({
  questions,
  current,
}: {
  questions: QuizQuestion[];
  /** ลำดับข้อปัจจุบัน (เริ่มที่ 0); null = ไม่แสดงเฉลยข้อเดียว */
  current: number | null;
}) {
  const cur = current !== null ? questions[current] : undefined;
  return (
    <div style={{ display: "grid", gap: 8, margin: "12px 0" }}>
      {cur && (
        <div style={box}>
          <div style={{ fontWeight: 800, marginBottom: 4 }}>
            <KeyRound className="ic" /> เฉลยสำหรับครู — ข้อ {(current ?? 0) + 1}
          </div>
          <AnswerKeyBody q={cur} />
        </div>
      )}
      <details style={box}>
        <summary style={{ cursor: "pointer", fontWeight: 800 }}>
          <KeyRound className="ic" /> เฉลยทั้งชุด ({questions.length} ข้อ)
        </summary>
        <div style={{ display: "grid", gap: 12, marginTop: 8 }}>
          {questions.map((q, i) => (
            <div key={q.id} style={{ borderTop: i ? "1px solid var(--border-color)" : "none", paddingTop: i ? 8 : 0 }}>
              <div style={{ fontWeight: 700, color: "var(--text-primary)" }}>
                ข้อ {i + 1}. {renderVectorText(q.text)}
              </div>
              <AnswerKeyBody q={q} />
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
