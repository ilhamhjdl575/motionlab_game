// =========================================================================
// ตัวเชื่อมต่อ MotionLab API (เก็บความคืบหน้าลงฐานข้อมูล)
// ฐานข้อมูล (ผ่าน API) เป็นแหล่งความจริงหลัก ส่วน localStorage เป็นแคชให้ UI อ่านเร็ว
// และเป็น "กล่องส่งออก (outbox)" เก็บรายการที่ยังส่งไม่สำเร็จตอนเชื่อมต่อไม่ได้
// เมื่อกลับมาเชื่อมต่อ รายการค้างจะถูกส่งทีละรายการตามลำดับ แล้วลบออกจาก outbox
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

type RequestResult<T> =
  | { kind: "ok"; data: T }
  /** เซิร์ฟเวอร์ตอบ 4xx: คำขอไม่ถูกต้อง ส่งซ้ำก็ไม่สำเร็จ */
  | { kind: "rejected" }
  /** ต่อไม่ได้/หมดเวลา/เซิร์ฟเวอร์ตอบ 5xx: ลองใหม่ภายหลังได้ */
  | { kind: "failed" };

async function request<T>(method: string, path: string, body?: unknown): Promise<RequestResult<T>> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    if (res.status >= 500) {
      setApiStatus("offline");
      return { kind: "failed" };
    }
    setApiStatus("online");
    if (!res.ok) return { kind: "rejected" };
    return { kind: "ok", data: (await res.json()) as T };
  } catch {
    setApiStatus("offline");
    return { kind: "failed" };
  } finally {
    clearTimeout(timer);
  }
}

async function call<T>(method: string, path: string, body?: unknown): Promise<T | null> {
  const r = await request<T>(method, path, body);
  return r.kind === "ok" ? r.data : null;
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

// ---- outbox: รายการเขียนที่ยังไม่ถึงเซิร์ฟเวอร์ (เก็บใน localStorage ส่งตามลำดับ) ----
export type OutboxOp =
  | { t: "stage"; stage: number }
  | { t: "level"; stage: number; level: number }
  | { t: "quest"; quest: string }
  | { t: "quiz"; stage: number; level: number; choice: string; correct: boolean }
  | { t: "reset" };
type StoredOp = OutboxOp & { id: string };

const OUTBOX_KEY = "motionlab_outbox_v1";
const OUTBOX_MAX = 500;
export const OUTBOX_EVENT = "motionlab:outbox-changed";

function readOutbox(): StoredOp[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(OUTBOX_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as StoredOp[]) : [];
  } catch {
    return [];
  }
}

function writeOutbox(ops: StoredOp[]): void {
  try {
    if (ops.length === 0) window.localStorage.removeItem(OUTBOX_KEY);
    else window.localStorage.setItem(OUTBOX_KEY, JSON.stringify(ops.slice(-OUTBOX_MAX)));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(OUTBOX_EVENT));
}

/** รายการที่ยังรอส่ง (ใช้ซ้อนทับข้อมูลจากเซิร์ฟเวอร์ตอนดึงมาแทนที่แคช) */
export function getPendingOps(): OutboxOp[] {
  return readOutbox();
}

function enqueue(op: OutboxOp): void {
  if (typeof window === "undefined" || !getPlayerId()) return;
  // รีเซ็ตล้างทุกอย่างบนเซิร์ฟเวอร์ รายการเขียนก่อนหน้าที่ยังค้างจึงไม่มีความหมายอีกต่อไป
  const base = op.t === "reset" ? [] : readOutbox();
  writeOutbox([...base, { ...op, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) }]);
  void pumpOutbox();
}

function runOp(op: OutboxOp): Promise<RequestResult<unknown>> {
  const id = getPlayerId();
  if (!id) return Promise.resolve({ kind: "rejected" });
  switch (op.t) {
    case "stage":
      return request("PUT", `/api/players/${id}/progress/stages/${op.stage}`);
    case "level":
      return request("PUT", `/api/players/${id}/levels/${op.stage}/${op.level}`);
    case "quest":
      return request("PUT", `/api/players/${id}/quests/${encodeURIComponent(op.quest)}`);
    case "quiz":
      return request("POST", `/api/players/${id}/quiz-attempts`, {
        stage: op.stage,
        level: op.level,
        choice: op.choice,
        correct: op.correct,
      });
    case "reset":
      return request("DELETE", `/api/players/${id}/progress`);
  }
}

let pumping = false;
let current: Promise<boolean> = Promise.resolve(true);

/**
 * ส่งรายการใน outbox ทีละรายการตามลำดับ คืน true เมื่อ outbox ว่าง
 * ถ้าเชื่อมต่อไม่ได้จะหยุดและเก็บรายการที่เหลือไว้ (เรียกซ้ำได้เมื่อกลับมาออนไลน์)
 */
export function pumpOutbox(): Promise<boolean> {
  if (pumping) return current;
  pumping = true;
  current = (async () => {
    try {
      for (;;) {
        const op = readOutbox()[0];
        if (!op) return true;
        const res = await runOp(op);
        if (res.kind === "failed") return false;
        // สำเร็จ หรือถูกปฏิเสธ (4xx) → เอาออกจาก outbox
        writeOutbox(readOutbox().filter((o) => o.id !== op.id));
      }
    } finally {
      pumping = false;
    }
  })();
  return current;
}

export function saveStage(stageId: number): void {
  enqueue({ t: "stage", stage: stageId });
}

/** ด่านย่อยที่ผ่าน (level เริ่มที่ 0) */
export function saveLevel(stageId: number, level: number): void {
  enqueue({ t: "level", stage: stageId, level });
}

export function saveQuest(questId: string): void {
  enqueue({ t: "quest", quest: questId });
}

export function saveQuizAttempt(stage: number, level: number, choice: string, correct: boolean): void {
  enqueue({ t: "quiz", stage, level, choice, correct });
}

export function resetServerProgress(): void {
  enqueue({ t: "reset" });
}
