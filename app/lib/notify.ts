"use client";

import { toast, type ToastOptions } from "react-toastify";

/** helper แจ้งเตือนเดียวของแอป: toast = เบา ไม่บล็อก · dialog (swal) = ต้องยืนยัน/เหตุการณ์สำคัญ */
const base: ToastOptions = { autoClose: 3000 };

function show(kind: "success" | "error" | "warning" | "info", msg: string, opts?: ToastOptions) {
  // toastId = ข้อความ → ข้อความเดียวกันไม่ซ้อนกันหลายอัน
  toast[kind](msg, { ...base, toastId: opts?.toastId ?? `${kind}:${msg}`, ...opts });
}

export const notify = {
  success: (m: string, o?: ToastOptions) => show("success", m, o),
  error: (m: string, o?: ToastOptions) => show("error", m, o),
  warn: (m: string, o?: ToastOptions) => show("warning", m, o),
  info: (m: string, o?: ToastOptions) => show("info", m, o),
};

type DialogIcon = "success" | "error" | "warning" | "info" | "question";

async function swal() {
  return (await import("sweetalert2")).default;
}

export async function confirmDialog(o: {
  title: string;
  text?: string;
  icon?: DialogIcon;
  confirmText?: string;
  cancelText?: string;
}): Promise<boolean> {
  const Swal = await swal();
  const r = await Swal.fire({
    title: o.title,
    text: o.text,
    icon: o.icon ?? "warning",
    showCancelButton: true,
    confirmButtonText: o.confirmText ?? "ยืนยัน",
    cancelButtonText: o.cancelText ?? "ยกเลิก",
    confirmButtonColor: "#dc2626",
    cancelButtonColor: "#64748b",
    reverseButtons: true,
    focusCancel: true,
  });
  return r.isConfirmed;
}

export async function alertDialog(o: {
  title: string;
  text?: string;
  icon?: DialogIcon;
  confirmText?: string;
}): Promise<void> {
  const Swal = await swal();
  await Swal.fire({
    title: o.title,
    text: o.text,
    icon: o.icon ?? "success",
    confirmButtonText: o.confirmText ?? "ตกลง",
    confirmButtonColor: "#2563eb",
  });
}
