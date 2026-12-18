// =========================================================================
// ระบบ Quest (เป้าหมายการทดลอง) ของแต่ละด่าน
// lab ต่างๆ เรียก completeQuest(id) เมื่อนักเรียนทำเงื่อนไขสำเร็จ
// =========================================================================
import { StageId } from "@/app/lib/stages";
import { saveQuest } from "@/app/lib/api";

export interface Quest {
  id: string;
  title: string;
  hint: string;
}

export const QUESTS: Record<StageId, Quest[]> = {
  1: [
    {
      id: "nf-balance",
      title: "ทำให้แรงสมดุล",
      hint: "ใส่แรงทั้งสองฝั่งให้เท่ากัน (ไม่เป็น 0) แล้วกด Go — กล่องควรไม่เร่ง (ΣF = 0)",
    },
    {
      id: "nf-acc2",
      title: "สร้างความเร่ง 2.0 m/s²",
      hint: "ใช้กล่อง 10 kg ปรับแรงให้แรงลัพธ์ = 20 N แล้วกด Go (a = ΣF / m)",
    },
    {
      id: "nf-mass",
      title: "เทียบผลของมวล",
      hint: "ใช้แรงลัพธ์ไม่เป็น 0 แล้วกด Go กับกล่อง 5 kg และ 20 kg — มวลมากเร่งได้ช้ากว่า",
    },
  ],
  2: [
    {
      id: "map-m1",
      title: "ภารกิจ 1: ไปถึงโรงเรียน",
      hint: "เลือกภารกิจที่ 1 แล้วเดินด้วยปุ่มลูกศรจากบ้านไปโรงเรียน",
    },
    {
      id: "map-m2",
      title: "ภารกิจ 2: ระยะทาง ≥ 80 m แต่กระจัด 0 m",
      hint: "เลือกภารกิจที่ 2 เดินวนแล้วกลับมาจุดเริ่มต้น",
    },
    {
      id: "map-m3",
      title: "ภารกิจ 3: กระจัด 50 m (30 + 40)",
      hint: "เลือกภารกิจที่ 3 เดินแนวตั้งฉากให้ระยะทางรวม 70 m และกระจัด 50 m",
    },
  ],
  3: [
    {
      id: "sp-speed10",
      title: "เร่งยานให้ถึง 10 m/s",
      hint: "กดปุ่มจุดไอพ่น (หรือลูกศรซ้าย/ขวา) ค้างไว้จนความเร็วถึง 10 m/s",
    },
    {
      id: "sp-coast",
      title: "ปิดเครื่องแล้วลอยต่อ 3 วินาที",
      hint: "เร่งให้ได้ความเร็ว ≥ 5 m/s แล้วปล่อยปุ่ม สังเกตว่าความเร็วไม่ลด (กฎข้อ 1)",
    },
    {
      id: "sp-mass",
      title: "เทียบมวลยาน",
      hint: "เร่งยานให้ถึง 5 m/s ด้วยมวลอย่างน้อย 2 ค่า (เช่น เบา และ หนัก) แล้วเทียบเวลาที่ใช้",
    },
  ],
};

const STORAGE_KEY = "motionlab_quests_v1";
export const QUESTS_UPDATED_EVENT = "motionlab:quests-updated";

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

export function resetQuests(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(QUESTS_UPDATED_EVENT));
}

/** ผสาน quest ที่ทำแล้วจากเซิร์ฟเวอร์เข้ากับ localStorage */
export function mergeDoneQuests(serverIds: string[]): void {
  if (typeof window === "undefined") return;
  const merged = Array.from(new Set([...getDoneQuestIds(), ...serverIds]));
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // ignore
  }
}
