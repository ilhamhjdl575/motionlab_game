"use client";

import { getMomentsInfo } from "@/app/lib/moments";
import { LabChallenge, type ChallengeItem } from "@/app/components/LabChallenge";

const balance = (i: ReturnType<typeof getMomentsInfo>) => i.ml === i.mr;
const hintBal = (i: ReturnType<typeof getMomentsInfo>) =>
  i.ml > i.mr ? "โมเมนต์ฝั่งซ้ายยังมากกว่าฝั่งขวา ลองเพิ่มแรงหรือระยะฝั่งขวา" : "โมเมนต์ฝั่งขวายังมากกว่าฝั่งซ้าย ลองเพิ่มแรงหรือระยะฝั่งซ้าย";

const ITEMS: ChallengeItem[] = [
  {
    text: "ทำให้คานสมดุล โดยที่แรงสองฝั่งไม่เท่ากัน (ใช้ระยะห่างช่วย)",
    check: () => {
      const i = getMomentsInfo();
      return { ok: balance(i) && i.fl !== i.fr, hint: balance(i) ? "คานสมดุลแล้ว แต่แรงสองฝั่งยังเท่ากัน ลองเปลี่ยนแรงฝั่งหนึ่ง" : hintBal(i) };
    },
  },
  {
    text: "ทำให้คานสมดุล โดยฝั่งซ้ายใช้แรง 40 N",
    check: () => {
      const i = getMomentsInfo();
      return { ok: balance(i) && i.fl === 40, hint: i.fl !== 40 ? "ฝั่งซ้ายต้องใช้แรง 40 N ก่อน" : hintBal(i) };
    },
  },
  {
    text: "ทำให้คานสมดุล โดยระยะห่างสองฝั่งเท่ากัน (แล้วแรงต้องเป็นอย่างไร?)",
    check: () => {
      const i = getMomentsInfo();
      return { ok: balance(i) && i.dl === i.dr, hint: i.dl !== i.dr ? "ปรับระยะสองฝั่งให้เท่ากันก่อน" : hintBal(i) };
    },
  },
  {
    text: "ทำให้ฝั่งซ้ายหมุนลงต่ำ โดยแรงฝั่งซ้ายน้อยกว่าฝั่งขวา",
    check: () => {
      const i = getMomentsInfo();
      return { ok: i.ml > i.mr && i.fl < i.fr, hint: i.fl >= i.fr ? "แรงฝั่งซ้ายต้องน้อยกว่าฝั่งขวา" : "ฝั่งซ้ายต้องมีโมเมนต์มากกว่า ลองเพิ่มระยะห่างฝั่งซ้าย" };
    },
  },
];

export function MomentsChallenge() {
  return <LabChallenge lab="moments" title="โหมดท้าทาย: จัดคานให้ตรงเป้า" items={ITEMS} />;
}
