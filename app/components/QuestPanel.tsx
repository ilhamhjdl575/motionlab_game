"use client";

import React, { useSyncExternalStore } from "react";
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

  return (
    <section
      className={`quest-panel${allDone ? " all-done" : ""}`}
      aria-label="ภารกิจการทดลอง"
    >
      <div className="quest-head">
        <div className="quest-head-title">
          <span>🎯 ภารกิจการทดลอง (Quest)</span>
          {allDone && (
            <span className="quest-complete-badge">ครบทุกภารกิจแล้ว!</span>
          )}
        </div>
        <span className={`quest-count${allDone ? " done" : ""}`}>
          {count}/{quests.length}
        </span>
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
    </section>
  );
}
