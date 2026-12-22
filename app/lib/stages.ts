// หัวข้อทั้ง 6 เรียงตามหลักสูตร ว 2.2 (โมดูลสุดท้ายเชื่อมโยง ว 2.3)
export type StageId = 1 | 2 | 3 | 4 | 5 | 6;

export const STAGE_IDS: StageId[] = [1, 2, 3, 4, 5, 6];

/** แปลงค่าจาก URL/ที่เก็บ เป็นเลขหัวข้อที่ถูกต้อง (ค่าที่ผิดใช้หัวข้อ 1) */
export function toStageId(value: unknown): StageId {
  const n = Number(value);
  return (STAGE_IDS as number[]).includes(n) ? (n as StageId) : 1;
}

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
  /** ชื่อโซนในเกม (สอดคล้องกับแรงในชีวิตประจำวัน) */
  worldName: string;
  /** ป้ายสูตรฟิสิกส์หลักประจำโซน */
  formulaBadge: string;
  /** ตัวอย่างแรงในชีวิตประจำวัน */
  dailyLifeExamples: string[];
  /** สีธีมประจำโซน */
  theme: {
    primary: string;
    dark: string;
    light: string;
    border: string;
    gradient: string;
  };
}

export const STAGES: StageInfo[] = [
  {
    id: 1,
    shortLabel: "โซน 1",
    levelLabel: "8 ด่านย่อย",
    levelClass: "diff-pill diff-easy",
    icon: "⚖️",
    title: "หัวข้อที่ 1: แรงและการหาแรงลัพธ์",
    subtitle: "แรงในแนวเดียวกัน และผลต่อสภาพการเคลื่อนที่ (ว 2.2)",
    summary: "สนามประลองแรงลัพธ์ เข้าใจแรงสมดุลและความสัมพันธ์ ΣF = ma",
    description:
      "ทดลองดึงกล่องมวล 5, 10, 20 kg ทั้งฝั่งซ้ายและฝั่งขวา สังเกตแรงสมดุล (ΣF = 0) และความเร่ง (a = ΣF / m) พร้อมรอยจุดตามเวลา",
    topics: ["แรงสมดุล ΣF = 0", "กฎความเฉื่อย", "ΣF = ma"],
    href: "/topic/1",
    worldName: "ลานชักเย่อ & ลานขนส่ง",
    formulaBadge: "ΣF = ma",
    dailyLifeExamples: ["ชักเย่อในกีฬาสี", "ช่วยกันเข็นรถเข็นของ", "เบรกรถแล้วตัวพุ่งไปข้างหน้า"],
    theme: {
      primary: "#0284c7",
      dark: "#0369a1",
      light: "#e0f2fe",
      border: "#7dd3fc",
      gradient: "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)",
    },
  },
  {
    id: 2,
    shortLabel: "โซน 2",
    levelLabel: "8 ด่านย่อย",
    levelClass: "diff-pill diff-medium",
    icon: "🗺️",
    title: "หัวข้อที่ 2: การเคลื่อนที่ (สเกลาร์และเวกเตอร์)",
    subtitle: "ปริมาณสเกลาร์/เวกเตอร์ ระยะทาง การกระจัด อัตราเร็ว และความเร็ว (ว 2.2)",
    summary: "แผนที่นักสำรวจ แยกระยะทาง การกระจัด อัตราเร็วเฉลี่ย และความเร็วเฉลี่ย",
    description:
      "เดินสำรวจบนตารางกริดเพื่อเปรียบเทียบระยะทาง (สเกลาร์) การกระจัด Δx, Δy (เวกเตอร์) อัตราเร็วเฉลี่ย และความเร็วเฉลี่ย พร้อมภารกิจท้าทายหลายระดับ",
    topics: ["ปริมาณสเกลาร์ vs เวกเตอร์", "ระยะทาง vs การกระจัด", "อัตราเร็ว vs ความเร็ว"],
    href: "/topic/2",
    worldName: "เส้นทางบ้าน–โรงเรียน",
    formulaBadge: "v = s / t",
    dailyLifeExamples: ["เดินอ้อมสวนไปโรงเรียน", "ดูเข็มทิศและแผนที่ GPS", "หน้าปัดความเร็วรถยนต์"],
    theme: {
      primary: "#7c3aed",
      dark: "#5b21b6",
      light: "#ede9fe",
      border: "#c4b5fd",
      gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    },
  },
  {
    id: 3,
    shortLabel: "โซน 3",
    levelLabel: "8 ด่านย่อย",
    levelClass: "diff-pill diff-easy",
    icon: "🧱",
    title: "หัวข้อที่ 3: แรงเสียดทาน",
    subtitle: "แรงเสียดทานสถิต/จลน์ และปัจจัยที่มีผลต่อแรงต้าน (ว 2.2)",
    summary: "ห้องทดลองแรงเสียดทาน แยกแรงเสียดทานสถิตกับจลน์ และดูผลของพื้นผิวกับมวล",
    description:
      "ผลักกล่องบนพื้นน้ำแข็ง พื้นไม้ และกระดาษทราย เปลี่ยนมวล 5, 10, 20 kg สังเกตว่าต้องออกแรงเท่าใดกล่องจึงเริ่มขยับ และแรงเสียดทานเปลี่ยนไปอย่างไรเมื่อกล่องไถล",
    topics: ["แรงเสียดทานสถิต", "แรงเสียดทานจลน์", "ผิวสัมผัสและแรงกดตั้งฉาก"],
    href: "/topic/3",
    worldName: "ลานพื้นผิว & โรงช่าง",
    formulaBadge: "f = μN",
    dailyLifeExamples: ["ดอกยางรถยนต์และพื้นรองเท้า", "ลื่นบนลานน้ำแข็ง", "เข็นตู้หนักบนพื้นไม้"],
    theme: {
      primary: "#ea580c",
      dark: "#c2410c",
      light: "#ffedd5",
      border: "#fdba74",
      gradient: "linear-gradient(135deg, #f97316 0%, #ea580c 100%)",
    },
  },
  {
    id: 4,
    shortLabel: "โซน 4",
    levelLabel: "7 ด่านย่อย",
    levelClass: "diff-pill diff-medium",
    icon: "🪵",
    title: "หัวข้อที่ 4: โมเมนต์ของแรง",
    subtitle: "สมดุลต่อการหมุนและคาน M = F × d (ว 2.2)",
    summary: "ห้องทดลองไม้กระดก วางแรงสองฝั่งที่ระยะต่าง ๆ แล้วหาจุดสมดุล",
    description:
      "ปรับแรงและระยะห่างจากจุดหมุนของทั้งสองฝั่งของคาน สังเกตโมเมนต์ M = F × d และเงื่อนไขสมดุลต่อการหมุน (โมเมนต์ทวนเข็ม = โมเมนต์ตามเข็ม)",
    topics: ["โมเมนต์ M = F × d", "สมดุลต่อการหมุน", "หลักการของคาน"],
    href: "/topic/4",
    worldName: "สวนไม้กระดานหก",
    formulaBadge: "M = F × d",
    dailyLifeExamples: ["เล่นไม้กระดานหกในสนามเด็กเล่น", "ใช้ประแจขันน็อต", "ใช้ชะแลงและกรรไกรตัดกระดาษ"],
    theme: {
      primary: "#0d9488",
      dark: "#0f766e",
      light: "#ccfbf1",
      border: "#5eead4",
      gradient: "linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)",
    },
  },
  {
    id: 5,
    shortLabel: "โซน 5",
    levelLabel: "8 ด่านย่อย",
    levelClass: "diff-pill diff-medium",
    icon: "🚢",
    title: "หัวข้อที่ 5: ความดันในของเหลวและแรงพยุง",
    subtitle: "การลอย การจม และความหนาแน่น (ว 2.2)",
    summary: "ห้องทดลองถังของเหลว วัดความดันที่ความลึกต่าง ๆ และดูว่าวัตถุลอยหรือจม",
    description:
      "ปล่อยวัตถุต่างชนิดลงในน้ำมัน น้ำ และน้ำเกลือ วัดความดันที่ความลึกต่าง ๆ (P = ρgh) เทียบน้ำหนักกับแรงพยุง และหาว่าวัตถุลอย จม หรือลอยนิ่งกลางของเหลวเพราะเหตุใด",
    topics: ["ความดัน P = ρgh", "แรงพยุง B = ρVg", "ลอย–จม และความหนาแน่น"],
    href: "/topic/5",
    worldName: "ท่าเรือ & โลกใต้น้ำ",
    formulaBadge: "P = ρgh",
    dailyLifeExamples: ["เรือเหล็กลอยในทะเล", "ดำน้ำลึกแล้วปวดหู", "ไข่ลอยในน้ำเกลือเข้มข้น"],
    theme: {
      primary: "#db2777",
      dark: "#9d174d",
      light: "#fce7f3",
      border: "#f9a8d4",
      gradient: "linear-gradient(135deg, #0284c7 0%, #ec4899 100%)",
    },
  },
  {
    id: 6,
    shortLabel: "โซน 6",
    levelLabel: "7 ด่านย่อย",
    levelClass: "diff-pill diff-hard",
    icon: "🏗️",
    title: "หัวข้อที่ 6: งาน (Work)",
    subtitle: "งานจากแรงและการเคลื่อนที่ตามแนวแรง W = F × s (ว 2.2 เชื่อมโยง ว 2.3)",
    summary: "ห้องทดลองงาน ผลัก ยก และถือของเดิน เพื่อดูว่าแรงใดทำงานและแรงใดไม่ทำงาน",
    description:
      "ผลักกล่องไปตามพื้น ยกของขึ้นตรง ๆ และถือของเดินในแนวราบ เปรียบเทียบงานที่ได้ (W = F × s) และสังเกตว่าแรงที่ตั้งฉากกับการเคลื่อนที่ไม่ทำงาน",
    topics: ["งาน W = F × s", "แรงตามแนวการเคลื่อนที่", "แรงตั้งฉากไม่ทำงาน"],
    href: "/topic/6",
    worldName: "ไซต์ก่อสร้าง & ย้ายบ้าน",
    formulaBadge: "W = F × s",
    dailyLifeExamples: ["เข็นลังย้ายบ้าน", "ยกกระเป๋าขึ้นบันได", "ถือของเดินแนวราบ (ไม่เกิดงาน!)"],
    theme: {
      primary: "#d97706",
      dark: "#b45309",
      light: "#fef3c7",
      border: "#fcd34d",
      gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    },
  },
];
