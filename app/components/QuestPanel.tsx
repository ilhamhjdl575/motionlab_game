"use client";

import React, { useState, useSyncExternalStore } from "react";
import { StageId } from "@/app/lib/stages";
import {
  QUESTS,
  QUESTS_UPDATED_EVENT,
  getDoneQuestIds,
} from "@/app/lib/quests";

const EMPTY: string[] = [];

function subscribe(cb: () => void) {
  window.addEventListener(QUESTS_UPDATED_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(QUESTS_UPDATED_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function useDoneQuests(): string[] {
  return useSyncExternalStore(subscribe, getDoneQuestIds, () => EMPTY);
}

export function QuestPanel({ stage }: { stage: StageId }) {
  const done = useDoneQuests();
  const quests = QUESTS[stage];
  const count = quests.filter((q) => done.includes(q.id)).length;
  const allDone = quests.length > 0 && count === quests.length;
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`quest-panel${allDone ? " all-done" : ""}${collapsed ? " is-collapsed" : ""}`}
      aria-label="ภารกิจการทดลอง"
    >
      <div className="quest-head">
        <div className="quest-head-title">
          <span>🎯 ภารกิจการทดลอง</span>
          {allDone && (
            <span className="quest-complete-badge">ครบแล้ว!</span>
          )}
        </div>
        <div className="quest-head-actions">
          <span className={`quest-count${allDone ? " done" : ""}`}>
            {count}/{quests.length}
          </span>
          <button
            type="button"
            className="quest-toggle-btn"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
          >
            {collapsed ? "ดูภารกิจ ▾" : "ซ่อน ▴"}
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
          style={{
            width: `${quests.length > 0 ? (count / quests.length) * 100 : 0}%`,
          }}
        />
      </div>

      {!collapsed && (
        <ul className="quest-list">
          {quests.map((q, idx) => {
            const ok = done.includes(q.id);
            return (
              <li key={q.id} className={`quest-item${ok ? " done" : ""}`}>
                <span className="quest-check" aria-hidden="true">
                  {ok ? "✅" : `${idx + 1}`}
                </span>
                <div className="quest-body">
                  <div className="quest-title">{q.title}</div>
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
      )}
    </aside>
  );
}
