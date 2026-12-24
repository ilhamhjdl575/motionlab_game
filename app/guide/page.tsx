"use client";

import React from "react";
import { Book, FlaskConical, Gamepad2, Library, Lightbulb, ListOrdered, Pencil, Printer, Target } from "lucide-react";
import Link from "next/link";
import { STAGES } from "@/app/lib/stages";
import { FORMAT_INFO, LEVELS } from "@/app/lib/quests";
import { STAGE_GUIDES } from "@/app/lib/stageGuides";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";
import { renderVectorText } from "@/app/components/VectorText";

export default function GuidelineBookPage() {
  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab — Guideline Book"
        subtitle="คู่มือการเรียนรู้ฉบับสมบูรณ์: สรุปเนื้อหา สูตร ตัวอย่างโจทย์ และแนวทางทำแลปครบทุกด่าน"
        actions={
          <>
            <Link href="/select" className="nav-link-btn">
              ← เลือกหัวข้อ
            </Link>
            <button
              type="button"
              className="btn-law-guide no-print"
              onClick={() => window.print()}
            >
              <span><Printer className="ic" /></span> <span>พิมพ์ / บันทึก PDF</span>
            </button>
          </>
        }
      />

      <main className="select-main" style={{ maxWidth: "980px" }}>
        {/* ปก/บทนำ Guideline Book */}
        <section className="card" style={{ marginBottom: "18px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "1.55rem",
                  fontWeight: 800,
                  color: "var(--text-primary)",
                  margin: 0,
                }}
              >
                <Library className="ic" /> MotionLab Basic — Guideline Book
              </h1>
              <p
                style={{
                  fontSize: "0.9rem",
                  color: "var(--text-secondary)",
                  marginTop: "6px",
                  marginBottom: 0,
                }}
              >
                คู่มือสำหรับนักเรียนใช้ทบทวนหลักการฟิสิกส์ สูตรสำคัญ
                ตัวอย่างการคำนวณ และแนวทางการทดลองในห้องแลปครบทั้ง 6 หัวข้อ (
                {STAGES.reduce((n, st) => n + LEVELS[st.id].length, 0)} ด่านย่อย)
              </p>
            </div>
          </div>

          {/* วิธีเล่นและรูปแบบด่านทั้ง 5 แบบ */}
          <div style={{ marginTop: "16px" }}>
            <h2
              style={{
                fontSize: "1rem",
                fontWeight: 700,
                color: "var(--text-heading-blue)",
                marginBottom: "8px",
              }}
            >
              <Gamepad2 className="ic" /> รูปแบบด่านในห้องทดลองทั้ง 5 แบบ
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "8px",
              }}
            >
              {(
                Object.entries(FORMAT_INFO) as [
                  keyof typeof FORMAT_INFO,
                  (typeof FORMAT_INFO)[keyof typeof FORMAT_INFO],
                ][]
              ).map(([key, info]) => (
                <div
                  key={key}
                  style={{
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "10px",
                    padding: "10px 12px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "0.85rem",
                      color: "var(--text-primary)",
                    }}
                  >
                    <info.icon className="ic" /> {info.label}
                  </div>
                  <div
                    style={{
                      fontSize: "0.78rem",
                      color: "var(--text-secondary)",
                      marginTop: "3px",
                    }}
                  >
                    {info.intro}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* สารบัญ */}
          <div style={{ marginTop: "16px" }}>
            <h2
              style={{
                fontSize: "1rem",
                fontWeight: 700,
                color: "var(--text-heading-blue)",
                marginBottom: "8px",
              }}
            >
              <ListOrdered className="ic" /> สารบัญหัวข้อการเรียนรู้
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: "8px",
              }}
            >
              {STAGES.map((st) => (
                <a
                  key={st.id}
                  href={`#stage-${st.id}`}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "8px",
                    padding: "9px 12px",
                    borderRadius: "10px",
                    background: "var(--blue-light)",
                    border: "1px solid var(--border-color)",
                    color: "var(--text-heading-blue)",
                    textDecoration: "none",
                    fontSize: "0.84rem",
                    fontWeight: 600,
                  }}
                >
                  <span>
                    {st.icon} {st.title}
                  </span>
                  <span style={{ fontSize: "0.74rem", color: "var(--text-blue-dark)" }}>
                    {LEVELS[st.id].length} ด่าน ↓
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* เนื้อหาละเอียดแต่ละหัวข้อ */}
        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {STAGES.map((st) => {
            const guide = STAGE_GUIDES[st.id];
            const levels = LEVELS[st.id];

            return (
              <section
                key={st.id}
                id={`stage-${st.id}`}
                className="card"
                style={{ scrollMarginTop: "80px" }}
              >
                {/* หัวข้อ */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    flexWrap: "wrap",
                    gap: "10px",
                    borderBottom: "2px solid var(--border-subtle)",
                    paddingBottom: "12px",
                    marginBottom: "14px",
                  }}
                >
                  <div>
                    <h2
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: 800,
                        color: "var(--text-primary)",
                        margin: 0,
                      }}
                    >
                      {st.icon} {st.title}
                    </h2>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--text-muted)",
                        marginTop: "3px",
                      }}
                    >
                      {st.subtitle}
                    </div>
                  </div>
                  <Link
                    href={st.href}
                    className="btn btn-blue no-print"
                    style={{ textDecoration: "none", fontSize: "0.82rem" }}
                  >
                    <FlaskConical className="ic" /> ไปหน้าด่านย่อย ({levels.length} ด่าน)
                  </Link>
                </div>

                {/* ภาพรวม + จุดประสงค์ */}
                <p
                  style={{
                    fontSize: "0.88rem",
                    color: "var(--text-secondary)",
                    lineHeight: 1.6,
                    marginTop: 0,
                  }}
                >
                  {guide.overview}
                </p>

                <div
                  style={{
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "12px",
                    padding: "12px 14px",
                    marginBottom: "14px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "0.88rem",
                      color: "var(--text-primary)",
                      marginBottom: "6px",
                    }}
                  >
                    <Target className="ic" /> จุดประสงค์การเรียนรู้
                  </div>
                  <ul
                    style={{
                      margin: 0,
                      paddingLeft: "20px",
                      fontSize: "0.83rem",
                      color: "var(--text-secondary)",
                      lineHeight: 1.6,
                    }}
                  >
                    {guide.objectives.map((obj) => (
                      <li key={obj}>{obj}</li>
                    ))}
                  </ul>
                </div>

                {/* หลักการและสูตรสำคัญ */}
                <h3
                  style={{
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    color: "var(--text-heading-blue)",
                    margin: "0 0 8px",
                  }}
                >
                  <Book className="ic" /> หลักการและสูตรสำคัญ
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginBottom: "14px",
                  }}
                >
                  {guide.keyConcepts.map((item) => (
                    <div
                      key={item.title}
                      style={{
                        background: item.bg,
                        border: `1px solid ${item.border}`,
                        borderRadius: "12px",
                        padding: "11px 13px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "8px",
                          fontWeight: 700,
                          color: item.titleColor,
                          fontSize: "0.88rem",
                        }}
                      >
                        <span>{item.title}</span>
                        <span
                          style={{
                            background: item.badgeBg,
                            color: "#fff",
                            padding: "3px 8px 2px",
                            borderRadius: "6px",
                            fontSize: "0.8rem",
                          }}
                        >
                          {renderVectorText(item.formula)}
                        </span>
                      </div>
                      <p
                        style={{
                          fontSize: "0.83rem",
                          color: item.textColor,
                          margin: "6px 0 0",
                          lineHeight: 1.55,
                        }}
                      >
                        {renderVectorText(item.detail)}
                      </p>
                    </div>
                  ))}
                </div>

                {/* ตัวอย่างโจทย์ */}
                <div
                  style={{
                    background: "var(--amber-light)",
                    border: "1px solid var(--border-color)",
                    borderRadius: "12px",
                    padding: "12px 14px",
                    marginBottom: "16px",
                  }}
                >
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "0.88rem",
                      color: "var(--text-amber-dark)",
                      marginBottom: "4px",
                    }}
                  >
                    <Pencil className="ic" /> {guide.workedExample.title}
                  </div>
                  <p
                    style={{
                      fontSize: "0.83rem",
                      color: "var(--text-amber-dark)",
                      margin: "0 0 8px",
                      fontWeight: 600,
                    }}
                  >
                    โจทย์: {guide.workedExample.problem}
                  </p>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      fontSize: "0.82rem",
                      color: "var(--text-primary)",
                    }}
                  >
                    {guide.workedExample.steps.map((step) => (
                      <div key={step}>{renderVectorText(step)}</div>
                    ))}
                  </div>
                </div>

                {/* แนวทางแต่ละด่านย่อย */}
                <h3
                  style={{
                    fontSize: "0.98rem",
                    fontWeight: 700,
                    color: "var(--text-heading-indigo)",
                    margin: "0 0 10px",
                  }}
                >
                  🗺️ แนวทางการเล่นและสิ่งที่ต้องรู้ในแต่ละด่านย่อย ({levels.length}{" "}
                  ด่าน)
                </h3>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "10px",
                  }}
                >
                  {levels.map((lv, idx) => {
                    const lvGuide = guide.levelGuides[idx];
                    const fmt = FORMAT_INFO[lv.format];

                    return (
                      <div
                        key={`${st.id}-${idx}`}
                        style={{
                          background: "var(--bg-card)",
                          border: "1px solid var(--border-color)",
                          borderRadius: "12px",
                          padding: "12px 14px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "8px",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: 700,
                              fontSize: "0.9rem",
                              color: "var(--text-primary)",
                            }}
                          >
                            ด่านย่อย {idx + 1}: {lv.title}
                          </div>
                          <span
                            style={{
                              fontSize: "0.74rem",
                              color: "var(--text-secondary)",
                              background: "var(--bg-main)",
                              padding: "2px 8px",
                              borderRadius: "999px",
                            }}
                          >
                            <fmt.icon className="ic" /> {fmt.label} • {lv.difficulty}
                          </span>
                        </div>

                        {lvGuide && (
                          <div
                            style={{
                              marginTop: "8px",
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                              fontSize: "0.83rem",
                              color: "var(--text-secondary)",
                              lineHeight: 1.55,
                            }}
                          >
                            <div>
                              <strong style={{ color: "var(--text-heading-blue)" }}>
                                <Lightbulb className="ic" /> สิ่งที่ต้องรู้:
                              </strong>{" "}
                              {renderVectorText(lvGuide.summary)}
                            </div>
                            <div>
                              <strong style={{ color: "var(--text-emerald)" }}>
                                <FlaskConical className="ic" /> แนวทางในห้องแลป:
                              </strong>{" "}
                              {lvGuide.labTip}
                            </div>
                            {lvGuide.formula && (
                              <div>
                                <span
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
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                        <div
                          style={{
                            marginTop: "8px",
                            paddingTop: "8px",
                            borderTop: "1px dashed var(--border-subtle)",
                            fontSize: "0.78rem",
                            color: "var(--text-secondary)",
                          }}
                        >
                          <strong><Target className="ic" /> ภารกิจในด่าน:</strong>{" "}
                          {lv.quests.map((q) => q.title).join(" • ")}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <GameFooter />
    </div>
  );
}
