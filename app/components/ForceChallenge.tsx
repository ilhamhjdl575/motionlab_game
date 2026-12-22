"use client";

import { getNetForceInfo } from "@/app/lib/netForce";
import { LabChallenge, type ChallengeItem } from "@/app/components/LabChallenge";

function force(net: number, text: string): ChallengeItem {
  return {
    text,
    check: () => {
      const i = getNetForceInfo();
      const diff = net - i.net;
      return {
        ok: diff === 0,
        hint: `ตอนนี้ ΣF = ${i.net} N (บวก = ไปทางขวา) ยังต้อง${diff > 0 ? "เพิ่มแรงทางขวา" : "เพิ่มแรงทางซ้าย"}อีกประมาณ ${Math.abs(diff)} N`,
      };
    },
  };
}

// เป้าหมายทั้งหมดจัดได้จริงด้วยชิปแรง 10/20/50 N ฝั่งละไม่เกิน 4 ชิ้นต่อชนิด
const ITEMS: ChallengeItem[] = [
  {
    text: "ทำให้แรงสมดุล ΣF = 0 N โดยที่ทั้งสองฝั่งมีแรง (ไม่ใช่ศูนย์ทั้งคู่)",
    check: () => {
      const i = getNetForceInfo();
      return {
        ok: i.net === 0 && i.left > 0 && i.right > 0,
        hint: i.left === 0 && i.right === 0 ? "ลองใส่แรงทั้งสองฝั่งก่อน" : `ตอนนี้ ΣF = ${i.net} N ลองปรับให้สองฝั่งเท่ากัน`,
      };
    },
  },
  force(30, "ทำให้แรงลัพธ์ 30 N ไปทางขวา ▶"),
  force(-40, "ทำให้แรงลัพธ์ 40 N ไปทางซ้าย ◀"),
  force(70, "ทำให้แรงลัพธ์ 70 N ไปทางขวา ▶"),
  force(-20, "ทำให้แรงลัพธ์ 20 N ไปทางซ้าย ◀ แล้วคิดดูว่ากล่องมวลต่าง ๆ จะมีความเร่งเท่าไร"),
  force(50, "ทำให้แรงลัพธ์ 50 N ไปทางขวา ▶ แล้วกด Go! ดูความเร่งของกล่อง"),
];

export function ForceChallenge() {
  return <LabChallenge lab="netforce" title="โหมดท้าทาย: จัดแรงให้ตรงเป้า" items={ITEMS} />;
}
