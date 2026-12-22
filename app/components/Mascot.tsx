export type MascotMood = "happy" | "oops" | "cheer";

/** "น้องมวล" มาสคอตกล่องมวลหน้าตายิ้ม เปลี่ยนอารมณ์ตามผลตอบ */
export function Mascot({ mood = "happy", size = 56 }: { mood?: MascotMood; size?: number }) {
  const mouth =
    mood === "oops" ? "M22 42 Q32 36 42 42" : mood === "cheer" ? "M20 38 Q32 52 44 38 Z" : "M22 39 Q32 47 42 39";
  return (
    <svg className={`mascot mascot-${mood}`} width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="8" width="52" height="50" rx="16" fill="#38bdf8" stroke="#fff" strokeWidth="3" />
      <rect x="6" y="8" width="52" height="50" rx="16" fill="none" stroke="#0369a1" strokeWidth="1.5" opacity=".4" />
      {mood === "oops" ? (
        <>
          <path d="M16 28 L27 22 M48 28 L37 22" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="22" cy="32" r="3.2" fill="#0f172a" />
          <circle cx="42" cy="32" r="3.2" fill="#0f172a" />
        </>
      ) : mood === "cheer" ? (
        <>
          <path d="M17 31 Q22 24 27 31 M37 31 Q42 24 47 31" stroke="#0f172a" strokeWidth="3.2" fill="none" strokeLinecap="round" />
          <path d="M32 4 L34 9 L39 9 L35 12 L37 17 L32 14 L27 17 L29 12 L25 9 L30 9 Z" fill="#fbbf24" />
        </>
      ) : (
        <>
          <circle cx="22" cy="30" r="3.4" fill="#0f172a" />
          <circle cx="42" cy="30" r="3.4" fill="#0f172a" />
          <circle cx="23" cy="29" r="1.1" fill="#fff" />
          <circle cx="43" cy="29" r="1.1" fill="#fff" />
        </>
      )}
      <path d={mouth} fill={mood === "cheer" ? "#be123c" : "none"} stroke="#0f172a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="38" r="4" fill="#fb7185" opacity=".55" />
      <circle cx="50" cy="38" r="4" fill="#fb7185" opacity=".55" />
    </svg>
  );
}
