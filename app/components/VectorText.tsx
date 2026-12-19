import React from "react";

/** แปลงสัญลักษณ์เวกเตอร์ (เช่น v⃗, s⃗ ที่ใช้ U+20D7) เป็น <span className="vec"> */
export function renderVectorText(text: string): React.ReactNode {
  const parts = text.split(/([A-Za-z]\u20d7)/g);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    part.length === 2 && part[1] === "\u20d7" ? (
      <span key={i} className="vec">
        {part[0]}
      </span>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}
