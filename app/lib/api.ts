// =========================================================================
// ตัวเชื่อมต่อ MotionLab API (เก็บความคืบหน้าลงฐานข้อมูล)
// localStorage ยังเป็นแคชหลักของ UI — ฟังก์ชันที่นี่ทำงานแบบ "best effort"
// ถ้า API ล่ม เกมยังเล่นต่อได้ และจะซิงก์รอบถัดไปที่โหลดหน้า
// =========================================================================

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:5011").replace(/\/$/, "");
const PLAYER_KEY = "motionlab_player_id_v1";

export function getPlayerId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    let id = window.localStorage.getItem(PLAYER_KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(PLAYER_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

// ---- สถานะการเชื่อมต่อ API (ให้ UI แสดงป้ายบอกผู้เล่น) ----
export type ApiStatus = "checking" | "online" | "offline";

let apiStatus: ApiStatus = "checking";
const statusListeners = new Set<() => void>();

function setApiStatus(next: ApiStatus): void {
  if (next === apiStatus) return;
  apiStatus = next;
  statusListeners.forEach((fn) => fn());
}

export function getApiStatus(): ApiStatus {
  return apiStatus;
}

export function subscribeApiStatus(cb: () => void): () => void {
  statusListeners.add(cb);
  return () => statusListeners.delete(cb);
}

/** เช็กว่า API และฐานข้อมูลพร้อมใช้งาน (หมดเวลา 3 วินาที) แล้วอัปเดตสถานะ */
export async function checkApi(): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 3000);
  try {
    const res = await fetch(`${API_URL}/api/health/db`, { signal: ctrl.signal });
    setApiStatus(res.ok ? "online" : "offline");
    return res.ok;
  } catch {
    setApiStatus("offline");
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    // 5xx = เซิร์ฟเวอร์/ฐานข้อมูลมีปัญหา; 4xx = คำขอไม่ถูกต้อง (เซิร์ฟเวอร์ยังทำงานอยู่)
    setApiStatus(res.status >= 500 ? "offline" : "online");
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    setApiStatus("offline");
    return null;
  }
}

export function fetchServerProgress() {
  const id = getPlayerId();
  if (!id) return Promise.resolve(null);
  return call<{ completedStages: number[] }>("GET", `/api/players/${id}/progress`);
}

export function fetchServerLevels() {
  const id = getPlayerId();
  if (!id) return Promise.resolve(null);
  return call<{ completedLevels: string[] }>("GET", `/api/players/${id}/levels`);
}

export function fetchServerQuests() {
  const id = getPlayerId();
  if (!id) return Promise.resolve(null);
  return call<{ doneQuestIds: string[] }>("GET", `/api/players/${id}/quests`);
}

export function saveStage(stageId: number): void {
  const id = getPlayerId();
  if (id) void call("PUT", `/api/players/${id}/progress/stages/${stageId}`);
}

/** ด่านย่อยที่ผ่าน (level เริ่มที่ 0) */
export function saveLevel(stageId: number, level: number): void {
  const id = getPlayerId();
  if (id) void call("PUT", `/api/players/${id}/levels/${stageId}/${level}`);
}

export function saveQuest(questId: string): void {
  const id = getPlayerId();
  if (id) void call("PUT", `/api/players/${id}/quests/${encodeURIComponent(questId)}`);
}

export function saveQuizAttempt(stage: number, level: number, choice: string, correct: boolean): void {
  const id = getPlayerId();
  if (id) void call("POST", `/api/players/${id}/quiz-attempts`, { stage, level, choice, correct });
}

export function resetServerProgress(): void {
  const id = getPlayerId();
  if (id) void call("DELETE", `/api/players/${id}/progress`);
}
