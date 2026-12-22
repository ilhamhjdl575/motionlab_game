"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AlertTriangle, Brain, CheckCircle2, PartyPopper, SkipForward, Target, Timer } from "lucide-react";
import Link from "next/link";
import { StageId } from "@/app/lib/stages";
import {
  CalcForm,
  LevelIntro,
  SnapshotFn,
  TableBox,
} from "@/app/components/LevelBody";
import {
  LEVELS,
  QUESTS,
  resolveLevel,
  QUESTS_SYNCED_EVENT,
  QUESTS_UPDATED_EVENT,
  getDoneQuestIds,
} from "@/app/lib/quests";
import { useVariantKey } from "@/app/lib/useVariantKey";
import { notify } from "@/app/lib/notify";
import { confetti, playSfx } from "@/app/lib/fx";

const EMPTY: string[] = [];

function subscribe(cb: () => void) {
  window.addEventListener(QUESTS_UPDATED_EVENT, cb);
  window.addEventListener(QUESTS_SYNCED_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(QUESTS_UPDATED_EVENT, cb);
    window.removeEventListener(QUESTS_SYNCED_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useDoneQuests(): string[] {
  return useSyncExternalStore(subscribe, getDoneQuestIds, () => EMPTY);
}

export function QuestPanel({
  stage,
  levelIndex,
  activeQuest,
  snapshot,
  resetIn,
  onResetNow,
}: {
  stage: StageId;
  /** ด่านย่อยที่กำลังเล่น (เริ่มที่ 0) */
  levelIndex: number;
  /** เลขภารกิจ (เริ่มที่ 1 นับทั้งหัวข้อ) ที่กำลังทำอยู่ — ใช้กับด่านที่เกมกำหนดภารกิจให้ */
  activeQuest?: number;
  /** ฟังก์ชันอ่านค่าจากห้องทดลองไปบันทึกลงตาราง (ด่านย่อยแบบเก็บข้อมูล) */
  snapshot?: SnapshotFn;
  /** เวลานับถอยหลังก่อนรีเซ็ตห้องทดลองหลังทำภารกิจสำเร็จ (วินาที) */
  resetIn?: number | null;
  /** กดเพื่อรีเซ็ตและไปภารกิจถัดไปทันที */
  onResetNow?: () => void;
}) {
  const done = useDoneQuests();
  const variantKey = useVariantKey();
  // ตัวเลขของภารกิจสุ่มต่อผู้เล่น: แสดงหลังรู้ตัวผู้เล่นแล้ว (กัน hydration ไม่ตรงกัน)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const level = useMemo(() => resolveLevel(stage, levelIndex), [stage, levelIndex, variantKey]);
  const quests = level.quests;
  const count = quests.filter((q) => done.includes(q.id)).length;
  const allDone = quests.length > 0 && count === quests.length;
  // มือถือ/แท็บเล็ต: แผงถูกตรึงไว้ล่างจอ ค่าเริ่มต้นย่อไว้ ไม่บังแล็บ
  const [open, setOpen] = useState(false);
  const nextQuest = quests.find((q) => !done.includes(q.id));
  // แจ้งเฉพาะตอนผู้เล่นทำภารกิจสำเร็จเอง (completeQuest ยิง UPDATED; การซิงก์จากเซิร์ฟเวอร์ยิง SYNCED)
  const ids = quests.map((q) => q.id).join("|");
  const lastCount = useRef<number | null>(null);
  useEffect(() => {
    const idList = ids ? ids.split("|") : [];
    const countNow = () => {
      const d = getDoneQuestIds();
      return idList.filter((id) => d.includes(id)).length;
    };
    lastCount.current = countNow();
    const onUpdated = () => {
      const c = countNow();
      const before = lastCount.current ?? c;
      lastCount.current = c;
      if (c > before && idList.length > 0) {
        playSfx(c === idList.length ? "win" : "correct");
        if (c === idList.length) {
          confetti(36);
          notify.success("ทำภารกิจครบทุกข้อแล้ว ไปทำแบบทดสอบได้เลย");
        } else notify.success(`ภารกิจสำเร็จ (${c}/${idList.length})`);
      }
    };
    window.addEventListener(QUESTS_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(QUESTS_UPDATED_EVENT, onUpdated);
  }, [ids]);
  if (!variantKey) return null;

  return (
    <aside
      className={`quest-panel${allDone ? " all-done" : ""}${open ? " is-open" : ""}`}
      aria-label="ภารกิจการทดลอง"
    >
      <div className="quest-head" onClick={() => setOpen((prev) => !prev)}>
        <div className="quest-head-title">
          <span><Target className="ic" /> ภารกิจการทดลอง</span>
          {allDone && <span className="quest-complete-badge">ครบแล้ว!</span>}
        </div>
        <div className="quest-head-actions">
          <span className={`quest-count${allDone ? " done" : ""}`}>
            {count}/{quests.length}
          </span>
          <button
            type="button"
            className="quest-toggle-btn"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((prev) => !prev);
            }}
            aria-expanded={open}
          >
            {open ? "ซ่อน ▾" : "ดูภารกิจ ▴"}
          </button>
        </div>
      </div>

      <div
        className="quest-progress-track"
        role="progressbar"
        aria-valuenow={count}
        aria-valuemin={0}
        aria-valuemax={quests.length}
      >
        <div
          className="quest-progress-fill"
          style={{ width: `${(count / quests.length) * 100}%` }}
        />
      </div>

      {allDone ? (
        <div
          style={{
            marginTop: "10px",
            padding: "10px 12px",
            borderRadius: "12px",
            background: "var(--green-light)",
            border: "1px solid var(--green-primary)",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-emerald)" }}>
            <PartyPopper className="ic" /> ทำภารกิจครบทุกข้อแล้ว!
          </div>
          <Link
            href={`/quiz/${stage}/${levelIndex + 1}`}
            className="btn btn-green"
            style={{ textDecoration: "none", width: "100%", justifyContent: "center" }}
            onClick={onResetNow}
          >
            <Brain className="ic" /> ไปทำแบบทดสอบ
          </Link>
        </div>
      ) : (
        resetIn !== null &&
        resetIn !== undefined && (
          <div
            style={{
              marginTop: "10px",
              padding: "10px 12px",
              borderRadius: "12px",
              background: "var(--amber-light)",
              border: "1px solid var(--border-color)",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-amber-dark)" }}>
              <Timer className="ic" /> ภารกิจสำเร็จ! รีเซ็ตห้องทดลองใน {resetIn} วินาที
            </div>
            <button
              type="button"
              className="btn btn-amber"
              style={{ width: "100%", justifyContent: "center" }}
              onClick={onResetNow}
            >
              <SkipForward className="ic" /> ภารกิจถัดไป (รีเซ็ตเลย)
            </button>
          </div>
        )
      )}

      {!open && nextQuest && (
        <div className="quest-peek">
          <b>ถัดไป:</b> {nextQuest.title}
        </div>
      )}

      <ul className="quest-list">
        <li className="quest-level-head current">
          <span>
            ▶ ด่านย่อย {levelIndex + 1}/{LEVELS[stage].length}: {level.title}
          </span>
          <span className="quest-level-diff">{level.difficulty}</span>
        </li>
        <LevelIntro level={level} />
        {level.format === "table" && (
          <TableBox stage={stage} level={level} levelIndex={levelIndex} done={done} snapshot={snapshot} />
        )}
        {quests.map((q, idx) => {
          const ok = done.includes(q.id);
          const isActive = activeQuest === QUESTS[stage].findIndex((x) => x.id === q.id) + 1 && !ok;
          return (
            <li
              key={q.id}
              className={`quest-item${ok ? " done" : ""}${isActive ? " active" : ""}`}
            >
              <span className="quest-check" aria-hidden="true">
                {ok ? <CheckCircle2 className="ic" /> : `${idx + 1}`}
              </span>
              <div className="quest-body">
                <div className="quest-title">
                  {q.title}
                  {isActive && <span className="quest-now-badge">กำลังทำ</span>}
                </div>
                {q.constraint && !ok && (
                  <div className="quest-constraint"><AlertTriangle className="ic" /> เงื่อนไข: {q.constraint}</div>
                )}
                {!ok && level.calc?.[q.id] && (
                  <CalcForm quest={q} spec={level.calc[q.id]} />
                )}
                {!ok ? (
                  <div className="quest-hint">{q.hint}</div>
                ) : (
                  <div className="quest-done-label">สำเร็จแล้ว</div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
