"use client";

import { getFrictionInfo } from "@/app/lib/friction";
import { LabChallenge, type ChallengeItem } from "@/app/components/LabChallenge";

const ITEMS: ChallengeItem[] = [
  {
    text: "ตั้งแรงดึงให้ไม่น้อยกว่า 40 N แต่กล่องยังไม่ขยับ (แรงดึง ≤ แรงเสียดทานสถิตสูงสุด)",
    check: () => {
      const i = getFrictionInfo();
      if (i.force < 40) return { ok: false, hint: "แรงดึงต้องตั้งตั้งแต่ 40 N ขึ้นไปก่อน" };
      return { ok: i.force <= i.maxStatic, hint: "แรงดึงยังมากกว่าแรงเสียดทานสถิตสูงสุด กล่องจะขยับ ลองเปลี่ยนพื้นผิวหรือเพิ่มมวล" };
    },
  },
  {
    text: "ทำให้กล่องมวลอย่างน้อย 10 kg ขยับได้บนพื้นน้ำแข็ง",
    check: () => {
      const i = getFrictionInfo();
      if (i.surface !== "ice") return { ok: false, hint: "เลือกพื้นน้ำแข็งก่อน" };
      if (i.mass < 10) return { ok: false, hint: "มวลต้องไม่น้อยกว่า 10 kg" };
      return { ok: i.force > i.maxStatic, hint: "แรงดึงยังไม่พอชนะแรงเสียดทานสถิต ลองเพิ่มแรงดึง" };
    },
  },
  {
    text: "บนพื้นกระดาษทราย ใช้มวล 20 kg ให้กล่องยังไม่ขยับ ทั้งที่ดึงด้วยแรงมากกว่า 100 N",
    check: () => {
      const i = getFrictionInfo();
      if (i.surface !== "sand" || i.mass !== 20) return { ok: false, hint: "เลือกพื้นกระดาษทรายและมวล 20 kg ก่อน" };
      if (i.force <= 100) return { ok: false, hint: "แรงดึงต้องมากกว่า 100 N" };
      return { ok: i.force <= i.maxStatic, hint: "ตอนนี้กล่องจะขยับแล้ว ลองลดแรงดึงลงเล็กน้อยแต่ยังคงมากกว่า 100 N" };
    },
  },
];

export function FrictionChallenge() {
  return <LabChallenge lab="friction" title="โหมดท้าทาย: เอาชนะแรงเสียดทาน" items={ITEMS} />;
}
