"use client";

import React, { useState } from "react";
import { CheckCircle2, Download, Gamepad2, Hourglass, KeyRound, Pencil, X } from "lucide-react";
import { signInWithGooglePopup } from "@/app/lib/firebase";
import { parseTransferInput } from "@/app/lib/api";
import { notify } from "@/app/lib/notify";
import {
  completeGoogleLogin,
  saveFullName,
  startFreshGuest,
  switchPlayerAccount,
} from "@/app/lib/progress";

interface AuthStartModalProps {
  onClose?: () => void;
  onComplete: () => void;
  initialStep?: "choose" | "name";
  initialAuthType?: "guest" | "google";
}

export function AuthStartModal({
  onClose,
  onComplete,
  initialStep = "choose",
  initialAuthType = "guest",
}: AuthStartModalProps) {
  const [step, setStep] = useState<"choose" | "name">(initialStep);
  const [authType, setAuthType] = useState<"guest" | "google">(initialAuthType);
  const [showGuestCode, setShowGuestCode] = useState(false);
  const [guestCode, setGuestCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);
  const [busyText, setBusyText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    setBusyText("กำลังรอหน้าต่าง Google...");
    try {
      const popup = await signInWithGooglePopup();
      if (!popup.ok) {
        setError(popup.message);
        return;
      }
      setBusyText("กำลังยืนยันบัญชีกับเซิร์ฟเวอร์...");
      const res = await completeGoogleLogin(popup.idToken);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      notify.success("เข้าสู่ระบบด้วย Google แล้ว");
      if (res.needsName) {
        setAuthType("google");
        setStep("name");
      } else {
        onComplete();
      }
    } catch {
      setError("เกิดข้อผิดพลาดระหว่างเชื่อมต่อ Google กรุณาลองใหม่อีกครั้ง");
    } finally {
      setBusy(false);
      setBusyText(null);
    }
  };

  const handleNewGuest = async () => {
    setError(null);
    setBusy(true);
    const started = await startFreshGuest();
    setBusy(false);
    if (!started) return;
    setAuthType("guest");
    setStep("name");
  };

  const handleRestoreGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parseTransferInput(guestCode)) {
      setError("รูปแบบรหัสไม่ถูกต้อง กรุณากรอกรหัส 8 หลัก (เช่น AB3K-9M2P)");
      return;
    }
    setError(null);
    setBusy(true);
    const res = await switchPlayerAccount(guestCode);
    setBusy(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    notify.success("กู้คืนบัญชีเรียบร้อยแล้ว");
    if (res.needsName) {
      setAuthType("guest");
      setStep("name");
    } else {
      onComplete();
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (!trimmed) {
      setError("กรุณากรอกชื่อ–นามสกุลก่อนเข้าสู่เกม");
      return;
    }
    setError(null);
    setBusy(true);
    await saveFullName(trimmed, authType);
    setBusy(false);
    onComplete();
  };

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy && onClose) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-start-title"
    >
      <div className="modal-dialog" style={{ maxWidth: "500px" }}>
        <div className="modal-header">
          <div>
            <h2 id="auth-start-title" style={{ fontSize: "1.15rem", fontWeight: 700 }}>
              {step === "choose"
                ? <><Gamepad2 className="ic" /> เลือกวิธีเชื่อมข้อมูลผู้เล่น</>
                : <><Pencil className="ic" /> กรอกชื่อ–นามสกุล (เข้าใช้งานครั้งแรก)</>}
            </h2>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              {step === "choose"
                ? "เลือกเข้าสู่ระบบด้วย Google หรือเล่นแบบ Guest เพื่อบันทึกความคืบหน้า"
                : "กรุณาระบุชื่อ–นามสกุลจริงก่อนเริ่มทดลองและทำแบบทดสอบ"}
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              className="close-btn"
              onClick={onClose}
              disabled={busy}
              aria-label="ปิด"
            >
              <X className="ic" />
            </button>
          )}
        </div>

        {step === "choose" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {/* 1. Social (Google) */}
            <section
              style={{
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--text-primary)", marginBottom: "4px" }}>
                1. เชื่อมข้อมูลด้วยบัญชี Social
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--text-secondary)", marginBottom: "10px" }}>
                เล่นต่อได้ทุกอุปกรณ์อัตโนมัติเพียงเข้าสู่ระบบด้วยบัญชี Google เดิม
              </p>
              <button
                type="button"
                className="btn"
                disabled={busy}
                onClick={() => void handleGoogle()}
                style={{
                  width: "100%",
                  justifyContent: "center",
                  background: "var(--bg-card)",
                  color: "var(--text-primary)",
                  border: "1px solid var(--border-color)",
                  padding: "10px 14px",
                  fontWeight: 700,
                }}
              >
                <span>🔵</span>
                <span>{busy ? (busyText ?? "กำลังเชื่อมต่อ Google...") : "เข้าสู่ระบบด้วย Google"}</span>
              </button>
            </section>

            {/* 2. Guest */}
            <section
              style={{
                background: "var(--blue-light)",
                border: "1px solid var(--border-color)",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: "0.92rem", color: "var(--text-heading-blue)", marginBottom: "4px" }}>
                2. เล่นแบบ Guest (ผู้เยี่ยมชม)
              </div>
              <p style={{ fontSize: "0.78rem", color: "var(--blue-dark)", marginBottom: "10px" }}>
                ไม่ต้องใช้บัญชี Google และสามารถย้ายเครื่องได้ด้วยรหัส 8 หลัก
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <button
                  type="button"
                  className="btn btn-green"
                  disabled={busy}
                  onClick={() => void handleNewGuest()}
                  style={{ width: "100%", justifyContent: "center", padding: "10px 14px" }}
                >
                  ▶ เริ่มเล่นใหม่แบบ Guest
                </button>

                <button
                  type="button"
                  className="btn btn-slate"
                  disabled={busy}
                  onClick={() => {
                    setShowGuestCode((v) => !v);
                    setError(null);
                  }}
                  style={{
                    width: "100%",
                    justifyContent: "center",
                    padding: "8px 14px",
                    fontSize: "0.84rem",
                  }}
                >
                  <KeyRound className="ic" /> มีบัญชี Guest เดิมแล้ว (ใส่รหัสย้ายเครื่อง 8 หลัก)
                </button>
              </div>

              {showGuestCode && (
                <form
                  onSubmit={handleRestoreGuest}
                  style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "10px" }}
                >
                  <input
                    type="text"
                    value={guestCode}
                    onChange={(e) => setGuestCode(e.target.value)}
                    placeholder="กรอกรหัส 8 หลัก เช่น AB3K-9M2P"
                    aria-label="รหัสย้ายเครื่อง 8 หลัก"
                    disabled={busy}
                    style={{
                      width: "100%",
                      padding: "9px 12px",
                      borderRadius: "8px",
                      border: "1px solid var(--border-color)",
                      fontSize: "0.92rem",
                      fontFamily: "monospace",
                      background: "var(--bg-main)",
                      color: "var(--text-primary)",
                    }}
                  />
                  <button
                    type="submit"
                    className="btn btn-green"
                    disabled={busy || !guestCode.trim()}
                    style={{ padding: "8px 14px", fontSize: "0.84rem", alignSelf: "flex-end" }}
                  >
                    {busy ? <><Hourglass className="ic" /> กำลังตรวจสอบ...</> : <><Download className="ic" /> เชื่อมข้อมูล Guest เดิม</>}
                  </button>
                </form>
              )}
            </section>
          </div>
        ) : (
          <form onSubmit={handleSaveName} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div
              style={{
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <label
                htmlFor="full-name-input"
                style={{ display: "block", fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)", marginBottom: "8px" }}
              >
                ชื่อ–นามสกุล
              </label>
              <input
                id="full-name-input"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="เช่น ด.ช. สมชาย ใจดี"
                maxLength={100}
                autoFocus
                disabled={busy}
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--border-color)",
                  fontSize: "0.95rem",
                  background: "var(--bg-main)",
                  color: "var(--text-primary)",
                }}
              />
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
              {initialStep === "choose" ? (
                <button
                  type="button"
                  className="btn btn-slate"
                  disabled={busy}
                  onClick={() => {
                    setStep("choose");
                    setError(null);
                  }}
                >
                  ← ย้อนกลับ
                </button>
              ) : (
                <span />
              )}
              <button
                type="submit"
                className="btn btn-green"
                disabled={busy || !fullName.trim()}
                style={{ padding: "10px 18px" }}
              >
                {busy ? <><Hourglass className="ic" /> กำลังบันทึก...</> : <><CheckCircle2 className="ic" /> บันทึกและเข้าสู่เกม</>}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div
            style={{
              marginTop: "12px",
              padding: "10px 12px",
              borderRadius: "10px",
              fontSize: "0.84rem",
              fontWeight: 600,
              background: "var(--red-light)",
              color: "var(--text-red-dark)",
              border: "1px solid var(--red-primary)",
            }}
          >
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
