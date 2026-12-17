import Link from "next/link";
import { STAGES } from "@/app/lib/stages";
import { GameHeader } from "@/app/components/GameHeader";
import { GameFooter } from "@/app/components/GameFooter";

export default function SelectStagePage() {
  return (
    <div className="game-shell">
      <GameHeader
        title="MotionLab Basic — เลือกด่านบทเรียน"
        subtitle="เรียงลำดับจากพื้นฐาน (ง่าย) ไปจนถึงการประยุกต์ใช้ (ยาก)"
        actions={
          <Link href="/" className="nav-link-btn">
            ← กลับหน้าแรก
          </Link>
        }
      />

      <main className="select-main">
        <div className="select-header-row">
          <div>
            <h1
              style={{
                fontSize: "1.55rem",
                fontWeight: 800,
                color: "#0f172a",
              }}
            >
              🎯 เลือกบทเรียนที่ต้องการทดลอง
            </h1>
            <p style={{ fontSize: "0.9rem", color: "#475569", marginTop: "4px" }}>
              แนะนำให้เล่นเรียงตามลำดับ ด่าน 1 → ด่าน 2 → ด่าน 3 เพื่อความเข้าใจที่ต่อเนื่อง
            </p>
          </div>
        </div>

        <div className="stage-grid">
          {STAGES.map((stage) => (
            <article key={stage.id} className="stage-card">
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                  }}
                >
                  <span style={{ fontSize: "2rem" }}>{stage.icon}</span>
                  <span className={stage.levelClass}>{stage.levelLabel}</span>
                </div>

                <h2
                  style={{
                    fontSize: "1.12rem",
                    fontWeight: 800,
                    color: "#0f172a",
                    marginBottom: "4px",
                  }}
                >
                  {stage.title}
                </h2>
                <div
                  style={{
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    color: "#2563eb",
                    marginBottom: "10px",
                  }}
                >
                  {stage.subtitle}
                </div>

                <p
                  style={{
                    fontSize: "0.84rem",
                    color: "#475569",
                    lineHeight: 1.55,
                    marginBottom: "14px",
                  }}
                >
                  {stage.description}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {stage.topics.map((topic) => (
                    <span
                      key={topic}
                      style={{
                        fontSize: "0.72rem",
                        fontWeight: 600,
                        background: "#f1f5f9",
                        color: "#334155",
                        padding: "3px 8px",
                        borderRadius: "6px",
                      }}
                    >
                      • {topic}
                    </span>
                  ))}
                </div>
              </div>

              <Link href={stage.href} className="stage-play-btn">
                <span>▶</span>
                <span>เข้าเล่นด่านที่ {stage.id}</span>
              </Link>
            </article>
          ))}
        </div>
      </main>

      <GameFooter />
    </div>
  );
}
