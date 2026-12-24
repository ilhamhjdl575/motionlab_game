"use client";

import React, { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Clipboard, Download, Hourglass, Link2, RefreshCw, Smartphone, X } from "lucide-react";
import { createTransferCode, parseTransferInput, pumpOutbox } from "@/app/lib/api";
import { switchPlayerAccount } from "@/app/lib/progress";
import { notify } from "@/app/lib/notify";

interface DeviceSyncModalProps {
  onClose: () => void;
}

function formatShortCode(code: string): string {
  return code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code;
}

export function DeviceSyncModal({ onClose }: DeviceSyncModalProps) {
  const [shortCode, setShortCode] = useState<string>("");
  const [generating, setGenerating] = useState(true);
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [inputCode, setInputCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const generateCode = useCallback(async () => {
    setGenerating(true);
    await pumpOutbox();
    const res = await createTransferCode();
    setGenerating(false);
    if (res) {
      setShortCode(res.code);
    } else {
      setShortCode("");
    }
  }, []);

  useEffect(() => {
    let active = true;
    void (async () => {
      await pumpOutbox();
      const res = await createTransferCode();
      if (!active) return;
      setGenerating(false);
      if (res) setShortCode(res.code);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  const copyText = async (kind: "code" | "link") => {
    if (!shortCode) return;
    const text =
      kind === "code"
        ? formatShortCode(shortCode)
        : `${window.location.origin}/select?code=${shortCode}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 2500);
    } catch {
      notify.warn("ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกรหัสด้วยตนเอง");
    }
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!parseTransferInput(inputCode)) {
      setStatus({
        type: "err",
        text: "รูปแบบรหัสไม่ถูกต้อง กรุณากรอกรหัส 8 หลัก (เช่น AB3K-9M2P) หรือลิงก์สลับเครื่อง",
      });
      return;
    }

    setBusy(true);
    setStatus(null);
    const res = await switchPlayerAccount(inputCode);
    setBusy(false);

    if (!res.ok) {
      setStatus({ type: "err", text: res.message });
      return;
    }

    setInputCode("");
    notify.success("นำเข้าความคืบหน้าเรียบร้อยแล้ว");
    setStatus({
      type: "ok",
      text: "นำเข้าความคืบหน้าเรียบร้อยแล้ว! ข้อมูลบนเครื่องนี้ถูกอัปเดตตามรหัสที่ระบุ",
    });
    void generateCode();
  };

  return (
    <div
      className="modal-backdrop open"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="device-sync-title"
    >
      <div className="modal-dialog" style={{ maxWidth: "540px" }}>
        <div className="modal-header">
          <div>
            <h2 id="device-sync-title" style={{ fontSize: "1.12rem", fontWeight: 700 }}>
              <Smartphone className="ic" /> ย้ายข้อมูล / สลับอุปกรณ์
            </h2>
            <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
              เล่นต่อบนมือถือ แท็บเล็ต หรือคอมพิวเตอร์อีกเครื่องด้วยรหัส 8 หลัก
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

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <section
            style={{
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-subtle)",
              borderRadius: "12px",
              padding: "14px",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-primary)", marginBottom: "6px" }}>
              1. รหัสย้ายเครื่องของอุปกรณ์นี้ (ใช้ได้ 24 ชั่วโมง)
            </div>
            <div
              style={{
                fontFamily: "monospace",
                fontSize: "1.45rem",
                fontWeight: 800,
                letterSpacing: "0.12em",
                textAlign: "center",
                background: "var(--bg-card)",
                border: "1px solid var(--border-color)",
                borderRadius: "10px",
                padding: "12px",
                color: shortCode ? "var(--text-primary)" : "var(--text-muted)",
                userSelect: "all",
              }}
            >
              {generating
                ? "กำลังสร้างรหัส..."
                : shortCode
                ? formatShortCode(shortCode)
                : "ต้องเชื่อมต่อ API เพื่อสร้างรหัส 8 หลัก"}
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" }}>
              <button
                type="button"
                className="btn btn-slate"
                style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                onClick={() => void copyText("code")}
                disabled={!shortCode || generating}
              >
                {copied === "code" ? <><CheckCircle2 className="ic" /> คัดลอกรหัสแล้ว</> : <><Clipboard className="ic" /> คัดลอกรหัส</>}
              </button>
              <button
                type="button"
                className="btn btn-slate"
                style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                onClick={() => void copyText("link")}
                disabled={!shortCode || generating}
              >
                {copied === "link" ? <><CheckCircle2 className="ic" /> คัดลอกลิงก์แล้ว</> : <><Link2 className="ic" /> คัดลอกลิงก์</>}
              </button>
              <button
                type="button"
                className="btn btn-slate"
                style={{ padding: "6px 12px", fontSize: "0.8rem" }}
                onClick={() => void generateCode()}
                disabled={generating}
              >
                <RefreshCw className="ic" /> สร้างรหัสใหม่
              </button>
            </div>
          </section>

          <section
            style={{
              background: "var(--blue-light)",
              border: "1px solid var(--border-color)",
              borderRadius: "12px",
              padding: "14px",
            }}
          >
            <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--text-heading-blue)", marginBottom: "6px" }}>
              2. นำเข้าข้อมูลจากอุปกรณ์อื่น
            </div>
            <p style={{ fontSize: "0.78rem", color: "var(--blue-dark)", marginBottom: "10px", lineHeight: 1.5 }}>
              กรอกรหัส 8 หลัก หรือวางลิงก์จากเครื่องเดิม (การนำเข้าจะแทนที่ความคืบหน้าบนเครื่องนี้)
            </p>
            <form onSubmit={handleImport} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <input
                type="text"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                placeholder="เช่น AB3K-9M2P หรือลิงก์สลับเครื่อง..."
                aria-label="รหัสย้ายเครื่อง 8 หลักหรือลิงก์สลับเครื่อง"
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
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px" }}>
                <button
                  type="submit"
                  className="btn btn-green"
                  disabled={busy || !inputCode.trim()}
                  style={{ padding: "8px 14px", fontSize: "0.84rem" }}
                >
                  {busy ? <><Hourglass className="ic" /> กำลังดึงข้อมูล...</> : <><Download className="ic" /> นำเข้าความคืบหน้า</>}
                </button>
              </div>
            </form>
          </section>

          {status && (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: "10px",
                fontSize: "0.84rem",
                fontWeight: 600,
                background: status.type === "ok" ? "var(--green-light)" : "var(--red-light)",
                color: status.type === "ok" ? "var(--text-emerald)" : "var(--text-red-dark)",
                border: `1px solid ${status.type === "ok" ? "var(--green-primary)" : "var(--red-primary)"}`,
              }}
            >
              {status.text}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
