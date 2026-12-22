import type { StageId } from "@/app/lib/stages";

/** ห้องทดลองที่มีโหมดท้าทาย (หัวข้อ 2 เป็นแผนที่สำรวจ จึงไม่มี) */
export interface ChallengeLab {
  slug: string;
  stage: StageId;
  icon: string;
  title: string;
  blurb: string;
}

export const CHALLENGE_LABS: ChallengeLab[] = [
  { slug: "netforce", stage: 1, icon: "⚖️", title: "สนามประลองแรงลัพธ์", blurb: "จัดแรงซ้าย–ขวาให้ได้แรงลัพธ์ตามเป้า" },
  { slug: "friction", stage: 3, icon: "🧱", title: "เอาชนะแรงเสียดทาน", blurb: "เลือกพื้นผิว มวล และแรงดึง ให้กล่องขยับหรือไม่ขยับตามโจทย์" },
  { slug: "moments", stage: 4, icon: "🎠", title: "จัดคานให้สมดุล", blurb: "ปรับแรงและระยะห่างบนไม้กระดานหก" },
  { slug: "buoyancy", stage: 5, icon: "🚢", title: "ลอยหรือจม", blurb: "เลือกวัตถุและของเหลวให้ลอย จม หรือลอยนิ่ง" },
  { slug: "work", stage: 6, icon: "🏋️", title: "ทำงานให้ตรงเป้า", blurb: "ตั้งแรงและระยะให้ได้งานตามที่โจทย์กำหนด" },
];

export const findChallengeLab = (slug: string) => CHALLENGE_LABS.find((l) => l.slug === slug);
