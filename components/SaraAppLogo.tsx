import React from 'react';

interface SaraAppLogoProps {
  size?: number;
  className?: string;
  showSquircle?: boolean;
}

export const SaraAppLogo: React.FC<SaraAppLogoProps> = ({
  size = 32,
  className = '',
  showSquircle = true
}) => {
  return (
    <div 
      className={`relative flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xs"
      >
        <defs>
          {/* Background Squircle Gradient */}
          <linearGradient id="saraLogoBg" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFAEC9" />
            <stop offset="50%" stopColor="#FF9EBE" />
            <stop offset="100%" stopColor="#FF8CAB" />
          </linearGradient>

          {/* Central Face Glow Gradient */}
          <radialGradient id="faceGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF5F8" />
            <stop offset="70%" stopColor="#FFE0EB" />
            <stop offset="100%" stopColor="#FFC2D6" />
          </radialGradient>

          {/* Cloud Petal Glow */}
          <linearGradient id="cloudGlow" x1="100" y1="30" x2="100" y2="170" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFE8F1" />
          </linearGradient>

          {/* Cheek Blush Filter */}
          <filter id="blushBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>

          {/* Soft Shadow */}
          <filter id="softShadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#FF6B97" floodOpacity="0.3" />
          </filter>
        </defs>

        {/* 1. Squircle Rounded Background (if enabled) */}
        {showSquircle && (
          <rect 
            x="4" 
            y="4" 
            width="192" 
            height="192" 
            rx="48" 
            fill="url(#saraLogoBg)" 
          />
        )}

        {/* 2. Sparkle Stars in Background */}
        {/* Top-Right Large Sparkle Star */}
        <path
          d="M152 38 C152 49 146 55 135 55 C146 55 152 61 152 72 C152 61 158 55 169 55 C158 55 152 49 152 38 Z"
          fill="#FFFFFF"
          opacity="0.95"
        />
        {/* Top-Left Tiny Star Dot */}
        <circle cx="46" cy="48" r="3.5" fill="#FFFFFF" opacity="0.9" />
        {/* Bottom-Left Sparkle Star */}
        <path
          d="M50 134 C50 141 46 145 39 145 C46 145 50 149 50 156 C50 149 54 145 61 145 C54 145 50 141 50 134 Z"
          fill="#FFFFFF"
          opacity="0.9"
        />
        {/* Bottom-Right Tiny Star Dot */}
        <circle cx="148" cy="152" r="3" fill="#FFFFFF" opacity="0.85" />
        {/* Mid-Right Dot */}
        <circle cx="164" cy="80" r="2" fill="#FFFFFF" opacity="0.8" />

        {/* 3. Cloud / Scalloped Fluff Body */}
        <g filter="url(#softShadow)">
          {/* Cloud Bumps */}
          <circle cx="100" cy="62" r="38" fill="url(#cloudGlow)" />
          <circle cx="68" cy="82" r="34" fill="url(#cloudGlow)" />
          <circle cx="132" cy="82" r="34" fill="url(#cloudGlow)" />
          <circle cx="56" cy="116" r="32" fill="url(#cloudGlow)" />
          <circle cx="144" cy="116" r="32" fill="url(#cloudGlow)" />
          <circle cx="78" cy="136" r="30" fill="url(#cloudGlow)" />
          <circle cx="122" cy="136" r="30" fill="url(#cloudGlow)" />
          <circle cx="100" cy="132" r="34" fill="url(#cloudGlow)" />
        </g>

        {/* 4. Central Glowing Mascot Face Orb */}
        <circle 
          cx="100" 
          cy="104" 
          r="54" 
          fill="url(#faceGlow)" 
          stroke="#FFFFFF" 
          strokeWidth="3"
        />

        {/* 5. Rosy Blushing Cheeks */}
        <ellipse cx="74" cy="116" rx="13" ry="9" fill="#FF5280" opacity="0.55" filter="url(#blushBlur)" />
        <ellipse cx="126" cy="116" rx="13" ry="9" fill="#FF5280" opacity="0.55" filter="url(#blushBlur)" />

        {/* 6. Sparkling Anime Eyes */}
        {/* Left Eye */}
        <g>
          {/* Eye Lashes */}
          <line x1="77" y1="90" x2="74" y2="85" stroke="#2B1824" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="80" y1="92" x2="80" y2="86" stroke="#2B1824" strokeWidth="2.5" strokeLinecap="round" />
          {/* Main Pupil */}
          <ellipse cx="84" cy="100" rx="6.5" ry="9.5" fill="#20151C" />
          {/* Big Star Catchlight */}
          <ellipse cx="83" cy="97" rx="2.5" ry="3.5" fill="#FFFFFF" />
          {/* Small Star Catchlight */}
          <circle cx="86" cy="103" r="1.5" fill="#FFFFFF" />
        </g>

        {/* Right Eye */}
        <g>
          {/* Eye Lashes */}
          <line x1="120" y1="92" x2="120" y2="86" stroke="#2B1824" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="123" y1="90" x2="126" y2="85" stroke="#2B1824" strokeWidth="2.5" strokeLinecap="round" />
          {/* Main Pupil */}
          <ellipse cx="116" cy="100" rx="6.5" ry="9.5" fill="#20151C" />
          {/* Big Star Catchlight */}
          <ellipse cx="115" cy="97" rx="2.5" ry="3.5" fill="#FFFFFF" />
          {/* Small Star Catchlight */}
          <circle cx="118" cy="103" r="1.5" fill="#FFFFFF" />
        </g>

        {/* 7. Cute Happy Smile */}
        <path
          d="M93 114 Q100 121 107 114"
          stroke="#E6396E"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
};
