"use client";

import React, { useState } from "react";
import { BookOpen, Library, X } from "lucide-react";
import Link from "next/link";
import { closeLawModal, closeModalOnBackdrop } from "@/app/lib/modal";
import { STAGES, type StageId } from "@/app/lib/stages";
import { FORMAT_INFO, LEVELS } from "@/app/lib/quests";
import { STAGE_GUIDES } from "@/app/lib/stageGuides";
import { renderVectorText } from "@/app/components/VectorText";

interface LawModalProps {
  stage?: StageId;
  level?: number;
}

export function LawModal({ stage = 1, level = 0 }: LawModalProps) {
  const [tabOverride, setTabOverride] = useState<{
    forStage: StageId;
    selected: StageId;
  } | null>(null);
  const selectedStage =
    tabOverride && tabOverride.forStage === stage ? tabOverride.selected : stage;

  const stageInfo = STAGES.find((s) => s.id === selectedStage) ?? STAGES[0];
  const guide = STAGE_GUIDES[selectedStage];
  const levels = LEVELS[selectedStage];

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
              <BookOpen className="ic" /> สิ่งที่ต้องรู้ในแต่ละหัวข้อและด่านย่อย
            </h2>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              สรุปหลักการ สูตรสำคัญ และแนวคิดของแต่ละด่าน (ม.ต้น)
            </div>
          </div>
          <button
            className="close-btn"
            onClick={closeLawModal}
            aria-label="ปิด"
          >
            <X className="ic" />
          </button>
        </div>

        {/* แถบเลือกหัวข้อทั้ง 6 */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "6px",
            marginBottom: "14px",
          }}
          role="tablist"
          aria-label="เลือกหัวข้อฟิสิกส์"
        >
          {STAGES.map((s) => {
            const isSelected = s.id === selectedStage;
            const isCurrentStage = s.id === stage;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setTabOverride({ forStage: stage, selected: s.id })}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "6px 10px",
                  borderRadius: "10px",
                  border: isSelected
                    ? "1.5px solid var(--blue-primary)"
                    : "1px solid var(--border-color)",
                  background: isSelected ? "var(--blue-light)" : "var(--bg-subtle)",
                  color: isSelected ? "var(--text-blue-dark)" : "var(--text-secondary)",
                  fontWeight: isSelected ? 700 : 600,
                  fontSize: "0.78rem",
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
              >
                <span>{s.icon}</span>
                <span>{s.shortLabel}</span>
                {isCurrentStage && (
                  <span
                    style={{
                      fontSize: "0.66rem",
                      background: "#1d4ed8",
                      color: "#fff",
                      padding: "1px 5px",
                      borderRadius: "999px",
                    }}
                  >
                    ปัจจุบัน
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {/* ภาพรวมหัวข้อ */}
          <div
            style={{
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "12px",
              padding: "12px",
            }}
          >
            <div
              style={{
                fontWeight: 700,
                fontSize: "0.95rem",
                color: "var(--text-primary)",
                marginBottom: "4px",
              }}
            >
              {stageInfo.icon} {stageInfo.title}
            </div>
            <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", margin: 0 }}>
              {guide.overview}
            </p>
          </div>

          {/* หลักการและสูตรสำคัญ */}
          <h3
            style={{
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "var(--text-heading-blue)",
              margin: 0,
            }}
          >
            1. หลักการและสูตรสำคัญของ{stageInfo.shortLabel}
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {guide.keyConcepts.map((item) => (
              <div
                key={item.title}
                style={{
                  background: item.bg,
                  border: `1px solid ${item.border}`,
                  borderRadius: "12px",
                  padding: "11px 12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                    fontWeight: 700,
                    color: item.titleColor,
                    fontSize: "0.86rem",
                  }}
                >
                  <span>{item.title}</span>
                    <span
                      style={{
                        background: item.badgeBg,
                        color: "#fff",
                        padding: "3px 8px 2px",
                        borderRadius: "6px",
                        fontSize: "0.78rem",
                      }}
                    >
                      {renderVectorText(item.formula)}
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: "0.81rem",
                      color: item.textColor,
                      marginTop: "6px",
                      marginBottom: 0,
                    }}
                  >
                    {renderVectorText(item.detail)}
                  </p>
              </div>
            ))}
          </div>

          {/* สิ่งที่ต้องรู้ในแต่ละด่านย่อย */}
          <h3
            style={{
              fontSize: "0.95rem",
              fontWeight: 700,
              color: "var(--text-heading-indigo)",
              margin: "2px 0 0",
            }}
          >
            2. สิ่งที่ต้องรู้ในแต่ละด่านย่อย ({levels.length} ด่าน)
          </h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {levels.map((lv, idx) => {
              const lvGuide = guide.levelGuides[idx];
              const isCurrentLevel =
                selectedStage === stage && idx === level;
              const fmt = FORMAT_INFO[lv.format];

              return (
                <div
                  key={`${selectedStage}-${idx}`}
                  style={{
                    background: isCurrentLevel ? "var(--blue-light)" : "var(--bg-card)",
                    border: isCurrentLevel
                      ? "1.5px solid var(--blue-primary)"
                      : "1px solid var(--border-subtle)",
                    borderRadius: "12px",
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "8px",
                      flexWrap: "wrap",
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: "0.86rem",
                        color: isCurrentLevel ? "var(--text-blue-dark)" : "var(--text-primary)",
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                        flexWrap: "wrap",
                      }}
                    >
                      <span>
                        ด่านย่อย {idx + 1}: {lv.title}
                      </span>
                      {isCurrentLevel && (
                        <span
                          style={{
                            fontSize: "0.7rem",
                            background: "#1d4ed8",
                            color: "#fff",
                            padding: "2px 7px",
                            borderRadius: "999px",
                          }}
                        >
                          กำลังเล่นด่านนี้
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: "0.72rem",
                        color: "var(--text-secondary)",
                        background: "var(--bg-main)",
                        padding: "2px 8px",
                        borderRadius: "999px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <fmt.icon className="ic" /> {fmt.label} • {lv.difficulty}
                    </span>
                  </div>

                  {lvGuide && (
                    <p
                      style={{
                        fontSize: "0.81rem",
                        color: "var(--text-secondary)",
                        marginTop: "6px",
                        marginBottom: lvGuide.formula ? "6px" : 0,
                        lineHeight: 1.5,
                      }}
                    >
                      {renderVectorText(lvGuide.summary)}
                    </p>
                  )}

                  {lvGuide?.formula && (
                    <div
                      style={{
                        display: "inline-block",
                        fontSize: "0.76rem",
                        fontWeight: 700,
                        color: "var(--text-emerald)",
                        background: "var(--green-light)",
                        border: "1px solid var(--green-primary)",
                        padding: "3px 8px 2px",
                        borderRadius: "6px",
                      }}
                    >
                      หลักสำคัญ: {renderVectorText(lvGuide.formula)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "8px",
              marginTop: "6px",
            }}
          >
            <Link
              href={`/guide#stage-${selectedStage}`}
              className="btn btn-blue"
              style={{ textDecoration: "none", fontSize: "0.84rem" }}
              onClick={closeLawModal}
            >
              <Library className="ic" /> เปิด Guideline Book ฉบับเต็ม
            </Link>
            <button className="btn btn-slate" onClick={closeLawModal}>
              เข้าใจแล้ว กลับสู่ห้องทดลอง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
