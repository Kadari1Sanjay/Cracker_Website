import React from 'react';

export const DiyaIcon: React.FC<{ className?: string; size?: number }> = ({
  className = '',
  size = 28,
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block ${className}`}
    >
      <defs>
        <radialGradient id="diyaGlow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#FBBF24" stopOpacity="1" />
          <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#EA580C" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lampBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="50%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#92400E" />
        </linearGradient>
      </defs>

      {/* Flame Corona Glow */}
      <circle cx="20" cy="14" r="10" fill="url(#diyaGlow)" opacity="0.6" className="animate-pulse" />

      {/* Flame */}
      <path
        d="M20 7 C21.5 10 23 13 21.8 16 C21 17.5 19 17.5 18.2 16 C17 13 18.5 10 20 7 Z"
        fill="#FFFBEB"
      />
      <path
        d="M20 9 C20.8 11 21.8 13.5 21 15.5 C20.5 16.5 19.5 16.5 19 15.5 C18.2 13.5 19.2 11 20 9 Z"
        fill="#FBBF24"
      />

      {/* Clay Lamp Base */}
      <ellipse cx="20" cy="22" rx="14" ry="4.5" fill="#B45309" />
      <path
        d="M6 22 C6 22 8 32 20 32 C32 32 34 22 34 22 Z"
        fill="url(#lampBody)"
        stroke="#FBBF24"
        strokeWidth="0.8"
      />

      {/* Decorative Golden Band */}
      <path
        d="M9 25 C13 28 27 28 31 25"
        stroke="#FEF3C7"
        strokeWidth="0.75"
        strokeDasharray="2 1.5"
        opacity="0.85"
      />
    </svg>
  );
};
