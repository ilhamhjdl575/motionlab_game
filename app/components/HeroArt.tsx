/** ภาพประกอบหน้าแรก: ลูกบอลถูกแรงสองฝั่งดึง ลูกศรเวกเตอร์ขยับเบา ๆ (CSS ล้วน) */
export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 360 120" role="img" aria-label="ลูกบอลถูกแรงสองข้างกระทำ">
      <rect x="10" y="98" width="340" height="10" rx="5" fill="#bae6fd" />
      <g className="hero-ball">
        <circle cx="180" cy="76" r="22" fill="#f97316" stroke="#fff" strokeWidth="4" />
        <path d="M164 70 Q180 60 196 70" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>
      <g className="hero-arrow left">
        <line x1="150" y1="76" x2="86" y2="76" stroke="#2563eb" strokeWidth="8" strokeLinecap="round" />
        <polygon points="76,76 96,64 96,88" fill="#2563eb" />
        <text x="104" y="60" fontSize="14" fontWeight="800" fill="#1d4ed8">F₁</text>
      </g>
      <g className="hero-arrow right">
        <line x1="210" y1="76" x2="274" y2="76" stroke="#16a34a" strokeWidth="8" strokeLinecap="round" />
        <polygon points="284,76 264,64 264,88" fill="#16a34a" />
        <text x="246" y="60" fontSize="14" fontWeight="800" fill="#15803d">F₂</text>
      </g>
    </svg>
  );
}
