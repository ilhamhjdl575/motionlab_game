import React from "react";

/** ภาพฉากเกมหน้าแรก: ลานทดลองแรง 2.5D มีกล่องมวล ลูกบอล ลูกศรแรง และเนินเขา (CSS animation ล้วน) */
export function HeroArt() {
  return (
    <svg
      className="hero-art-scene"
      viewBox="0 0 420 175"
      role="img"
      aria-label="ฉากจำลองแรงในชีวิตประจำวัน ลูกบอลและลูกศรแรงสองข้างกระทำ"
    >
      <defs>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id="ha-ball" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ea580c" />
        </linearGradient>
        <linearGradient id="ha-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>
      </defs>

      {/* ท้องฟ้า + แสงอาทิตย์ */}
      <rect x="0" y="0" width="420" height="175" rx="20" fill="url(#ha-sky)" />
      <circle cx="364" cy="34" r="24" fill="#fef08a" opacity="0.65" />
      <circle cx="364" cy="34" r="14" fill="#fde047" />

      {/* เมฆนุ่ม ๆ */}
      <g fill="#ffffff" opacity="0.82">
        <ellipse cx="78" cy="36" rx="28" ry="11" />
        <ellipse cx="98" cy="34" rx="18" ry="9" />
        <ellipse cx="268" cy="28" rx="24" ry="9" />
      </g>

      {/* เนินเขาไกล */}
      <path d="M0 132 Q110 88 220 124 T420 116 L420 175 L0 175 Z" fill="#86efac" opacity="0.6" />
      <path d="M0 138 Q140 114 270 134 T420 126 L420 175 L0 175 Z" fill="url(#ha-ground)" />

      {/* รางทดลอง */}
      <rect x="26" y="132" width="368" height="14" rx="7" fill="#e2e8f0" stroke="#64748b" strokeWidth="2.5" />
      <line x1="210" y1="132" x2="210" y2="146" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 2" />

      {/* เชือกดึง */}
      <line x1="92" y1="106" x2="328" y2="106" stroke="#92400e" strokeWidth="4.5" strokeLinecap="round" />

      {/* เงาใต้ลูกบอล */}
      <ellipse cx="210" cy="133" rx="26" ry="5" fill="#0f172a" opacity="0.2" className="hero-ball-shadow" />

      {/* ลูกบอลฟิสิกส์กลิ้งไปมา */}
      <g className="hero-ball">
        <circle cx="210" cy="106" r="26" fill="url(#ha-ball)" stroke="#ffffff" strokeWidth="4" />
        <circle cx="201" cy="96" r="6" fill="#ffffff" opacity="0.4" />
        <path d="M192 100 Q210 88 228 100" stroke="#ffffff" strokeWidth="3" fill="none" strokeLinecap="round" />
        <text x="210" y="114" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">m</text>
      </g>

      {/* ลูกศรแรงฝั่งซ้าย F1 */}
      <g className="hero-arrow left">
        <line x1="172" y1="106" x2="96" y2="106" stroke="#2563eb" strokeWidth="9" strokeLinecap="round" />
        <polygon points="82,106 106,92 106,120" fill="#2563eb" />
        <rect x="96" y="68" width="54" height="22" rx="11" fill="#ffffff" stroke="#2563eb" strokeWidth="2" />
        <text x="123" y="83" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1d4ed8">F₁ ◀</text>
      </g>

      {/* ลูกศรแรงฝั่งขวา F2 */}
      <g className="hero-arrow right">
        <line x1="248" y1="106" x2="324" y2="106" stroke="#16a34a" strokeWidth="9" strokeLinecap="round" />
        <polygon points="338,106 314,92 314,120" fill="#16a34a" />
        <rect x="270" y="68" width="54" height="22" rx="11" fill="#ffffff" stroke="#16a34a" strokeWidth="2" />
        <text x="297" y="83" textAnchor="middle" fontSize="12" fontWeight="800" fill="#15803d">▶ F₂</text>
      </g>

      {/* ป้ายสูตรลอย */}
      <g transform="translate(158, 16)">
        <rect width="104" height="26" rx="13" fill="#0f172a" opacity="0.86" />
        <text x="52" y="17" textAnchor="middle" fill="#fde047" fontSize="12" fontWeight="800">ΣF = m × a</text>
      </g>
    </svg>
  );
}
