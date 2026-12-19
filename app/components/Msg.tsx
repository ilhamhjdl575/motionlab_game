import React from "react";
import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

/** ข้อความสถานะ: ขึ้นต้นด้วย "ok:", "err:" หรือ "warn:" เพื่อเลือก icon */
export function Msg({ text }: { text: string }) {
  const m = /^(ok|err|warn):\s?/.exec(text);
  if (!m) return <>{text}</>;
  const rest = text.slice(m[0].length);
  const Icon = m[1] === "ok" ? CheckCircle2 : m[1] === "err" ? XCircle : AlertTriangle;
  return (
    <>
      <Icon className="ic" /> {rest}
    </>
  );
}
