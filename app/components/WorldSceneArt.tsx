"use client";

import React from "react";
import type { StageId } from "@/app/lib/stages";

/** ภาพฉากสไตล์เกมสำหรับแต่ละโซนแรงในชีวิตประจำวัน (SVG น้ำหนักเบา ไม่ต้องโหลดรูปภายนอก) */
export function WorldSceneArt({
  stage,
  locked = false,
  fit = "slice",
  className = "",
}: {
  stage: StageId;
  locked?: boolean;
  fit?: "slice" | "meet";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 320 116"
      className={`world-scene-svg${locked ? " is-locked" : ""} ${className}`.trim()}
      aria-hidden="true"
      preserveAspectRatio={fit === "meet" ? "xMidYMid meet" : "xMidYMid slice"}
    >
      {stage === 1 && (
        <>
          <defs>
            <linearGradient id="ws-sky-1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#bae6fd" />
            </linearGradient>
          </defs>
          <rect width="320" height="116" fill="url(#ws-sky-1)" />
          {/* เมฆ */}
          <g fill="#ffffff" opacity="0.7">
            <ellipse cx="52" cy="26" rx="22" ry="10" />
            <ellipse cx="68" cy="24" rx="16" ry="9" />
            <ellipse cx="260" cy="22" rx="26" ry="10" />
          </g>
          {/* พื้นสนาม */}
          <rect y="82" width="320" height="34" fill="#22c55e" />
          <rect y="82" width="320" height="6" fill="#4ade80" />
          <line x1="160" y1="82" x2="160" y2="116" stroke="#ffffff" strokeWidth="3" strokeDasharray="5 4" opacity="0.85" />
          {/* เชือกชักเย่อ + กล่องมวล */}
          <line x1="42" y1="67" x2="278" y2="67" stroke="#92400e" strokeWidth="4" strokeLinecap="round" />
          <rect x="136" y="45" width="48" height="40" rx="8" fill="#f59e0b" stroke="#92400e" strokeWidth="2.5" />
          <text x="160" y="70" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="800">10kg</text>
          {/* ลูกศรแรงซ้าย-ขวา */}
          <g stroke="#1d4ed8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <line x1="118" y1="67" x2="62" y2="67" />
            <polyline points="72,59 60,67 72,75" fill="none" />
          </g>
          <g stroke="#ea580c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
            <line x1="202" y1="67" x2="258" y2="67" />
            <polyline points="248,59 260,67 248,75" fill="none" />
          </g>
          <text x="86" y="54" textAnchor="middle" fill="#1e3a8a" fontSize="11" fontWeight="800">F₁</text>
          <text x="234" y="54" textAnchor="middle" fill="#9a3412" fontSize="11" fontWeight="800">F₂</text>
        </>
      )}

      {stage === 2 && (
        <>
          <defs>
            <linearGradient id="ws-sky-2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a78bfa" />
            </linearGradient>
          </defs>
          <rect width="320" height="116" fill="url(#ws-sky-2)" />
          {/* เส้นกริดแผนที่ */}
          <g stroke="#ffffff" strokeOpacity="0.18" strokeWidth="1">
            {[40, 80, 120, 160, 200, 240, 280].map((x) => (
              <line key={x} x1={x} y1="0" x2={x} y2="116" />
            ))}
            {[29, 58, 87].map((y) => (
              <line key={y} x1="0" y1={y} x2="320" y2={y} />
            ))}
          </g>
          {/* เส้นทางเดินอ้อม (ระยะทาง) */}
          <path
            d="M 52 86 L 130 86 L 130 48 L 210 48 L 210 74 L 266 36"
            fill="none"
            stroke="#fde047"
            strokeWidth="4"
            strokeDasharray="7 5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* ลูกศรการกระจัด (เส้นตรง) */}
          <g stroke="#f43f5e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="56" y1="84" x2="262" y2="38" />
            <polyline points="250,34 264,37 254,47" fill="none" />
          </g>
          {/* บ้าน */}
          <g transform="translate(36, 70)">
            <polygon points="16,0 32,14 0,14" fill="#fb7185" />
            <rect x="4" y="14" width="24" height="18" rx="2" fill="#fff" />
            <rect x="12" y="21" width="8" height="11" fill="#6366f1" />
          </g>
          {/* โรงเรียน / ธงเป้าหมาย */}
          <g transform="translate(254, 18)">
            <rect x="4" y="14" width="28" height="22" rx="3" fill="#fef3c7" stroke="#d97706" strokeWidth="2" />
            <polygon points="18,2 34,15 2,15" fill="#f59e0b" />
            <rect x="14" y="24" width="8" height="12" fill="#b45309" />
          </g>
          {/* เข็มทิศ */}
          <g transform="translate(284, 88)" opacity="0.9">
            <circle r="15" fill="#1e1b4b" fillOpacity="0.45" stroke="#fff" strokeWidth="1.5" />
            <polygon points="0,-10 3,0 0,3 -3,0" fill="#fb7185" />
            <polygon points="0,10 3,0 0,-3 -3,0" fill="#e2e8f0" />
            <text y="-16" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="800">N</text>
          </g>
        </>
      )}

      {stage === 3 && (
        <>
          <defs>
            <linearGradient id="ws-sky-3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#fed7aa" />
            </linearGradient>
          </defs>
          <rect width="320" height="116" fill="url(#ws-sky-3)" />
          {/* 3 พื้นผิว: น้ำแข็ง / ไม้ / กระดาษทราย */}
          <rect x="0" y="84" width="106" height="32" fill="#bae6fd" />
          <line x1="16" y1="95" x2="48" y2="95" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
          <line x1="58" y1="103" x2="88" y2="103" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <rect x="106" y="84" width="108" height="32" fill="#b45309" />
          <line x1="114" y1="94" x2="204" y2="94" stroke="#92400e" strokeWidth="2" />
          <line x1="120" y1="104" x2="196" y2="104" stroke="#92400e" strokeWidth="2" />
          <rect x="214" y="84" width="106" height="32" fill="#57534e" />
          <g fill="#a8a29e" opacity="0.7">
            <circle cx="228" cy="95" r="2" />
            <circle cx="244" cy="102" r="2" />
            <circle cx="262" cy="94" r="2.2" />
            <circle cx="280" cy="104" r="2" />
            <circle cx="298" cy="96" r="2" />
          </g>
          {/* กล่องกำลังถูกผลัก */}
          <rect x="128" y="42" width="52" height="42" rx="7" fill="#fef3c7" stroke="#92400e" strokeWidth="2.5" />
          <line x1="138" y1="53" x2="170" y2="73" stroke="#d97706" strokeWidth="2" opacity="0.6" />
          <line x1="170" y1="53" x2="138" y2="73" stroke="#d97706" strokeWidth="2" opacity="0.6" />
          {/* ลูกศรแรงผลัก (ขวา) และแรงเสียดทาน (ซ้ายที่ฐาน) */}
          <g stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="186" y1="62" x2="242" y2="62" />
            <polyline points="233,55 244,62 233,69" fill="none" />
          </g>
          <text x="214" y="51" textAnchor="middle" fill="#7c2d12" fontSize="11" fontWeight="800">F ผลัก</text>
          <g stroke="#dc2626" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="126" y1="81" x2="72" y2="81" />
            <polyline points="81,75 70,81 81,87" fill="none" />
          </g>
          <text x="98" y="72" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="800">f ต้าน</text>
        </>
      )}

      {stage === 4 && (
        <>
          <defs>
            <linearGradient id="ws-sky-4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#99f6e4" />
            </linearGradient>
          </defs>
          <rect width="320" height="116" fill="url(#ws-sky-4)" />
          {/* เนินสนามเด็กเล่น */}
          <ellipse cx="80" cy="116" rx="120" ry="30" fill="#10b981" />
          <ellipse cx="250" cy="116" rx="130" ry="34" fill="#059669" />
          {/* จุดหมุนสามเหลี่ยม */}
          <polygon points="160,64 142,96 178,96" fill="#0f766e" stroke="#ffffff" strokeWidth="2" />
          {/* คานไม้กระดานหก */}
          <rect x="48" y="58" width="224" height="10" rx="5" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          <circle cx="160" cy="63" r="4.5" fill="#ffffff" />
          {/* ตุ้มน้ำหนักซ้าย (ใกล้จุดหมุน หนักกว่า) */}
          <rect x="86" y="32" width="32" height="26" rx="5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
          <text x="102" y="49" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">2F</text>
          {/* ตุ้มน้ำหนักขวา (ไกลจุดหมุน เบากว่า) */}
          <rect x="228" y="38" width="24" height="20" rx="5" fill="#f43f5e" stroke="#fff" strokeWidth="2" />
          <text x="240" y="52" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="800">F</text>
          {/* เส้นระยะ d */}
          <line x1="102" y1="77" x2="156" y2="77" stroke="#0f172a" strokeWidth="1.8" strokeDasharray="3 3" />
          <line x1="164" y1="77" x2="240" y2="77" stroke="#0f172a" strokeWidth="1.8" strokeDasharray="3 3" />
          <text x="129" y="88" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="800">d</text>
          <text x="202" y="88" textAnchor="middle" fill="#0f172a" fontSize="9.5" fontWeight="800">2d</text>
        </>
      )}

      {stage === 5 && (
        <>
          <defs>
            <linearGradient id="ws-sky-5" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="45%" stopColor="#e0f2fe" />
              <stop offset="46%" stopColor="#0284c7" />
              <stop offset="100%" stopColor="#1e3a8a" />
            </linearGradient>
          </defs>
          <rect width="320" height="116" fill="url(#ws-sky-5)" />
          {/* ผิวน้ำเป็นคลื่น */}
          <path
            d="M0 54 Q 20 48, 40 54 T 80 54 T 120 54 T 160 54 T 200 54 T 240 54 T 280 54 T 320 54 L 320 116 L 0 116 Z"
            fill="#0369a1"
            opacity="0.55"
          />
          {/* เรือลอยน้ำ */}
          <g transform="translate(88, 28)">
            <rect x="24" y="6" width="22" height="14" rx="2" fill="#ffffff" />
            <rect x="30" y="0" width="8" height="8" fill="#f43f5e" />
            <polygon points="4,20 72,20 62,32 14,32" fill="#e11d48" stroke="#ffffff" strokeWidth="2" />
          </g>
          {/* ลูกศรแรงพยุง B ขึ้น */}
          <g stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="126" y1="98" x2="126" y2="66" />
            <polyline points="119,74 126,64 133,74" fill="none" />
          </g>
          <text x="142" y="88" fill="#fef08a" fontSize="11" fontWeight="800">B</text>
          {/* ก้อนหินจม + ฟองอากาศ */}
          <circle cx="232" cy="96" r="11" fill="#64748b" stroke="#cbd5e1" strokeWidth="2" />
          <g fill="#bae6fd" opacity="0.7">
            <circle cx="222" cy="78" r="3" />
            <circle cx="244" cy="72" r="2.2" />
            <circle cx="236" cy="63" r="3.5" />
          </g>
          {/* สเกลความลึก h */}
          <line x1="286" y1="54" x2="286" y2="104" stroke="#ffffff" strokeWidth="2" strokeDasharray="3 3" opacity="0.8" />
          <text x="298" y="82" fill="#ffffff" fontSize="11" fontWeight="800">h</text>
        </>
      )}

      {stage === 6 && (
        <>
          <defs>
            <linearGradient id="ws-sky-6" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#fef3c7" />
            </linearGradient>
          </defs>
          <rect width="320" height="116" fill="url(#ws-sky-6)" />
          {/* พื้นไซต์ก่อสร้าง */}
          <rect y="86" width="320" height="30" fill="#475569" />
          <rect y="86" width="320" height="5" fill="#fbbf24" />
          {/* แขนเครนยกของ */}
          <line x1="226" y1="0" x2="226" y2="42" stroke="#1e293b" strokeWidth="3" />
          <path d="M 220 42 Q 226 50 232 42" fill="none" stroke="#1e293b" strokeWidth="3" />
          <rect x="204" y="48" width="44" height="30" rx="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
          <g stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="264" y1="76" x2="264" y2="38" />
            <polyline points="257,46 264,36 271,46" fill="none" />
          </g>
          <text x="278" y="60" fill="#14532d" fontSize="11" fontWeight="800">F</text>
          {/* กล่องถูกเข็นไปตามแนวพื้น */}
          <rect x="52" y="50" width="44" height="36" rx="6" fill="#ea580c" stroke="#ffffff" strokeWidth="2" />
          <g stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="104" y1="68" x2="162" y2="68" />
            <polyline points="153,61 164,68 153,75" fill="none" />
          </g>
          <text x="132" y="58" textAnchor="middle" fill="#78350f" fontSize="11" fontWeight="800">s (ระยะทาง)</text>
        </>
      )}
    </svg>
  );
}
