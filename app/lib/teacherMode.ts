// =========================================================================
// โหมดครู: เปิดทุกหัวข้อ/ทุกด่านย่อยโดยไม่ต้องเล่นตามลำดับ
// - สถานะเก็บใน sessionStorage (ปิดแท็บ = ออกจากโหมดครู)
// - ความคืบหน้าขณะเป็นครูเก็บใน sessionStorage แยกจากของนักเรียน และไม่ส่งขึ้นเซิร์ฟเวอร์
// - ไม่มีลิงก์จากหน้าใดไปยัง /teacher; การยืนยัน PIN ทำที่ API (POST /api/teacher/verify)
// =========================================================================
const TEACHER_KEY = "motionlab_teacher_v1";
export const TEACHER_MODE_EVENT = "motionlab:teacher-mode";

export function isTeacherMode(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.sessionStorage.getItem(TEACHER_KEY) === "1";
  } catch {
    return false;
  }
}

/** ที่เก็บความคืบหน้า: โหมดครูใช้ sessionStorage (ชั่วคราว) ไม่แตะข้อมูลของนักเรียนใน localStorage */
export function getStore(): Storage {
  return isTeacherMode() ? window.sessionStorage : window.localStorage;
}

export function subscribeTeacherMode(cb: () => void) {
  window.addEventListener(TEACHER_MODE_EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(TEACHER_MODE_EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function emitAll(): void {
  window.dispatchEvent(new CustomEvent(TEACHER_MODE_EVENT));
  // ให้ทุกส่วนของ UI อ่านค่าจากที่เก็บใหม่
  for (const name of [
    "motionlab:progress-updated",
    "motionlab:levels-updated",
    "motionlab:quests-synced",
    "motionlab:quiz-updated",
  ]) {
    window.dispatchEvent(new CustomEvent(name));
  }
}

/** เรียกหลังตรวจ PIN กับ API สำเร็จแล้วเท่านั้น */
export function setTeacherMode(on: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (on) window.sessionStorage.setItem(TEACHER_KEY, "1");
    else {
      // ล้างข้อมูลชั่วคราวของครูทั้งหมดเมื่อออก
      window.sessionStorage.clear();
    }
  } catch {
    // ignore
  }
  emitAll();
}
