"use client";

import React, { useState, useSyncExternalStore } from "react";
import { notify } from "@/app/lib/notify";
import { StageId } from "@/app/lib/stages";
import {
  FORMAT_INFO,
  ResolvedCalc,
  ResolvedLevel,
  ResolvedQuest,
  canCompleteQuest,
  completeQuest,
  getDoneQuestIds,
} from "@/app/lib/quests";
import {
  EMPTY_STATE,
  LevelRow,
  LevelState,
  NO_ROWS,
  getLevelState,
  markCalcSolved,
  setRows,
  subscribeLevelState,
} from "@/app/lib/levelStore";

function useLevelState(): LevelState {
  return useSyncExternalStore(subscribeLevelState, getLevelState, () => EMPTY_STATE);
}

export type SnapshotResult =
  | { ok: true; cells: string[]; key: string }
  | { ok: false; message: string };
/** อ่านค่าจากห้องทดลองไปบันทึกลงตาราง (level = ด่านย่อยที่กำลังเล่น เริ่มที่ 0) */
export type SnapshotFn = (rows: LevelRow[], level: number) => SnapshotResult;

/** หัวบอกรูปแบบของด่านย่อย + ขั้นตอน (ด่านแบบนำทาง) */
export function LevelIntro({ level }: { level: ResolvedLevel }) {
  const info = FORMAT_INFO[level.format];
  return (
    <li className="level-body">
      <div className={`level-format-badge fmt-${level.format}`}>
        <b>
          {info.icon} {info.label}
        </b>
        <span>{info.intro}</span>
      </div>
      {level.steps && (
        <ol className="level-steps">
          {level.steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
      )}
    </li>
  );
}

/** ตารางบันทึกผล + คำถามสรุป (ด่านแบบเก็บข้อมูล) */
export function TableBox({
  stage,
  level,
  levelIndex,
  done,
  snapshot,
}: {
  stage: StageId;
  level: ResolvedLevel;
  levelIndex: number;
  done: string[];
  snapshot?: SnapshotFn;
}) {
  const spec = level.table;
  const state = useLevelState();
  const rowsKey = stage + "-" + levelIndex;
  const rows = state.rows[rowsKey] ?? NO_ROWS;
  const [msg, setMsg] = useState("");
  if (!spec) return null;

  const tableDone = done.includes(spec.tableQuestId);
  const mcqDone = done.includes(spec.mcqQuestId);

  const record = () => {
    if (!snapshot) return;
    const res = snapshot(rows, levelIndex);
    if (!res.ok) {
      setMsg("⚠ " + res.message);
      return;
    }
    if (rows.some((r) => r.key === res.key)) {
      setMsg("⚠ บันทึกเงื่อนไขนี้ไปแล้ว ลองเปลี่ยนเงื่อนไขก่อนบันทึกใหม่");
      notify.warn("บันทึกเงื่อนไขนี้ไปแล้ว");
      return;
    }
    const next = [...rows, { cells: res.cells, key: res.key }];
    setRows(rowsKey, next);
    setMsg("✅ บันทึกแล้ว");
    if (
      new Set(next.map((r) => r.key)).size >= spec.distinct &&
      canCompleteQuest(stage, spec.tableQuestId, getDoneQuestIds())
    ) {
      completeQuest(spec.tableQuestId);
    }
  };

  const answer = (idx: number) => {
    if (idx === spec.question.correct) {
      setMsg("✅ ถูกต้อง! " + spec.question.explain);
      if (canCompleteQuest(stage, spec.mcqQuestId, getDoneQuestIds())) {
        completeQuest(spec.mcqQuestId);
      }
    } else {
      setMsg("❌ ยังไม่ถูก ลองดูตัวเลขในตารางอีกครั้ง");
    }
  };

  return (
    <li className="level-body">
      <table className="level-table">
        <thead>
          <tr>
            <th>#</th>
            {spec.columns.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={spec.columns.length + 1} className="level-table-empty">
                ยังไม่มีข้อมูล — ทดลองแล้วกด &quot;บันทึกผล&quot;
              </td>
            </tr>
          )}
          {rows.map((r, i) => (
            <tr key={r.key}>
              <td>{i + 1}</td>
              {r.cells.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {!tableDone && (
        <div className="level-actions">
          <button type="button" className="btn btn-green" onClick={record}>
            📝 บันทึกผล
          </button>
          <button
            type="button"
            className="btn btn-slate"
            onClick={() => {
              setRows(rowsKey, []);
              setMsg("");
            }}
          >
            🗑 ล้างตาราง
          </button>
          <span className="level-progress">
            {new Set(rows.map((r) => r.key)).size}/{spec.distinct} แบบ
          </span>
        </div>
      )}

      {tableDone && !mcqDone && (
        <div className="level-mcq">
          <div className="level-mcq-q">❓ {spec.question.text}</div>
          {spec.question.options.map((opt, i) => (
            <button
              key={opt}
              type="button"
              className="level-mcq-opt"
              onClick={() => answer(i)}
            >
              {opt}
            </button>
          ))}
        </div>
      )}

      {msg && <div className="level-msg">{msg}</div>}
    </li>
  );
}

/** ช่องตอบโจทย์คำนวณ แสดงใต้ภารกิจที่มี gate "calc" */
export function CalcForm({ quest, spec }: { quest: ResolvedQuest; spec: ResolvedCalc }) {
  const state = useLevelState();
  const [value, setValue] = useState("");
  const [msg, setMsg] = useState("");
  const solved = state.calc.includes(quest.id);

  if (solved) {
    return (
      <div className="level-calc solved">
        ✅ คำนวณถูกแล้ว — ไปทดลองยืนยันในห้องทดลองได้เลย
      </div>
    );
  }

  const check = () => {
    const n = Number(value.trim());
    if (value.trim() === "" || Number.isNaN(n)) {
      setMsg("⚠ กรอกเป็นตัวเลข");
      notify.warn("กรอกคำตอบเป็นตัวเลข");
      return;
    }
    if (Math.abs(n - spec.answer) <= spec.tolerance) {
      markCalcSolved(quest.id);
    } else {
      setMsg("❌ ยังไม่ถูก ทบทวนสูตรแล้วลองใหม่");
    }
  };

  return (
    <div className="level-calc">
      <div className="level-calc-q">🧮 {spec.text}</div>
      <div className="level-calc-row">
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && check()}
          placeholder="คำตอบ"
          aria-label="คำตอบ"
        />
        <span>{spec.unit}</span>
        <button type="button" className="btn btn-green" onClick={check}>
          ตรวจคำตอบ
        </button>
      </div>
      <div className="level-calc-lock">🔒 ตอบถูกก่อน จึงจะนับผลการทดลองยืนยัน</div>
      {msg && <div className="level-msg">{msg}</div>}
    </div>
  );
}
