// =========================================================================
// ระบบ Quest (เป้าหมายการทดลอง) ของแต่ละด่าน
// lab ต่างๆ เรียก completeQuest(id) เมื่อนักเรียนทำเงื่อนไขสำเร็จ
// =========================================================================
import { StageId } from "@/app/lib/stages";
import { saveQuest } from "@/app/lib/api";
import { isCalcSolved } from "@/app/lib/levelStore";

export interface Quest {
  id: string;
  title: string;
  hint: string;
  /** "calc": ต้องตอบโจทย์คำนวณถูกก่อน จึงจะนับผลการทดลองยืนยัน */
  gate?: "calc";
  /** เงื่อนไขพิเศษของด่านแบบปริศนา แสดงใต้ชื่อภารกิจ */
  constraint?: string;
}

export type LevelFormat = "guided" | "free" | "table" | "calc" | "puzzle";

export const FORMAT_INFO: Record<
  LevelFormat,
  { icon: string; label: string; intro: string }
> = {
  guided: {
    icon: "🧭",
    label: "เรียนรู้แบบนำทาง",
    intro: "ตัวแปรบางตัวถูกล็อกไว้ ทำตามขั้นตอนทีละข้อ",
  },
  free: {
    icon: "🔬",
    label: "สำรวจอิสระ",
    intro: "ห้องทดลองเต็มรูปแบบ ทดลองเองให้ได้ตามเป้าหมาย",
  },
  table: {
    icon: "📊",
    label: "เก็บข้อมูลเทียบผล",
    intro: "ทดลองแล้วบันทึกผลลงตาราง จากนั้นตอบคำถามสรุป",
  },
  calc: {
    icon: "🧮",
    label: "คำนวณก่อนแล้วทดสอบ",
    intro: "ตอบโจทย์ตัวเลขให้ถูก จึงจะทดลองยืนยันได้",
  },
  puzzle: {
    icon: "🧩",
    label: "ปริศนาจำกัดเงื่อนไข",
    intro: "ทำภารกิจให้สำเร็จภายใต้เงื่อนไขที่กำหนด",
  },
};

export interface TableSpec {
  columns: string[];
  /** ต้องบันทึกเงื่อนไขต่างกันอย่างน้อยกี่แบบ */
  distinct: number;
  tableQuestId: string;
  mcqQuestId: string;
  question: {
    text: string;
    options: string[];
    correct: number;
    explain: string;
  };
}

export interface CalcSpec {
  text: string;
  answer: number;
  tolerance: number;
  unit: string;
}

/** ด่านย่อยภายในหนึ่งหัวข้อ เรียงจากง่ายไปยาก แต่ละด่านย่อยมีรูปแบบการเล่นของตัวเอง */
export interface QuestLevel {
  title: string;
  /** ป้ายความยาก เช่น "ง่ายมาก" */
  difficulty: string;
  format: LevelFormat;
  /** ขั้นตอนสำหรับด่านแบบนำทาง */
  steps?: string[];
  table?: TableSpec;
  /** โจทย์คำนวณ แยกตามรหัสภารกิจ (ด่านแบบคำนวณ) */
  calc?: Record<string, CalcSpec>;
  quests: Quest[];
}

export const LEVELS: Record<StageId, QuestLevel[]> = {
  1: [
    {
      title: "แรงสมดุล",
      difficulty: "ง่ายมาก",
      format: "guided",
      steps: [
        "มวลกล่องถูกล็อกไว้ที่ 10 kg",
        "กดปุ่ม + ของแรง 20 N ฝั่งซ้าย 1 ครั้ง และฝั่งขวา 1 ครั้ง แล้วกด Go! — กล่องไม่เร่ง (แรงสมดุล ΣF = 0)",
        "ลองเพิ่มแรงเป็นฝั่งละ 50 N — แรงมากขึ้นแต่ถ้าเท่ากัน กล่องก็ยังไม่เร่ง",
      ],
      quests: [
        {
          id: "nf-balance",
          title: "ทำให้แรงสมดุล",
          hint: "ใส่แรงทั้งสองฝั่งให้เท่ากัน (ไม่เป็น 0) แล้วกด Go — กล่องควรไม่เร่ง (ΣF = 0)",
        },
        {
          id: "nf-balance-big",
          title: "แรงสมดุลแม้แต่ละฝั่งแรงมาก",
          hint: "ใส่แรงฝั่งละอย่างน้อย 50 N ให้เท่ากัน แล้วกด Go — แรงมากแต่ ΣF ยังเป็น 0",
        },
      ],
    },
    {
      title: "แรงทิศเดียวกัน (รวมกัน)",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "nf-same-dir",
          title: "ออกแรงสองก้อนขึ้นไปในทิศเดียวกัน กล่องเคลื่อนที่",
          hint: "ใส่แรงอย่างน้อย 2 ก้อนฝั่งเดียวกัน (รวม ≥ 40 N) ปล่อยอีกฝั่งว่าง แล้วกด Go — แรงทิศเดียวกันรวมกันเป็นแรงลัพธ์",
        },
        {
          id: "nf-same-big",
          title: "แรงทิศเดียวกันรวม 70 N ขึ้นไป",
          hint: "ใส่แรงฝั่งเดียวรวมตั้งแต่ 70 N เช่น 50 + 20 แล้วกด Go ดูว่ากล่องเร่งแรงขึ้นเท่าใด",
        },
      ],
    },
    {
      title: "แรงทิศตรงข้าม (หักล้างกัน)",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "nf-right",
          title: "ดึงขวามากกว่า กล่องไปทางขวา",
          hint: "ให้แรงฝั่งขวามากกว่าฝั่งซ้าย แล้วกด Go ดูว่ากล่องเคลื่อนที่ไปทางใด",
        },
        {
          id: "nf-left",
          title: "ดึงซ้ายมากกว่า กล่องไปทางซ้าย",
          hint: "ให้แรงฝั่งซ้ายมากกว่าฝั่งขวา แล้วกด Go",
        },
        {
          id: "nf-sub",
          title: "แรงลัพธ์เกิดจากผลต่าง 10 N",
          hint: "ใส่แรงทั้งสองฝั่ง (ไม่เป็น 0) ให้ผลต่างเป็น 10 N เช่น 50 N กับ 20 + 20 แล้วกด Go",
        },
      ],
    },
    {
      title: "ความเฉื่อย",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "nf-inertia",
          title: "กล่องเคลื่อนที่ต่อด้วยความเร็วคงที่ 2 วินาที",
          hint: "ทำให้กล่องเลื่อนเร็วกว่า 1 m/s ขณะ Go อยู่ แล้วปรับแรงสองฝั่งให้เท่ากัน (กฎความเฉื่อย)",
        },
        {
          id: "nf-brake",
          title: "ทำให้กล่องที่กำลังเคลื่อนที่ช้าลง",
          hint: "ให้กล่องเลื่อนไปทางหนึ่งก่อน แล้วเปลี่ยนให้แรงลัพธ์ชี้ไปทางตรงข้ามกับการเคลื่อนที่",
        },
      ],
    },
    {
      title: "ผลของแรงลัพธ์",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["มวล (kg)", "ΣF (N)", "a (m/s²)"],
        distinct: 3,
        tableQuestId: "nf-table-f",
        mcqQuestId: "nf-table-f-q",
        question: {
          text: "เมื่อมวลคงที่ แล้วแรงลัพธ์มากขึ้น ความเร่งจะเป็นอย่างไร?",
          options: ["มากขึ้น", "น้อยลง", "เท่าเดิม"],
          correct: 0,
          explain: "a = ΣF / m เมื่อ m คงที่ ΣF มากขึ้น ความเร่งจึงมากขึ้น",
        },
      },
      quests: [
        {
          id: "nf-table-f",
          title: "บันทึกผล 3 แรงลัพธ์ (มวลเท่ากันทุกแถว)",
          hint: "เลือกมวลหนึ่งค่า แล้วกด 📝 บันทึกผล โดยเปลี่ยนแรงลัพธ์ (เช่น 10, 20, 30 N) ทีละแถว",
        },
        {
          id: "nf-table-f-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 แถว",
        },
      ],
    },
    {
      title: "ผลของมวล",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["มวล (kg)", "ΣF (N)", "a (m/s²)"],
        distinct: 3,
        tableQuestId: "nf-table",
        mcqQuestId: "nf-table-q",
        question: {
          text: "เมื่อแรงลัพธ์เท่ากัน แล้วมวลของกล่องมากขึ้น ความเร่งจะเป็นอย่างไร?",
          options: ["มากขึ้น", "น้อยลง", "เท่าเดิม"],
          correct: 1,
          explain: "a = ΣF / m เมื่อ ΣF คงที่ มวลมากขึ้น ความเร่งจึงน้อยลง",
        },
      },
      quests: [
        {
          id: "nf-table",
          title: "บันทึกผล 3 มวล (แรงลัพธ์เท่ากันทุกแถว)",
          hint: "ตั้งแรงลัพธ์ไม่เป็น 0 แล้วกด 📝 บันทึกผล สลับมวล 5, 10 และ 20 kg โดยคงแรงลัพธ์ไว้เท่าเดิม",
        },
        {
          id: "nf-table-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 แถว",
        },
      ],
    },
    {
      title: "คำนวณ a = ΣF / m",
      difficulty: "ยาก",
      format: "calc",
      calc: {
        "nf-acc2": {
          text: "กล่อง 10 kg ต้องการความเร่ง 2.0 m/s² ต้องมีแรงลัพธ์กี่นิวตัน?",
          answer: 20,
          tolerance: 0.01,
          unit: "N",
        },
        "nf-acc15": {
          text: "กล่อง 20 kg ต้องการความเร่ง 1.5 m/s² ต้องมีแรงลัพธ์กี่นิวตัน?",
          answer: 30,
          tolerance: 0.01,
          unit: "N",
        },
      },
      quests: [
        {
          id: "nf-acc2",
          gate: "calc",
          title: "ยืนยัน: กล่อง 10 kg เร่ง 2.0 m/s² ไปทางขวา",
          hint: "ใช้คำตอบที่คำนวณได้ ปรับแรงสองฝั่งให้ได้ผลต่างเท่านั้น แล้วกด Go",
        },
        {
          id: "nf-acc15",
          gate: "calc",
          title: "ยืนยัน: กล่อง 20 kg เร่ง 1.5 m/s² ไปทางขวา",
          hint: "ลองใช้ 50 N ฝั่งขวาลบ 20 N ฝั่งซ้าย แล้วกด Go",
        },
      ],
    },
    {
      title: "โจทย์ท้าทาย",
      difficulty: "ท้าทาย",
      format: "puzzle",
      quests: [
        {
          id: "nf-multi",
          title: "สมดุลด้วยแรงรวม 5 ก้อนพอดี",
          constraint: "ใช้ก้อนแรงรวมสองฝั่งเท่ากับ 5 ก้อน และชนิดแรงสองฝั่งต้องไม่เหมือนกัน (ΣF = 0)",
          hint: "คิดเองว่าจะแบ่งแรงอย่างไรให้ผลรวมสองฝั่งเท่ากัน แล้วกด Go",
        },
        {
          id: "nf-left-acc2",
          title: "กล่อง 20 kg: เร่งไปทางซ้าย 2.0 m/s²",
          constraint: "ใช้ก้อนแรงรวมสองฝั่งไม่เกิน 3 ก้อน",
          hint: "ΣF = 20 × 2 = 40 N ไปทางซ้าย คิดเองว่าต้องใช้แรงซ้ายและขวาอย่างไร แล้วกด Go",
        },
        {
          id: "nf-acc6",
          title: "กล่อง 5 kg: เร่งไปทางขวา 6.0 m/s²",
          constraint: "ใช้ก้อนแรงรวมสองฝั่งไม่เกิน 3 ก้อน",
          hint: "ΣF = 5 × 6 = 30 N ไปทางขวา ปรับแรงสองฝั่งให้ได้ผลต่างนี้ แล้วกด Go",
        },
      ],
    },
  ],
  2: [
    {
      title: "ระยะทาง",
      difficulty: "ง่ายมาก",
      format: "guided",
      steps: [
        "ความเร็วเดินถูกล็อกไว้ที่ปกติ (10 m/s)",
        "คลิกช่องที่ติดกับตัวละครหรือกดปุ่มลูกศร เดินจากบ้านไปโรงเรียน",
        "กดรีเซ็ต แล้วเดินตรงไปทางเดียวกัน 4 ช่อง สังเกตว่าระยะทางและการกระจัดเท่ากัน",
      ],
      quests: [
        {
          id: "map-m1",
          title: "ไปถึงโรงเรียน",
          hint: "เดินด้วยปุ่มลูกศรหรือคลิกช่องบนแผนที่จากบ้านไปโรงเรียน",
        },
        {
          id: "map-line",
          title: "เดินตรง 40 m",
          hint: "เดินตรงไปทางเดียวกัน 4 ช่อง ระยะทางและการกระจัดจะเท่ากันที่ 40 m",
        },
      ],
    },
    {
      title: "การกระจัด (มีขนาดและทิศ)",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "map-east30",
          title: "การกระจัดไปทางตะวันออก 30 m",
          hint: "เดินจากบ้านไปทางขวา (ตะวันออก) 3 ช่อง จะมีการกระจัด 30 m ไปทางตะวันออก",
        },
        {
          id: "map-north20",
          title: "การกระจัดไปทางเหนือ 20 m",
          hint: "เดินจากบ้านขึ้นไปทางเหนือ 2 ช่อง จะมีการกระจัด 20 m ไปทางเหนือ",
        },
      ],
    },
    {
      title: "ระยะทางไม่เท่ากับการกระจัด",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "map-m2",
          title: "ระยะทาง ≥ 80 m แต่กระจัด 0 m",
          hint: "เดินวนให้ได้ระยะทางตั้งแต่ 80 m และกลับมาจุดเริ่มต้น",
        },
        {
          id: "map-d60",
          title: "ระยะทาง 60 m แต่กระจัด 20 m",
          hint: "เดินไปแล้วย้อนกลับบางส่วน ให้เดินรวม 6 ช่อง แต่ห่างจากจุดเริ่มต้น 2 ช่อง",
        },
      ],
    },
    {
      title: "การกระจัดแนวเฉียง",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["Δx (m)", "Δy (m)", "การกระจัด (m)", "ระยะทาง (m)"],
        distinct: 3,
        tableQuestId: "map-table",
        mcqQuestId: "map-table-q",
        question: {
          text: "ตัวละครเดินไปทางตะวันออก 30 m แล้วไปทางเหนือ 40 m ขนาดการกระจัดเท่าใด?",
          options: ["70 m", "50 m", "10 m"],
          correct: 1,
          explain: "ใช้ทฤษฎีบทพีทาโกรัส √(30² + 40²) = 50 m ส่วนระยะทางรวมคือ 70 m",
        },
      },
      quests: [
        {
          id: "map-table",
          title: "บันทึกการกระจัดจาก 3 จุดต่างกัน",
          hint: "เดินไปยังจุดต่าง ๆ (ลองให้มีทั้งแนวตรงและแนวเฉียง) แล้วกด 📝 บันทึกผลที่แต่ละจุดที่หยุดเดิน",
        },
        {
          id: "map-table-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 จุด",
        },
      ],
    },
    {
      title: "อัตราเร็ว",
      difficulty: "ปานกลาง",
      format: "free",
      quests: [
        {
          id: "map-fast",
          title: "ไปโรงเรียนด้วยอัตราเร็วสูง",
          hint: "เลือกความเร็วเดิน \"เร็ว\" แล้วเดินไปโรงเรียน สังเกตว่าเวลาที่ใช้น้อยลง (อัตราเร็ว = ระยะทาง ÷ เวลา)",
        },
        {
          id: "map-slow",
          title: "ไปโรงเรียนด้วยอัตราเร็วต่ำ",
          hint: "เลือกความเร็วเดิน \"ช้า\" แล้วเดินไปโรงเรียน ระยะทางเท่าเดิมแต่ใช้เวลามากขึ้น",
        },
      ],
    },
    {
      title: "ความเร็ว (มีทิศ)",
      difficulty: "ปานกลาง",
      format: "free",
      quests: [
        {
          id: "map-v-east",
          title: "ความเร็วชี้ไปตามทิศของการกระจัด",
          hint: "เดินจากบ้านไปทางตะวันออก 5 ช่อง (การกระจัด 50 m ทิศตะวันออก) ความเร็วเฉลี่ยจะมีทิศตะวันออก",
        },
        {
          id: "map-v-zero",
          title: "เดินแล้วกลับบ้าน อัตราเร็วมากแต่ความเร็วเฉลี่ย 0",
          hint: "เดินออกไปรวมอย่างน้อย 40 m แล้วกลับมาที่บ้าน การกระจัดเป็น 0 ความเร็วเฉลี่ยจึงเป็น 0",
        },
      ],
    },
    {
      title: "อัตราเร็วและความเร็ว",
      difficulty: "ยาก",
      format: "calc",
      calc: {
        "map-far": {
          text: "ตัวละครเดินอ้อมไปโรงเรียนระยะทางรวม 100 m ด้วยอัตราเร็ว 10 m/s ใช้เวลากี่วินาที?",
          answer: 10,
          tolerance: 0.01,
          unit: "s",
        },
        "map-spd": {
          text: "ตัวละครเดินระยะทาง 80 m ด้วยอัตราเร็ว 5 m/s ใช้เวลากี่วินาที?",
          answer: 16,
          tolerance: 0.01,
          unit: "s",
        },
      },
      quests: [
        {
          id: "map-far",
          gate: "calc",
          title: "ยืนยัน: อ้อมไปโรงเรียน ระยะทาง ≥ 100 m",
          hint: "ไปถึงโรงเรียนด้วยเส้นทางอ้อม ระยะทางรวมตั้งแต่ 100 m แล้วเทียบเวลากับที่คำนวณ",
        },
        {
          id: "map-spd",
          gate: "calc",
          title: "ยืนยัน: ไปโรงเรียนด้วยความเร็วเดินต่างกัน 2 ค่า",
          hint: "ไปถึงโรงเรียน กดรีเซ็ต เปลี่ยนความเร็วเดิน (ช้า/ปกติ/เร็ว) แล้วไปอีกครั้ง เทียบเวลาที่ใช้",
        },
      ],
    },
    {
      title: "โจทย์ท้าทาย",
      difficulty: "ท้าทาย",
      format: "puzzle",
      quests: [
        {
          id: "map-loop100",
          title: "เดินวนแล้วกลับจุดเริ่มต้น",
          constraint: "ระยะทางรวม 100–120 m และการกระจัดต้องเป็น 0 m",
          hint: "ความเร็วเฉลี่ยของการเดินวนจะเป็น 0 เพราะการกระจัดเป็น 0",
        },
        {
          id: "map-short",
          title: "ไปโรงเรียนด้วยระยะทางสั้นที่สุด",
          constraint: "ระยะทางต้องเท่ากับ 80 m พอดี (8 ช่อง) และห้ามเดินผ่านต้นไม้ 🌲 หรือน้ำ 🌊",
          hint: "หาเส้นทาง 8 ช่องที่หลบสิ่งกีดขวางได้",
        },
      ],
    },
  ],
  3: [
    {
      title: "แรงเสียดทานสถิต",
      difficulty: "ง่ายมาก",
      format: "guided",
      steps: [
        "พื้นผิวและมวลถูกล็อกไว้ (พื้นไม้ 10 kg)",
        "เลื่อนแถบแรงผลักไปที่ 10 N — กล่องยังนิ่ง แรงเสียดทานสถิต = 10 N",
        "เพิ่มแรงผลักเป็น 30 N — กล่องยังนิ่ง แรงเสียดทานสถิตเพิ่มเป็น 30 N ตามแรงผลัก (สถิต = แรงที่ผลักเสมอ ตราบที่ยังไม่ขยับ)",
      ],
      quests: [
        {
          id: "fr-static",
          title: "ผลักแล้วกล่องยังไม่ขยับ",
          hint: "ออกแรงผลักอย่างน้อย 10 N แต่ไม่มากพอให้กล่องเริ่มขยับ ค้างไว้ 1.5 วินาที (แรงเสียดทานสถิต = แรงผลัก)",
        },
        {
          id: "fr-static-30",
          title: "ผลักแรงขึ้นแต่กล่องยังนิ่ง",
          hint: "เพิ่มแรงผลักเป็นอย่างน้อย 30 N แต่ไม่เกินแรงที่ทำให้ขยับ ค้างไว้ 1.5 วินาที สังเกตว่าแรงเสียดทานสถิตเพิ่มตามแรงผลัก",
        },
      ],
    },
    {
      title: "แรงเสียดทานสถิตสูงสุด",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "fr-break",
          title: "ทำให้กล่องเริ่มเคลื่อนที่",
          hint: "เพิ่มแรงผลักทีละน้อยจนเกินแรงเสียดทานสถิตสูงสุด แล้วดูแรงเสียดทานเปลี่ยนเป็นแรงเสียดทานจลน์",
        },
        {
          id: "fr-edge",
          title: "หาแรงที่ทำให้เริ่มขยับพอดี",
          hint: "เพิ่มแรงทีละ 5 N ให้กล่องเริ่มขยับเมื่อแรงผลักเกินแรงเสียดทานสถิตสูงสุดไม่เกิน 5 N ดูค่า f_s,max ที่แถบด้านล่าง",
        },
      ],
    },
    {
      title: "แรงเสียดทานจลน์",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "fr-accel",
          title: "ทำให้กล่องเร่ง",
          hint: "ผลักให้เกินแรงเสียดทานสถิตแล้วเพิ่มแรงต่อ จนความเร่งมากกว่า 0.5 m/s²",
        },
        {
          id: "fr-stop",
          title: "ทำให้กล่องที่กำลังเลื่อนช้าลงจนหยุด",
          hint: "ให้กล่องเลื่อนเร็วกว่า 1 m/s แล้วลดแรงผลักให้น้อยกว่าแรงเสียดทานจลน์ จนกล่องหยุด",
        },
      ],
    },
    {
      title: "เปรียบเทียบสถิตกับจลน์",
      difficulty: "ปานกลาง",
      format: "free",
      quests: [
        {
          id: "fr-kin-less",
          title: "ผลักต่อได้ด้วยแรงน้อยกว่าตอนเริ่มขยับ",
          hint: "ผลักให้กล่องเริ่มเลื่อนก่อน แล้วลดแรงผลักให้น้อยกว่าแรงเสียดทานสถิตสูงสุดแต่ยังเลื่อนต่อ ค้างไว้ 1.5 วินาที (f_k น้อยกว่า f_s,max)",
        },
        {
          id: "fr-const-any",
          title: "เลื่อนด้วยความเร็วคงที่ 2 วินาที",
          hint: "ผลักให้เลื่อนเกิน 1 m/s แล้วปรับแรงผลักให้เท่ากับแรงเสียดทานจลน์ (ΣF = 0) ค้างไว้ 2 วินาที",
        },
      ],
    },
    {
      title: "ปัจจัยพื้นผิว",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["พื้นผิว", "มวล (kg)", "แรงที่เริ่มขยับ (N)"],
        distinct: 3,
        tableQuestId: "fr-table",
        mcqQuestId: "fr-table-q",
        question: {
          text: "จากตาราง พื้นผิวแบบใดต้องใช้แรงมากที่สุดจึงจะทำให้กล่องเริ่มขยับ?",
          options: ["พื้นน้ำแข็ง", "พื้นไม้", "พื้นกระดาษทราย"],
          correct: 2,
          explain: "พื้นกระดาษทรายหยาบที่สุด μs มากที่สุด จึงมีแรงเสียดทานสถิตสูงสุดมากที่สุด",
        },
      },
      quests: [
        {
          id: "fr-table",
          title: "บันทึกแรงที่ทำให้เริ่มขยับ บน 3 พื้นผิว",
          hint: "ใช้มวลเท่ากันทุกแถว ผลักจนกล่องเริ่มขยับ แล้วกด 📝 บันทึกผล สลับน้ำแข็ง ไม้ กระดาษทราย",
        },
        {
          id: "fr-table-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 พื้นผิว",
        },
      ],
    },
    {
      title: "ปัจจัยมวล",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["มวล (kg)", "พื้นผิว", "แรงที่เริ่มขยับ (N)"],
        distinct: 3,
        tableQuestId: "fr-table-m",
        mcqQuestId: "fr-table-m-q",
        question: {
          text: "บนพื้นผิวเดียวกัน ถ้ามวลของกล่องมากขึ้น แรงที่ต้องใช้ให้กล่องเริ่มขยับจะเป็นอย่างไร?",
          options: ["มากขึ้น", "น้อยลง", "เท่าเดิม"],
          correct: 0,
          explain: "f_s,max = μs × N และ N = mg มวลมากขึ้น แรงกดตั้งฉากมากขึ้น แรงเสียดทานสถิตสูงสุดจึงมากขึ้น",
        },
      },
      quests: [
        {
          id: "fr-table-m",
          title: "บันทึกแรงที่ทำให้เริ่มขยับ ที่ 3 มวล",
          hint: "เลือกพื้นผิวเดียวกันทุกแถว ผลักจนกล่องเริ่มขยับ แล้วกด 📝 บันทึกผล สลับมวล 5, 10 และ 20 kg",
        },
        {
          id: "fr-table-m-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 มวล",
        },
      ],
    },
    {
      title: "คำนวณแล้วทดลอง",
      difficulty: "ยาก",
      format: "calc",
      calc: {
        "fr-const-wood": {
          text: "กล่อง 10 kg บนพื้นไม้ (μk = 0.4, g = 10 m/s²) มีแรงเสียดทานจลน์กี่นิวตัน?",
          answer: 40,
          tolerance: 0.01,
          unit: "N",
        },
        "fr-const-sand": {
          text: "กล่อง 20 kg บนกระดาษทราย (μk = 0.6, g = 10 m/s²) มีแรงเสียดทานจลน์กี่นิวตัน?",
          answer: 120,
          tolerance: 0.01,
          unit: "N",
        },
      },
      quests: [
        {
          id: "fr-const-wood",
          gate: "calc",
          title: "ยืนยัน: 10 kg บนพื้นไม้ เลื่อนด้วยความเร็วคงที่ 2 วินาที",
          hint: "ผลักให้เลื่อนเกิน 1 m/s ก่อน แล้วลดแรงผลักให้เท่ากับ f_k ที่คำนวณได้",
        },
        {
          id: "fr-const-sand",
          gate: "calc",
          title: "ยืนยัน: 20 kg บนกระดาษทราย เลื่อนด้วยความเร็วคงที่ 2 วินาที",
          hint: "ผลักให้เลื่อนก่อน แล้วลดแรงผลักให้เท่ากับ f_k ที่คำนวณได้",
        },
      ],
    },
    {
      title: "โจทย์ท้าทาย",
      difficulty: "ท้าทาย",
      format: "puzzle",
      quests: [
        {
          id: "fr-min-sand",
          title: "20 kg บนกระดาษทราย: หาแรงน้อยที่สุดที่ทำให้เริ่มขยับ",
          constraint: "⏱ ต้องทำให้สำเร็จภายใน 25 วินาทีหลังกดรีเซ็ต (ตั้งมวลและพื้นผิวก่อนกดรีเซ็ต)",
          hint: "คำนวณ f_s,max = μs × N แล้วเพิ่มแรงทีละ 5 N ให้กล่องเริ่มขยับพอดีที่ค่าน้อยที่สุด",
        },
        {
          id: "fr-min-ice",
          title: "20 kg บนพื้นน้ำแข็ง: หาแรงน้อยที่สุดที่ทำให้เริ่มขยับ",
          constraint: "⏱ ต้องทำให้สำเร็จภายใน 25 วินาทีหลังกดรีเซ็ต",
          hint: "เทียบกับข้อก่อนหน้า: ผิวลื่นต้องใช้แรงน้อยลงเท่าใด",
        },
        {
          id: "fr-acc2",
          title: "10 kg บนพื้นไม้: ทำให้เร่งด้วย 2.0 m/s²",
          constraint: "⏱ ต้องทำให้สำเร็จภายใน 30 วินาทีหลังกดรีเซ็ต",
          hint: "a = (F − f_k) / m ต้องใช้แรงผลักเท่าใด แล้วตั้งค่าให้ได้ a = 2.0 m/s²",
        },
      ],
    },
  ],
  5: [
    {
      title: "ความดันในของเหลว",
      difficulty: "ง่ายมาก",
      format: "guided",
      steps: [
        "วัตถุ ของเหลว และปริมาตรถูกล็อกไว้ (ไม้ 200 cm³ ในน้ำ)",
        "เลื่อนแถบความลึกของหัววัดไปที่ 10 cm แล้วจดความดัน (P = ρgh = 1000 × 10 × 0.1 = 1000 Pa)",
        "เลื่อนไปที่ 20 cm และ 30 cm — ความดันเพิ่มเป็น 2 และ 3 เท่า เพราะความลึกเพิ่มเป็น 2 และ 3 เท่า",
      ],
      quests: [
        {
          id: "bu-probe",
          title: "วัดความดันที่ลึก ≥ 20 cm",
          hint: "เลื่อนแถบ \"ความลึกหัววัด\" ไปที่ 20 cm ขึ้นไป ค้างไว้ 1 วินาที แล้วดูค่าความดันที่เพิ่มขึ้น",
        },
        {
          id: "bu-deep",
          title: "วัดความดันที่ลึกสุด 30 cm",
          hint: "เลื่อนหัววัดไปที่ 30 cm ค้างไว้ 1.5 วินาที เทียบกับที่ 10 cm — ความดันแปรผันตรงกับความลึก",
        },
      ],
    },
    {
      title: "แรงพยุง",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "bu-b-vol",
          title: "แรงพยุงเมื่อวัตถุใหญ่ขึ้น",
          hint: "เลือกอะลูมิเนียม น้ำ ปริมาตร 300 cm³ ปล่อยวัตถุให้จมถึงก้นถัง แล้วดูแรงพยุง B = ρgV (วัตถุใหญ่ขึ้น แรงพยุงมากขึ้น)",
        },
        {
          id: "bu-b-oil",
          title: "แรงพยุงในน้ำมัน",
          hint: "ให้วัตถุปริมาตร 300 cm³ จมถึงก้นถังในน้ำมัน แล้วเทียบแรงพยุงกับในน้ำ (น้ำมันเบากว่า แรงพยุงน้อยกว่า)",
        },
      ],
    },
    {
      title: "การลอย",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "bu-float",
          title: "ทำให้วัตถุลอย",
          hint: "ปล่อยวัตถุที่เบากว่าของเหลว รอให้นิ่ง แล้วดูว่าจมใต้ผิวกี่เปอร์เซ็นต์ของปริมาตร (B = W)",
        },
        {
          id: "bu-float-ice",
          title: "น้ำแข็งลอยในน้ำ",
          hint: "เลือกน้ำแข็งกับน้ำ แล้วปล่อยวัตถุ สังเกตว่าจมใต้ผิวประมาณ 90% ตามอัตราส่วนความหนาแน่น",
        },
      ],
    },
    {
      title: "การจม",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "bu-sink",
          title: "ทำให้วัตถุจมถึงก้นถัง",
          hint: "เลือกวัตถุที่หนาแน่นมากกว่าของเหลว แล้วกดปล่อยวัตถุ",
        },
        {
          id: "bu-ice-oil",
          title: "ทำให้น้ำแข็งจมในน้ำมัน",
          hint: "น้ำแข็ง (0.9 g/cm³) ลอยในน้ำ แต่ถ้าเปลี่ยนเป็นน้ำมัน (0.8 g/cm³) จะเป็นอย่างไร",
        },
      ],
    },
    {
      title: "ความดันกับชนิดของเหลว",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["ของเหลว", "ความลึก (cm)", "ความดัน (Pa)"],
        distinct: 3,
        tableQuestId: "bu-table",
        mcqQuestId: "bu-table-q",
        question: {
          text: "จากตาราง ที่ความลึกเท่ากัน ของเหลวใดทำให้ความดันมากที่สุด?",
          options: ["น้ำมัน", "น้ำ", "น้ำเกลือ"],
          correct: 2,
          explain: "P = ρgh ที่ h เท่ากัน ของเหลวที่หนาแน่นมากกว่าให้ความดันมากกว่า น้ำเกลือหนาแน่นที่สุด",
        },
      },
      quests: [
        {
          id: "bu-table",
          title: "บันทึกความดันของของเหลว 3 ชนิด (ความลึกเท่ากัน)",
          hint: "ตั้งความลึกหัววัดคงที่ แล้วกด 📝 บันทึกผล สลับน้ำมัน น้ำ และน้ำเกลือ",
        },
        {
          id: "bu-table-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 ชนิด",
        },
      ],
    },
    {
      title: "ลอยหรือจมตามความหนาแน่น",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["วัตถุ", "ความหนาแน่น (g/cm³)", "ผล"],
        distinct: 3,
        tableQuestId: "bu-table-m",
        mcqQuestId: "bu-table-m-q",
        question: {
          text: "วัตถุที่มีความหนาแน่นมากกว่าน้ำ เมื่อปล่อยลงในน้ำจะเป็นอย่างไร?",
          options: ["ลอยอยู่บนผิวน้ำ", "จมลงก้นน้ำ", "ลอยนิ่งกลางน้ำเสมอ"],
          correct: 1,
          explain: "ถ้า ρวัตถุ มากกว่า ρน้ำ น้ำหนักมากกว่าแรงพยุงสูงสุด วัตถุจึงจม ส่วนวัตถุที่เบากว่าจะลอย",
        },
      },
      quests: [
        {
          id: "bu-table-m",
          title: "บันทึกผลลอย/จมของวัตถุ 3 ชนิดในน้ำ",
          hint: "เลือกน้ำเป็นของเหลว ปล่อยวัตถุแต่ละชนิดให้นิ่ง (อย่างน้อย 1.5 วินาที) แล้วกด 📝 บันทึกผล",
        },
        {
          id: "bu-table-m-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 ชนิด",
        },
      ],
    },
    {
      title: "คำนวณความดันและแรงพยุง",
      difficulty: "ยาก",
      format: "calc",
      calc: {
        "bu-p20": {
          text: "หัววัดอยู่ลึก 20 cm ในน้ำ (ρ = 1000 kg/m³, g = 10 m/s²) ความดันเนื่องจากน้ำกี่ปาสกาล? (20 cm = 0.2 m)",
          answer: 2000,
          tolerance: 0.5,
          unit: "Pa",
        },
        "bu-b2": {
          text: "วัตถุปริมาตร 200 cm³ จมในน้ำทั้งก้อน (ρน้ำ = 1000 kg/m³, g = 10 m/s²) แรงพยุงกี่นิวตัน? (1 cm³ = 10⁻⁶ m³)",
          answer: 2,
          tolerance: 0.01,
          unit: "N",
        },
      },
      quests: [
        {
          id: "bu-p20",
          gate: "calc",
          title: "ยืนยัน: หัววัดลึก 20 cm ในน้ำ เทียบกับที่คำนวณ",
          hint: "เลือกน้ำ เลื่อนหัววัดไปที่ 20 cm ค้างไว้ 1.5 วินาที แล้วเทียบค่าความดัน",
        },
        {
          id: "bu-b2",
          gate: "calc",
          title: "ยืนยัน: อะลูมิเนียม 200 cm³ จมในน้ำ อ่านแรงพยุง",
          hint: "เลือกอะลูมิเนียม น้ำ 200 cm³ ปล่อยวัตถุ รอให้จมถึงก้นถัง แล้วเทียบแรงพยุงกับที่คำนวณ",
        },
      ],
    },
    {
      title: "โจทย์ท้าทาย",
      difficulty: "ท้าทาย",
      format: "puzzle",
      quests: [
        {
          id: "bu-neutral",
          title: "ทำให้วัตถุลอยนิ่งกลางของเหลว",
          constraint: "⏱ ภายใน 40 วินาทีหลังกดรีเซ็ต วัตถุต้องอยู่เหนือก้นถังและจมใต้ผิวทั้งก้อน",
          hint: "ต้องให้ ρวัตถุ = ρของเหลว: เลือกวัตถุและของเหลวที่ความหนาแน่นเท่ากัน",
        },
        {
          id: "bu-wood-oil",
          title: "ทำให้วัตถุจมใต้ผิว 75% ของปริมาตร",
          constraint: "⏱ ภายใน 40 วินาทีหลังกดรีเซ็ต และวัตถุต้องลอยนิ่ง",
          hint: "สัดส่วนที่จม = ρวัตถุ / ρของเหลว เลือกคู่ที่ได้ 0.75",
        },
        {
          id: "bu-b24",
          title: "ทำให้อะลูมิเนียม 200 cm³ จมโดยมีแรงพยุง 2.4 N",
          constraint: "⏱ ภายใน 40 วินาทีหลังกดรีเซ็ต",
          hint: "B = ρของเหลว × g × V ต้องใช้ของเหลวชนิดใดจึงได้ 2.4 N",
        },
      ],
    },
  ],
  4: [
    {
      title: "โมเมนต์และคาน",
      difficulty: "ง่ายมาก",
      format: "guided",
      steps: [
        "ฝั่งขวาถูกล็อกไว้ที่ 20 N ห่างจุดหมุน 0.30 m (โมเมนต์ 6.00 N·m)",
        "เพิ่มแรงฝั่งซ้ายจนโมเมนต์ซ้าย (F × d) มากกว่าขวา — ฝั่งซ้ายต่ำลง",
        "ปรับแรงหรือระยะฝั่งซ้ายให้โมเมนต์ซ้าย = 6.00 N·m — คานสมดุล",
      ],
      quests: [
        {
          id: "mo-tilt",
          title: "ทำให้ฝั่งซ้ายต่ำลง",
          hint: "ให้โมเมนต์ซ้ายมากกว่าโมเมนต์ขวา ค้างไว้ 1 วินาที",
        },
        {
          id: "mo-balance",
          title: "ทำให้คานสมดุล",
          hint: "ปรับแรงหรือระยะฝั่งซ้ายให้ F × d เท่ากับฝั่งขวา ค้างไว้ 1.5 วินาที",
        },
      ],
    },
    {
      title: "แรงและระยะห่างจากจุดหมุน",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "mo-arm",
          title: "แรงเท่ากัน แต่ฝั่งซ้ายต่ำลง",
          hint: "ตั้งแรงสองฝั่งเท่ากัน แล้วปรับเฉพาะระยะให้ฝั่งซ้ายอยู่ไกลจุดหมุนกว่า",
        },
        {
          id: "mo-light",
          title: "สมดุลโดยฝั่งซ้ายใช้แรงน้อยกว่าฝั่งขวา",
          hint: "ใช้ระยะที่ไกลขึ้นชดเชยแรงที่น้อยกว่า (หลักการของคาน)",
        },
      ],
    },
    {
      title: "บันทึกคานสมดุล",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["F ซ้าย (N)", "d ซ้าย (m)", "F ขวา (N)", "d ขวา (m)"],
        distinct: 3,
        tableQuestId: "mo-table",
        mcqQuestId: "mo-table-q",
        question: {
          text: "คานสมดุลอยู่ แล้วเพิ่มแรงฝั่งซ้ายเป็น 2 เท่า (ฝั่งขวาไม่เปลี่ยน) ต้องปรับระยะฝั่งซ้ายอย่างไรจึงจะสมดุลต่อไป?",
          options: ["ลดระยะเหลือครึ่งหนึ่ง", "เพิ่มระยะเป็น 2 เท่า", "ไม่ต้องปรับ"],
          correct: 0,
          explain: "F × d ต้องคงเดิม เมื่อ F เป็น 2 เท่า d ต้องเหลือครึ่งหนึ่ง",
        },
      },
      quests: [
        {
          id: "mo-table",
          title: "บันทึกคานที่สมดุล 3 แบบ",
          hint: "ปรับให้คานสมดุลด้วยค่าแรงและระยะที่ต่างกัน แล้วกด 📝 บันทึกผลทุกครั้งที่สมดุล",
        },
        {
          id: "mo-table-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกคานสมดุลครบ 3 แบบ",
        },
      ],
    },
    {
      title: "คำนวณโมเมนต์",
      difficulty: "ยาก",
      format: "calc",
      calc: {
        "mo-calc1": {
          text: "ฝั่งขวา 30 N อยู่ห่างจุดหมุน 0.40 m ฝั่งซ้ายใช้แรง 40 N ต้องวางห่างจุดหมุนกี่เมตรคานจึงสมดุล?",
          answer: 0.3,
          tolerance: 0.001,
          unit: "m",
        },
        "mo-calc2": {
          text: "ฝั่งซ้าย 20 N อยู่ห่างจุดหมุน 0.50 m ฝั่งขวาวางห่าง 0.25 m ต้องใช้แรงกี่นิวตันคานจึงสมดุล?",
          answer: 40,
          tolerance: 0.01,
          unit: "N",
        },
      },
      quests: [
        {
          id: "mo-calc1",
          gate: "calc",
          title: "ยืนยัน: ขวา 30 N ที่ 0.40 m และซ้าย 40 N สมดุล",
          hint: "ตั้งค่าตามโจทย์ (ซ้าย 40 N ที่ระยะที่คำนวณได้) ให้คานสมดุลค้างไว้ 1.5 วินาที",
        },
        {
          id: "mo-calc2",
          gate: "calc",
          title: "ยืนยัน: ซ้าย 20 N ที่ 0.50 m และขวาที่ 0.25 m สมดุล",
          hint: "ตั้งแรงฝั่งขวาตามที่คำนวณได้ ให้คานสมดุลค้างไว้ 1.5 วินาที",
        },
      ],
    },
    {
      title: "โจทย์ท้าทาย",
      difficulty: "ท้าทาย",
      format: "puzzle",
      quests: [
        {
          id: "mo-p90",
          title: "คานสมดุลด้วยแรงรวมสองฝั่ง 90 N",
          constraint: "⏱ ภายใน 30 วินาทีหลังกดรีเซ็ต และแรงซ้าย + ขวา = 90 N",
          hint: "แรงที่เป็นไปได้ เช่น 50 + 40 แล้วหาระยะที่ทำให้ F × d เท่ากัน",
        },
        {
          id: "mo-p60",
          title: "สมดุลด้วยแรงรวม 60 N โดยระยะสองฝั่งไม่เท่ากัน",
          constraint: "⏱ ภายใน 30 วินาทีหลังกดรีเซ็ต และมีระยะฝั่งหนึ่งเป็น 0.50 m",
          hint: "ลองแรง 20 N กับ 40 N แล้วคำนวณระยะของแต่ละฝั่ง",
        },
        {
          id: "mo-m15",
          title: "สมดุลโดยโมเมนต์แต่ละฝั่งเท่ากับ 15 N·m",
          constraint: "⏱ ภายใน 30 วินาทีหลังกดรีเซ็ต",
          hint: "F × d = 15 เช่น 30 N × 0.50 m แล้วหาอีกฝั่งที่ได้ค่าเดียวกัน",
        },
      ],
    },
  ],
  6: [
    {
      title: "งานจากการผลัก",
      difficulty: "ง่ายมาก",
      format: "guided",
      steps: [
        "รูปแบบการออกแรงถูกล็อกไว้ที่ \"ผลักไปตามพื้น\"",
        "ตั้งแรง 20 N เลือกระยะทางเป้าหมาย 5 m แล้วกด ▶ เริ่ม",
        "ดูว่างานเพิ่มตามระยะทาง เมื่อถึงเป้าหมาย W = F × s = 20 × 5 = 100 J",
      ],
      quests: [
        {
          id: "wk-run",
          title: "ผลักกล่องจนถึงเป้าหมาย",
          hint: "กด ▶ เริ่ม แล้วรอให้กล่องเคลื่อนที่ถึงเป้าหมาย",
        },
        {
          id: "wk-w100",
          title: "ทำงานได้ตั้งแต่ 100 J",
          hint: "ใช้แรง 20 N ผลักไป 5 m (หรือเพิ่มแรง) ให้ W = F × s ถึง 100 J",
        },
      ],
    },
    {
      title: "ผลัก ยก และถือของเดิน",
      difficulty: "ง่าย",
      format: "free",
      quests: [
        {
          id: "wk-carry",
          title: "ถือกล่องเดินอย่างน้อย 2 m แล้วสังเกตงาน",
          hint: "เลือก \"ถือแล้วเดิน\" แล้วกดเริ่ม สังเกตว่างานเป็น 0 เพราะแรงยกตั้งฉากกับการเคลื่อนที่",
        },
        {
          id: "wk-lift",
          title: "ยกกล่องขึ้นอย่างน้อย 1 m",
          hint: "เลือก \"ยกขึ้นตรง ๆ\" แล้วกดเริ่ม สังเกตว่าแรงยก = mg",
        },
      ],
    },
    {
      title: "เปรียบเทียบแรงกับงาน",
      difficulty: "ปานกลาง",
      format: "table",
      table: {
        columns: ["แรง F (N)", "ระยะทาง s (m)", "งาน W (J)"],
        distinct: 3,
        tableQuestId: "wk-table",
        mcqQuestId: "wk-table-q",
        question: {
          text: "ผลักไปไกลเท่ากัน ถ้าออกแรงเป็น 2 เท่า งานจะเป็นกี่เท่า?",
          options: ["เท่าเดิม", "2 เท่า", "4 เท่า"],
          correct: 1,
          explain: "W = F × s เมื่อ s คงที่ งานแปรผันตรงกับแรง แรง 2 เท่า งานก็ 2 เท่า",
        },
      },
      quests: [
        {
          id: "wk-table",
          title: "บันทึกการผลัก 3 ค่าแรง (ระยะทางเท่ากัน)",
          hint: "เลือกโหมดผลัก ตั้งระยะเป้าหมายเดียวกัน ผลักด้วยแรงต่างกัน แล้วกด 📝 บันทึกผลหลังถึงเป้าหมายทุกครั้ง",
        },
        {
          id: "wk-table-q",
          title: "ตอบคำถามสรุปผลจากตาราง",
          hint: "คำถามจะปรากฏหลังบันทึกผลครบ 3 ค่าแรง",
        },
      ],
    },
    {
      title: "คำนวณงาน",
      difficulty: "ยาก",
      format: "calc",
      calc: {
        "wk-c1": {
          text: "ผลักกล่องด้วยแรง 30 N ไปตามแนวแรง 4 m ทำงานกี่จูล?",
          answer: 120,
          tolerance: 0.01,
          unit: "J",
        },
        "wk-c2": {
          text: "ยกกล่อง 5 kg ขึ้นตรง ๆ สูง 2 m (g = 10 m/s²) ทำงานกี่จูล?",
          answer: 100,
          tolerance: 0.01,
          unit: "J",
        },
      },
      quests: [
        {
          id: "wk-c1",
          gate: "calc",
          title: "ยืนยัน: ผลัก 30 N ไป 4 m",
          hint: "เลือกโหมดผลัก แรง 30 N เป้าหมาย 4 m แล้วกดเริ่ม เทียบงานกับที่คำนวณ",
        },
        {
          id: "wk-c2",
          gate: "calc",
          title: "ยืนยัน: ยกกล่อง 5 kg ขึ้น 2 m",
          hint: "เลือกโหมดยก มวล 5 kg เป้าหมาย 2 m แล้วกดเริ่ม เทียบงานกับที่คำนวณ",
        },
      ],
    },
    {
      title: "โจทย์ท้าทาย",
      difficulty: "ท้าทาย",
      format: "puzzle",
      quests: [
        {
          id: "wk-p1",
          title: "ทำงาน 200 J ด้วยการผลัก",
          constraint: "⏱ ภายใน 30 วินาทีหลังกดรีเซ็ต และแรงผลักไม่เกิน 40 N",
          hint: "W = F × s ถ้า F ไม่เกิน 40 N ต้องผลักไกลเท่าใดจึงได้ 200 J",
        },
        {
          id: "wk-p2",
          title: "ถือกล่องเดิน 5 m ด้วยแรง 100 N แต่ได้งาน 0 J",
          constraint: "⏱ ภายใน 30 วินาทีหลังกดรีเซ็ต",
          hint: "แรงที่ตั้งฉากกับการเคลื่อนที่ไม่ทำงาน",
        },
        {
          id: "wk-p3",
          title: "ยกกล่อง 10 kg ให้ทำงาน 200 J",
          constraint: "⏱ ภายใน 30 วินาทีหลังกดรีเซ็ต",
          hint: "W = mg × h ต้องยกสูงเท่าใด",
        },
      ],
    },
  ],
};

/** ภารกิจย่อยทั้งหมดของด่าน เรียงตามลำดับด่านย่อย */
export const QUESTS = Object.fromEntries(
  (Object.keys(LEVELS) as unknown as StageId[]).map((id) => [
    id,
    LEVELS[id].flatMap((l) => l.quests),
  ])
) as Record<StageId, Quest[]>;

/** ลำดับด่านย่อย (เริ่มที่ 0) ที่กำลังทำอยู่ = ด่านย่อยแรกที่ยังมีภารกิจไม่เสร็จ; null ถ้าครบทั้งหมด */
export function currentLevelIndex(stage: StageId, done: string[]): number | null {
  const idx = LEVELS[stage].findIndex((l) =>
    l.quests.some((q) => !done.includes(q.id))
  );
  return idx === -1 ? null : idx;
}

// ด่านย่อยที่ผู้เล่นกำลังเล่นอยู่ในหน้าห้องทดลอง (ตั้งโดย LabPlayer)
let activeLevel: { stage: StageId; index: number } | null = null;

export function setActiveLevel(stage: StageId, index: number | null): void {
  activeLevel = index === null ? null : { stage, index };
}

export function getActiveLevel(): { stage: StageId; index: number } | null {
  return activeLevel;
}

/** ภารกิจทั้งหมดในด่านย่อยนี้เสร็จแล้วหรือยัง */
export function areLevelQuestsComplete(
  stage: StageId,
  levelIndex: number,
  done: string[]
): boolean {
  return LEVELS[stage][levelIndex].quests.every((q) => done.includes(q.id));
}

/** เลขภารกิจ (เริ่มที่ 1 นับทั้งหัวข้อ) ข้อแรกที่ยังไม่เสร็จในด่านย่อยนี้; null ถ้าครบ */
export function firstUnfinishedInLevel(
  stage: StageId,
  levelIndex: number,
  done: string[]
): number | null {
  const q = LEVELS[stage][levelIndex].quests.find((x) => !done.includes(x.id));
  return q ? QUESTS[stage].indexOf(q) + 1 : null;
}

/** เลขภารกิจ (เริ่มที่ 1 นับทั้งหัวข้อ) ข้อแรกของด่านย่อยนี้ */
export function firstQuestOfLevel(stage: StageId, levelIndex: number): number {
  return QUESTS[stage].indexOf(LEVELS[stage][levelIndex].quests[0]) + 1;
}

/**
 * ภารกิจนี้นับได้หรือยัง:
 * - ต้องอยู่ในด่านย่อยที่กำลังเล่น (ถ้าไม่ได้ตั้งด่านย่อย ใช้ด่านย่อยแรกที่ยังไม่เสร็จ)
 * - ภารกิจแบบ gate "calc" ต้องตอบโจทย์คำนวณถูกก่อน
 */
export function canCompleteQuest(
  stage: StageId,
  questId: string,
  done: string[]
): boolean {
  const level = LEVELS[stage].findIndex((l) =>
    l.quests.some((q) => q.id === questId)
  );
  if (level === -1) return false;
  if (activeLevel && activeLevel.stage === stage) {
    if (level !== activeLevel.index) return false;
  } else {
    const current = currentLevelIndex(stage, done);
    if (current !== null && level > current) return false;
  }
  const quest = LEVELS[stage][level].quests.find((q) => q.id === questId);
  if (quest?.gate === "calc" && !isCalcSolved(questId)) return false;
  return true;
}

const STORAGE_KEY = "motionlab_quests_v1";
export const QUESTS_UPDATED_EVENT = "motionlab:quests-updated";
/** แคชภารกิจถูกแทนที่ด้วยข้อมูลจากเซิร์ฟเวอร์ (ไม่ใช่การทำภารกิจสำเร็จใหม่ จึงแยกจาก QUESTS_UPDATED_EVENT) */
export const QUESTS_SYNCED_EVENT = "motionlab:quests-synced";

let cache: { raw: string | null; ids: string[] } | null = null;

export function getDoneQuestIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (cache && cache.raw === raw) return cache.ids;
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const ids = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
    cache = { raw, ids };
    return ids;
  } catch {
    return [];
  }
}

export function completeQuest(id: string): void {
  if (typeof window === "undefined") return;
  const done = getDoneQuestIds();
  if (done.includes(id)) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...done, id]));
  } catch {
    // ignore storage errors
  }
  saveQuest(id);
  window.dispatchEvent(new CustomEvent(QUESTS_UPDATED_EVENT));
}

export function areQuestsComplete(stage: StageId, done: string[]): boolean {
  return QUESTS[stage].every((q) => done.includes(q.id));
}

/** เลขภารกิจ (เริ่มที่ 1) ข้อแรกที่ยังไม่เสร็จของด่านนั้น; null ถ้าครบแล้ว */
export function firstUnfinishedQuest(
  stage: StageId,
  done: string[]
): number | null {
  const idx = QUESTS[stage].findIndex((q) => !done.includes(q.id));
  return idx === -1 ? null : idx + 1;
}

export function resetQuests(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(QUESTS_UPDATED_EVENT));
}

/** แทนที่แคชภารกิจที่ทำแล้วด้วยข้อมูลจากเซิร์ฟเวอร์ แล้วแจ้ง UI ให้วาดใหม่ */
export function replaceDoneQuests(serverIds: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(new Set(serverIds))));
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(QUESTS_SYNCED_EVENT));
}
