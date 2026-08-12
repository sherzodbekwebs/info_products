import React from 'react';

interface LogoProps {
  className?: string;
  height?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = '', height = 36 }) => {
  return (
    <div className={`inline-flex items-center select-none ${className}`} style={{ height: `${height}px` }}>
      <svg
        viewBox="0 0 430 80"
        className="h-full w-auto drop-shadow-sm"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="metallicShine" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="20%" stopColor="#f1f5f9" />
            <stop offset="50%" stopColor="#e2e8f0" />
            <stop offset="80%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>

        {/* Left Block - Blue "UzAuto" */}
        <path
          d="M 12,0 H 164 V 80 H 12 A 12,12 0 0,1 0,68 V 12 A 12,12 0 0,1 12,0 Z"
          fill="#005AA9"
        />

        {/* Right Block - Metallic "TRAILER" */}
        <path
          d="M 170,0 H 418 A 12,12 0 0,1 430,12 V 68 A 12,12 0 0,1 418,80 H 170 V 0 Z"
          fill="url(#metallicShine)"
          stroke="#005AA9"
          strokeWidth="1.5"
        />

        {/* Left Text: UzAuto in white italic */}
        <text
          x="82"
          y="54"
          fill="#FFFFFF"
          fontFamily="Georgia, 'Times New Roman', serif, system-ui"
          fontWeight="900"
          fontStyle="italic"
          fontSize="46"
          textAnchor="middle"
          letterSpacing="-1"
        >
          UzAuto
        </text>

        {/* Right Text: TRAILER in blue bold */}
        <text
          x="300"
          y="56"
          fill="#005AA9"
          fontFamily="system-ui, -apple-system, 'Arial Black', sans-serif"
          fontWeight="900"
          fontSize="48"
          textAnchor="middle"
          letterSpacing="1"
        >
          TRAILER
        </text>
      </svg>
    </div>
  );
};
