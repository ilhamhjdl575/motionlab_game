import React, { useId } from "react";

interface MotionLabLogoProps {
  size?: number;
  className?: string;
}

/**
 * โลโก้เอกลักษณ์ของ MotionLab Basic:
 * สัญลักษณ์กล่องมวล (m) + จุดร่องรอยความเร่ง (ticker-tape dots) + ลูกศรแรงลัพธ์สีทอง (ΣF)
 * บนพื้นหลังตราห้องทดลองฟิสิกส์โทนน้ำเงิน-คราม
 */
export function MotionLabLogo({ size = 32, className }: MotionLabLogoProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `ml-bg-${uid}`;
  const arrowId = `ml-arrow-${uid}`;
  const cubeId = `ml-cube-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="52%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>
        <linearGradient id={arrowId} x1="28" y1="42" x2="54" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id={cubeId} x1="18" y1="26" x2="38" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#dbeafe" />
        </linearGradient>
      </defs>

      {/* ตราทรงสี่เหลี่ยมมุมมน */}
      <rect x="3" y="3" width="58" height="58" rx="16" fill={`url(#${bgId})`} />
      <rect
        x="4.5"
        y="4.5"
        width="55"
        height="55"
        rx="14.5"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="1.5"
      />

      {/* วงโคจร/เส้นการเคลื่อนที่โค้ง */}
      <path
        d="M11 43C18 50 36 52 49 41"
        stroke="rgba(186,230,253,0.45)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />

      {/* รอยจุดตามเวลา (Ticker-tape acceleration dots) */}
      <circle cx="11" cy="37" r="2" fill="#93c5fd" opacity="0.7" />
      <circle cx="16.5" cy="35" r="2.4" fill="#bae6fd" opacity="0.88" />

      {/* กล่องมวล (Lab Mass Block) */}
      <g transform="rotate(-12 28 35)">
        <rect
          x="20"
          y="27"
          width="17"
          height="17"
          rx="4.2"
          fill={`url(#${cubeId})`}
          stroke="#93c5fd"
          strokeWidth="1.2"
        />
        {/* อักษร M ย่อของ MotionLab / Mass */}
        <path
          d="M24.2 39.2V31.8L28.5 36.2L32.8 31.8V39.2"
          stroke="#1d4ed8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* ลูกศรเวกเตอร์แรงลัพธ์สีทอง (Force Vector) */}
      <path
        d="M34 31L51 15"
        stroke={`url(#${arrowId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M41.5 14.5H52V25"
        stroke={`url(#${arrowId})`}
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
