// =========================================================================
// ตัวเชื่อมต่อ MotionLab API (เก็บความคืบหน้าลงฐานข้อมูล)
// ฐานข้อมูล (ผ่าน API) เป็นแหล่งความจริงหลัก ส่วน localStorage เป็นแคชให้ UI อ่านเร็ว
// และเป็น "กล่องส่งออก (outbox)" เก็บรายการที่ยังส่งไม่สำเร็จตอนเชื่อมต่อไม่ได้
// เมื่อกลับมาเชื่อมต่อ รายการค้างจะถูกส่งทีละรายการตามลำดับ แล้วลบออกจาก outbox
// =========================================================================

import { isTeacherMode } from "@/app/lib/teacherMode";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:5011").replace(/\/$/, "");
const PLAYER_KEY = "motionlab_player_id_v1";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TRANSFER_CODE_RE = /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ]{8}$/;

export function isValidPlayerId(id: string): boolean {
  return UUID_RE.test(id.trim());
}

export function normalizeTransferCode(input: string): string | null {
  const clean = input.trim().replace(/[\s-]+/g, "").toUpperCase();
  return TRANSFER_CODE_RE.test(clean) ? clean : null;
}

export type TransferTarget =
  | { kind: "uuid"; id: string }
  | { kind: "code"; code: string };

/** แยกรหัสย้ายเครื่อง 8 หลัก, UUID หรือลิงก์ที่มี ?code= / ?player= */
export function parseTransferInput(input: string): TransferTarget | null {
  const trimmed = input.trim();
  if (isValidPlayerId(trimmed)) return { kind: "uuid", id: trimmed.toLowerCase() };
  const code = normalizeTransferCode(trimmed);
  if (code) return { kind: "code", code };
  try {
    const url = new URL(trimmed);
    const codeParam = url.searchParams.get("code") ?? "";
    const parsedCode = normalizeTransferCode(codeParam);
    if (parsedCode) return { kind: "code", code: parsedCode };
    const playerParam = url.searchParams.get("player")?.trim() ?? "";
    if (isValidPlayerId(playerParam)) return { kind: "uuid", id: playerParam.toLowerCase() };
  } catch {
    // not a URL
  }
  return null;
}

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

/** รหัสผู้เล่นเปลี่ยน (สลับเครื่อง/ล็อกอิน/เริ่มใหม่) → ตัวเลขและข้อสอบที่สุ่มต่อคนต้องคำนวณใหม่ */
export const PLAYER_CHANGED_EVENT = "motionlab:player-changed";

export function setPlayerId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PLAYER_KEY, id.trim().toLowerCase());
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent(PLAYER_CHANGED_EVENT));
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

/** เช็กว่า API และฐานข้อมูลพร้อมใช้งาน (หมดเวลา 8 วินาที) แล้วอัปเดตสถานะ */
export async function checkApi(): Promise<boolean> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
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
  | { kind: "rejected"; status?: number; message?: string }
  /** ต่อไม่ได้/หมดเวลา/เซิร์ฟเวอร์ตอบ 5xx: ลองใหม่ภายหลังได้ */
  | { kind: "failed"; reason?: string };

async function request<T>(method: string, path: string, body?: unknown): Promise<RequestResult<T>> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { "Content-Type": "text/plain;charset=UTF-8" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    if (res.status >= 500) {
      setApiStatus("offline");
      return { kind: "failed", reason: `HTTP ${res.status}` };
    }
    setApiStatus("online");
    if (!res.ok) return { kind: "rejected", status: res.status };
    return { kind: "ok", data: (await res.json()) as T };
  } catch (err) {
    setApiStatus("offline");
    const msg = err instanceof Error ? err.message : "Network error";
    return { kind: "failed", reason: msg };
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
  return call<{ completedStages: number[]; round?: number }>("GET", `/api/players/${id}/progress`);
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

/** ดาวต่อด่าน ("หัวข้อ-ด่านเริ่มที่0" → 1..3) และ streak ที่เซิร์ฟเวอร์เก็บไว้ */
export interface Rewards {
  stars: Record<string, number>;
  /** บอสที่ปราบแล้ว ("1".."6", "final") — เซิร์ฟเวอร์รุ่นเก่าไม่ส่งมา */
  bosses?: string[];
  streak: { last: string; count: number } | null;
}

/** null = เซิร์ฟเวอร์ไม่ตอบ หรือเป็นรุ่นเก่าที่ยังไม่มี endpoint นี้ (ไม่ถือเป็นข้อผิดพลาด) */
export function fetchRewards(id: string | null = getPlayerId()): Promise<Rewards | null> {
  if (!id) return Promise.resolve(null);
  return call<Rewards>("GET", `/api/players/${id}/rewards`);
}

export interface PlayerSnapshot {
  completedStages: number[];
  completedLevels: string[];
  doneQuestIds: string[];
  /** รอบการสุ่มของผู้เล่นที่เซิร์ฟเวอร์เก็บไว้ */
  round: number;
  rewards: Rewards | null;
}

export async function fetchPlayerSnapshot(id: string): Promise<PlayerSnapshot | null> {
  const [progress, levels, quests, rewards] = await Promise.all([
    call<{ completedStages: number[]; round?: number }>("GET", `/api/players/${id}/progress`),
    call<{ completedLevels: string[] }>("GET", `/api/players/${id}/levels`),
    call<{ doneQuestIds: string[] }>("GET", `/api/players/${id}/quests`),
    fetchRewards(id),
  ]);
  if (!progress || !levels || !quests) return null;
  return {
    completedStages: progress.completedStages,
    completedLevels: levels.completedLevels,
    doneQuestIds: quests.doneQuestIds,
    round: typeof progress.round === "number" ? progress.round : 0,
    rewards,
  };
}

export function createTransferCode(): Promise<{ code: string; expiresAt: string } | null> {
  const id = getPlayerId();
  if (!id) return Promise.resolve(null);
  return call<{ code: string; expiresAt: string }>("POST", `/api/players/${id}/transfer-code`);
}

export async function resolveTransferCode(
  code: string
): Promise<{ kind: "ok"; playerId: string } | { kind: "not_found" } | { kind: "failed" }> {
  const normalized = normalizeTransferCode(code);
  if (!normalized) return { kind: "not_found" };
  const r = await request<{ playerId: string }>("GET", `/api/transfer-codes/${normalized}`);
  if (r.kind === "ok") return { kind: "ok", playerId: r.data.playerId };
  if (r.kind === "rejected") return { kind: "not_found" };
  return { kind: "failed" };
}

export interface PlayerProfile {
  playerId: string;
  fullName: string | null;
  authType: "guest" | "google";
  email: string | null;
}

export function fetchPlayerProfile(id: string): Promise<PlayerProfile | null> {
  return call<PlayerProfile>("GET", `/api/players/${id}/profile`);
}

/** บันทึกชื่อผ่าน outbox (ส่งซ้ำเองเมื่อกลับมาออนไลน์) คืน true เมื่อส่งถึงเซิร์ฟเวอร์แล้ว */
export async function savePlayerProfile(
  fullName: string,
  authType: "guest" | "google"
): Promise<boolean> {
  if (!getPlayerId()) return false;
  enqueue({ t: "profile", fullName, authType });
  await pumpOutbox();
  return !getPendingOps().some((o) => o.t === "profile");
}

export interface GoogleAuthResponse {
  playerId: string;
  isNew: boolean;
  fullName: string | null;
  authType: "google";
  email: string | null;
  completedStages: number[];
  completedLevels: string[];
  doneQuestIds: string[];
  stars?: Record<string, number>;
  bosses?: string[];
  streak?: { last: string; count: number } | null;
}

export function getApiUrl(): string {
  return API_URL;
}

export async function loginWithGoogleToken(
  idToken: string
): Promise<
  | { kind: "ok"; data: GoogleAuthResponse }
  | { kind: "rejected"; status?: number }
  | { kind: "failed"; reason?: string }
> {
  return request<GoogleAuthResponse>("POST", "/api/auth/google", { idToken });
}

// ---- outbox: รายการเขียนที่ยังไม่ถึงเซิร์ฟเวอร์ (เก็บใน localStorage ส่งตามลำดับ) ----
export type OutboxOp =
  | { t: "stage"; stage: number }
  | { t: "level"; stage: number; level: number }
  | { t: "quest"; quest: string }
  | {
      t: "quiz";
      stage: number;
      level: number;
      score: number;
      total: number;
      passed: boolean;
      attempt: number;
    }
  | { t: "stars"; stage: number; level: number; stars: number }
  | { t: "streak"; last: string; count: number }
  | { t: "boss"; boss: string }
  | { t: "profile"; fullName: string; authType: "guest" | "google" }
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

export function clearOutbox(): void {
  if (typeof window === "undefined") return;
  writeOutbox([]);
}

function enqueue(op: OutboxOp): void {
  if (typeof window === "undefined" || !getPlayerId()) return;
  // โหมดครูไม่ส่งความคืบหน้า แต่ชื่อเป็นของผู้เล่นในเครื่องเสมอ จึงยังต้องส่ง
  if (isTeacherMode() && op.t !== "profile") return;
  // รีเซ็ตล้างความคืบหน้าทั้งหมดบนเซิร์ฟเวอร์ รายการที่ค้างก่อนหน้าจึงไม่มีความหมายอีกต่อไป (ยกเว้นชื่อ ซึ่งรีเซ็ตไม่ลบ)
  const base = op.t === "reset" ? readOutbox().filter((o) => o.t === "profile") : readOutbox();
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
    case "quiz": {
      // รายการเก่าที่ค้างใน outbox จากเวอร์ชันก่อน (ตอบทีละข้อ ก/ข/ค) ยังส่งได้ตามรูปแบบเดิม
      const legacy = op as unknown as { choice?: string; correct?: boolean };
      if (typeof legacy.choice === "string") {
        return request("POST", `/api/players/${id}/quiz-attempts`, {
          stage: op.stage,
          level: op.level,
          choice: legacy.choice,
          correct: !!legacy.correct,
        });
      }
      return request("POST", `/api/players/${id}/quiz-attempts`, {
        stage: op.stage,
        level: op.level,
        score: op.score,
        total: op.total,
        passed: op.passed,
        attempt: op.attempt,
      });
    }
    case "stars":
      return request("PUT", `/api/players/${id}/stars/${op.stage}/${op.level}`, { stars: op.stars });
    case "boss":
      return request("PUT", `/api/players/${id}/bosses/${encodeURIComponent(op.boss)}`);
    case "streak":
      return request("PUT", `/api/players/${id}/streak`, { last: op.last, count: op.count });
    case "profile":
      return request("PUT", `/api/players/${id}/profile`, { fullName: op.fullName, authType: op.authType });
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

/** ผลแบบทดสอบท้ายด่านย่อยหนึ่งรอบ (ส่งครั้งเดียวเมื่อตอบครบทุกข้อ) */
export function saveQuizAttempt(
  stage: number,
  level: number,
  score: number,
  total: number,
  passed: boolean,
  attempt: number
): void {
  enqueue({ t: "quiz", stage, level, score, total, passed, attempt });
}

/** ดาวที่ดีที่สุดของด่านย่อย (level เริ่มที่ 0) */
export function saveStars(stage: number, level: number, stars: number): void {
  enqueue({ t: "stars", stage, level, stars });
}

/** ปราบบอสแล้ว ("1".."6" หรือ "final") */
export function saveBoss(bossId: string): void {
  enqueue({ t: "boss", boss: bossId });
}

export function saveStreak(last: string, count: number): void {
  enqueue({ t: "streak", last, count });
}

export function resetServerProgress(): void {
  enqueue({ t: "reset" });
}

/** ตรวจรหัสครูกับ API (ไม่เก็บ PIN ไว้ในฝั่งหน้าเว็บ) */
export async function verifyTeacherPin(
  pin: string
): Promise<"ok" | "wrong" | "disabled" | "offline"> {
  const r = await request<{ ok: boolean }>("POST", "/api/teacher/verify", { pin });
  if (r.kind === "ok") return "ok";
  if (r.kind === "rejected") return r.status === 401 ? "wrong" : "disabled";
  return r.reason === "HTTP 503" ? "disabled" : "offline";
}
