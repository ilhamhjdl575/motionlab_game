"use client";

import { getBuoyancyInfo } from "@/app/lib/buoyancy";
import { LabChallenge, type ChallengeItem } from "@/app/components/LabChallenge";

const ITEMS: ChallengeItem[] = [
  {
    text: "เลือกวัตถุและของเหลวให้ วัตถุจม (ความหนาแน่นวัตถุ > ของเหลว)",
    check: () => {
      const i = getBuoyancyInfo();
      return { ok: i.rhoObj > i.rhoLiq, hint: `ตอนนี้วัตถุ ${i.rhoObj} g/cm³ ของเหลว ${i.rhoLiq} g/cm³ วัตถุยังเบากว่าหรือเท่ากับของเหลว ลองเปลี่ยนวัตถุหรือของเหลว` };
    },
  },
  {
    text: "ทำให้วัตถุลอย แต่ต้องไม่ใช่ของเหลวที่เป็นน้ำ (ลองน้ำมันหรือน้ำเกลือ)",
    check: () => {
      const i = getBuoyancyInfo();
      if (i.liquid === "water") return { ok: false, hint: "ตอนนี้ยังเป็นน้ำอยู่ ลองเปลี่ยนของเหลวก่อน" };
      return { ok: i.rhoObj < i.rhoLiq, hint: `วัตถุ ${i.rhoObj} g/cm³ ยังไม่เบากว่าของเหลว ${i.rhoLiq} g/cm³ ลองเปลี่ยนวัตถุ` };
    },
  },
  {
    text: "ทำให้วัตถุลอยอยู่นิ่งกลางของเหลวพอดี (ความหนาแน่นเท่ากัน)",
    check: () => {
      const i = getBuoyancyInfo();
      return { ok: i.rhoObj === i.rhoLiq, hint: "ลองดูตารางความหนาแน่น: วัตถุกับของเหลวที่ความหนาแน่นเท่ากันคือคู่ไหน?" };
    },
  },
  {
    text: "ไม้ลอยได้ในของเหลวทุกชนิดไหม? เลือกไม้แล้วลองน้ำมัน (ไม้ต้องลอย)",
    check: () => {
      const i = getBuoyancyInfo();
      if (i.material !== "wood" || i.liquid !== "oil") return { ok: false, hint: "เลือกวัตถุเป็นไม้ และของเหลวเป็นน้ำมัน" };
      return { ok: i.rhoObj < i.rhoLiq, hint: "ไม้หนาแน่นกว่าน้ำมันไหม? ลองสังเกตค่าความหนาแน่น" };
    },
  },
];

export function BuoyancyChallenge() {
  return <LabChallenge lab="buoyancy" title="โหมดท้าทาย: ลอยหรือจม" items={ITEMS} />;
}
