"use client";

import { getWorkInfo } from "@/app/lib/work";
import { LabChallenge, type ChallengeItem } from "@/app/components/LabChallenge";

function push(w: number): ChallengeItem {
  return {
    text: `เลือกโหมดเข็น แล้วตั้งแรงและระยะเป้าหมายให้ทำงานได้ ${w} J (W = F × s)`,
    check: () => {
      const i = getWorkInfo();
      if (i.mode !== "push") return { ok: false, hint: "ต้องเลือกโหมดเข็นก่อน" };
      const got = i.force * i.target;
      return { ok: got === w, hint: `ตอนนี้ F × s = ${i.force} × ${i.target} = ${got} J ${got > w ? "มากไป" : "น้อยไป"}` };
    },
  };
}

const ITEMS: ChallengeItem[] = [
  push(100),
  push(200),
  {
    text: "ตั้งให้ผู้เล่นออกแรงแต่ไม่ได้ทำงานเลย (W = 0 J) โดยเลือกโหมดที่เหมาะสม",
    check: () => {
      const i = getWorkInfo();
      return { ok: i.mode === "carry" || i.mode === "wall", hint: "คิดดู: แรงต้องทำให้วัตถุเคลื่อนที่ตามแนวแรงด้วยจึงจะเกิดงาน ลองดูโหมดอื่น" };
    },
  },
  push(80),
];

export function WorkChallenge() {
  return <LabChallenge lab="work" title="โหมดท้าทาย: ทำงานให้ตรงเป้า" items={ITEMS} />;
}
