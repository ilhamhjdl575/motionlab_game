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

  return (
    <div className="quest-panel">
      <div className="quest-head">
        <span>🎯 ภารกิจการทดลอง (Quest)</span>
        <span className="quest-count">
          {count}/{quests.length}
        </span>
      </div>
      <ul className="quest-list">
        {quests.map((q) => {
          const ok = done.includes(q.id);
          return (
            <li key={q.id} className={`quest-item${ok ? " done" : ""}`}>
              <span className="quest-check">{ok ? "✅" : "⬜"}</span>
              <div>
                <div className="quest-title">{q.title}</div>
                {!ok && <div className="quest-hint">{q.hint}</div>}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
