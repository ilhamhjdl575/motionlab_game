export type StageId = 1 | 2 | 3;

export interface StageInfo {
  id: StageId;
  shortLabel: string;
  levelLabel: string;
  levelClass: string;
  icon: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  topics: string[];
  href: string;
}

export const STAGES: StageInfo[] = [
  {
    id: 1,
    shortLabel: "ด่าน 1: ง่าย",
    levelLabel: "ระดับ: ง่าย",
    levelClass: "diff-pill diff-easy",
    icon: "⚖️",
    title: "ด่านที่ 1: สนามประลองแรงลัพธ์",
    subtitle: "แรงลัพธ์ & กฎนิวตันข้อที่ 1–2",
    summary: "สนามประลองแรงลัพธ์ เข้าใจแรงสมดุลและกฎนิวตันข้อที่ 1–2",
    description:
      "ทดลองดึงกล่องมวล 5, 10, 20 kg ทั้งฝั่งซ้ายและฝั่งขวา สังเกตแรงสมดุล (ΣF = 0) และความเร่ง (a = ΣF / m) พร้อมรอยจุดตามเวลา",
    topics: ["แรงสมดุล ΣF = 0", "กฎความเฉื่อย", "กฎความเร่ง ΣF = ma"],
    href: "/lab/1",
  },
  {
    id: 2,
    shortLabel: "ด่าน 2: ปานกลาง",
    levelLabel: "ระดับ: ปานกลาง",
    levelClass: "diff-pill diff-medium",
    icon: "🗺️",
    title: "ด่านที่ 2: แผนที่นักสำรวจ",
    subtitle: "ปริมาณสเกลาร์ vs ปริมาณเวกเตอร์",
    summary: "แผนที่นักสำรวจ แยกระยะทาง การกระจัด และความเร็วเฉลี่ย",
    description:
      "เดินสำรวจบนตารางกริดเพื่อทำภารกิจท้าทาย 3 แบบ เปรียบเทียบระยะทาง การกระจัด (Δx, Δy) อัตราเร็วเฉลี่ย และความเร็วเฉลี่ย",
    topics: ["ระยะทาง vs การกระจัด", "ทฤษฎีบทพีทาโกรัส", "อัตราเร็ว vs ความเร็ว"],
    href: "/lab/2",
  },
  {
    id: 3,
    shortLabel: "ด่าน 3: ยาก",
    levelLabel: "ระดับ: ยาก (ท้าทาย)",
    levelClass: "diff-pill diff-hard",
    icon: "🚀",
    title: "ด่านที่ 3: ห้องทดลองอวกาศ",
    subtitle: "บูรณาการกฎนิวตันครบทั้ง 3 ข้อ",
    summary: "ห้องทดลองอวกาศ บูรณาการกฎนิวตันครบ 3 ข้อพร้อมกราฟ v–t",
    description:
      "ควบคุมยานอวกาศในสภาพไร้แรงเสียดทาน สังเกตแรงกิริยา-ปฏิกิริยาของก๊าซไอพ่น ความเฉื่อยเมื่อหยุดจุดไอพ่น และกราฟ v–t แบบสด",
    topics: ["แรงกิริยา = ปฏิกิริยา", "อวกาศไร้แรงเสียดทาน", "วิเคราะห์กราฟ v–t"],
    href: "/lab/3",
  },
];
