"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Globe, Hourglass, Pencil, UserRound, X } from "lucide-react";
import { notify } from "@/app/lib/notify";
import { saveFullName } from "@/app/lib/progress";

interface EditNameModalProps {
  currentName: string;
  authType: "guest" | "google";
  email?: string | null;
  onClose: () => void;
}

export function EditNameModal({
  currentName,
  authType,
  email,
  onClose,
}: EditNameModalProps) {
  const [fullName, setFullName] = useState(currentName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  const trimmed = fullName.trim();
  const unchanged = trimmed === currentName.trim();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmed) {
      setError("กรุณากรอกชื่อ–นามสกุล");
      return;
    }
    if (unchanged) {
      onClose();
      return;
    }
    setError(null);
    setBusy(true);
    try {
      const synced = await saveFullName(trimmed, authType);
      if (synced) {
        notify.success("บันทึกชื่อ–นามสกุลเรียบร้อยแล้ว");
      } else {
        notify.warn("บันทึกชื่อบนเครื่องแล้ว จะส่งขึ้นเซิร์ฟเวอร์ให้เองเมื่อกลับมาออนไลน์");
      }
      onClose();
    } catch {
      setError("เกิดข้อผิดพลาดระหว่างบันทึกชื่อ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-name-title"
    >
      <div className="modal-dialog" style={{ maxWidth: "480px" }}>
        <div className="modal-header">
          <div>
            <h2 id="edit-name-title" style={{ fontSize: "1.12rem", fontWeight: 700 }}>
              <Pencil className="ic" /> แก้ไขชื่อ–นามสกุล
            </h2>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              อัปเดตชื่อ–นามสกุลที่แสดงและบันทึกในระบบ
            </div>
          </div>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            disabled={busy}
            aria-label="ปิด"
          >
            <X className="ic" />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div
            style={{
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "12px",
              padding: "14px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.78rem",
                color: "var(--text-secondary)",
                marginBottom: "10px",
              }}
            >
              {authType === "google" ? (
                <>
                  <Globe className="ic" />
                  <span>บัญชี Google{email ? ` (${email})` : ""}</span>
                </>
              ) : (
                <>
                  <UserRound className="ic" />
                  <span>บัญชี Guest (ผู้เยี่ยมชม)</span>
                </>
              )}
            </div>

            <label
              htmlFor="edit-full-name-input"
              style={{
                display: "block",
                fontWeight: 700,
                fontSize: "0.9rem",
                color: "var(--text-primary)",
                marginBottom: "8px",
              }}
            >
              ชื่อ–นามสกุล
            </label>
            <input
              id="edit-full-name-input"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError(null);
              }}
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

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
            <button
              type="button"
              className="btn btn-slate"
              onClick={onClose}
              disabled={busy}
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="btn btn-green"
              disabled={busy || !trimmed || unchanged}
              style={{ padding: "10px 18px" }}
            >
              {busy ? (
                <>
                  <Hourglass className="ic" /> กำลังบันทึก...
                </>
              ) : (
                <>
                  <CheckCircle2 className="ic" /> บันทึกชื่อ
                </>
              )}
            </button>
          </div>
        </form>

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
