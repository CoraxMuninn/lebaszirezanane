"use client";

import React from "react";

/**
 * Minimal measurement illustrations for the Size Guide page.
 * Each SVG uses only the brand palette (#1A1A1A charcoal, #D9A8A0 rose-gold,
 * #FAF8F6 cream) and keeps file size minimal with pure geometric paths.
 */

export function UnderBustIllustration() {
  return (
    <svg
      viewBox="0 0 240 200"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-label="اندازه‌گیری زیر سینه"
      role="img"
    >
      <rect width="240" height="200" fill="#FAF8F6" />
      {/* Silhouette shoulders / upper torso */}
      <path
        d="M 60 60 C 60 35, 110 28, 120 30 C 130 28, 180 35, 180 60 L 195 90 L 45 90 Z"
        fill="#F4F0ED"
        stroke="#ECE7E3"
        strokeWidth="1"
      />
      {/* Under-bust measurement tape */}
      <rect x="40" y="85" width="160" height="6" rx="3" fill="#D9A8A0" opacity="0.9" />
      <rect x="42" y="86" width="156" height="4" rx="2" fill="#C3948B" opacity="0.6" />
      {/* Tape arrows (indicate straight line) */}
      <polygon points="55,85 62,91 55,97" fill="#1A1A1A" />
      <polygon points="185,85 178,91 185,97" fill="#1A1A1A" />
      {/* Label */}
      <text
        x="120"
        y="72"
        textAnchor="middle"
        fontSize="10"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#1A1A1A"
        fontWeight="600"
        letterSpacing="0.5"
      >
        زیر سینه
      </text>
      <text
        x="120"
        y="108"
        textAnchor="middle"
        fontSize="9"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#6F6F6F"
      >
        نوار اندازه‌گیری مستقیم زیر سینه
      </text>
    </svg>
  );
}

export function BustIllustration() {
  return (
    <svg
      viewBox="0 0 240 200"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-label="اندازه‌گیری دور سینه"
      role="img"
    >
      <rect width="240" height="200" fill="#FAF8F6" />
      {/* Torso outline */}
      <path
        d="M 55 40 C 55 25, 100 20, 120 22 C 140 20, 185 25, 185 40 L 200 100 L 40 100 Z"
        fill="#F4F0ED"
        stroke="#ECE7E3"
        strokeWidth="1"
      />
      {/* Bust measurement arc (fullest part) */}
      <path
        d="M 55 55 Q 120 35 185 55"
        fill="none"
        stroke="#D9A8A0"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="55" cy="55" r="3" fill="#1A1A1A" />
      <circle cx="185" cy="55" r="3" fill="#1A1A1A" />
      {/* Label */}
      <text
        x="120"
        y="35"
        textAnchor="middle"
        fontSize="10"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#1A1A1A"
        fontWeight="600"
      >
        دور سینه
      </text>
      <text
        x="120"
        y="78"
        textAnchor="middle"
        fontSize="9"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#6F6F6F"
      >
        پرحجم‌ترین قسمت سینه
      </text>
    </svg>
  );
}

export function WaistHipIllustration() {
  return (
    <svg
      viewBox="0 0 240 220"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-label="اندازه‌گیری کمر و باسن"
      role="img"
    >
      <rect width="240" height="220" fill="#FAF8F6" />
      {/* Hip / lower torso */}
      <path
        d="M 50 70 L 50 140 Q 50 160, 120 165 Q 190 160, 190 140 L 190 70 Z"
        fill="#F4F0ED"
        stroke="#ECE7E3"
        strokeWidth="1"
      />
      {/* Waist tape */}
      <rect x="45" y="85" width="150" height="5" rx="2.5" fill="#D9A8A0" opacity="0.85" />
      <text
        x="120"
        y="78"
        textAnchor="middle"
        fontSize="10"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#1A1A1A"
        fontWeight="600"
      >
        کمر
      </text>
      {/* Hip tape */}
      <rect x="42" y="135" width="156" height="5" rx="2.5" fill="#D9A8A0" opacity="0.85" />
      <text
        x="120"
        y="158"
        textAnchor="middle"
        fontSize="10"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#1A1A1A"
        fontWeight="600"
      >
        باسن (پرحجم‌ترین قسمت)
      </text>
      {/* Small decorative dots */}
      <circle cx="50" cy="87.5" r="2.5" fill="#C3948B" />
      <circle cx="190" cy="87.5" r="2.5" fill="#C3948B" />
      <circle cx="42" cy="137.5" r="2.5" fill="#C3948B" />
      <circle cx="198" cy="137.5" r="2.5" fill="#C3948B" />
    </svg>
  );
}

export function BraSizeVisual() {
  return (
    <svg
      viewBox="0 0 300 160"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-auto"
      aria-label="نمونه سایز سوتین"
      role="img"
    >
      <rect width="300" height="160" fill="#FAF8F6" rx="0" />
      {/* Elegant abstract bra cups */}
      <ellipse cx="105" cy="85" rx="42" ry="28" fill="#F4F0ED" stroke="#ECE7E3" strokeWidth="1" />
      <ellipse cx="195" cy="85" rx="42" ry="28" fill="#F4F0ED" stroke="#ECE7E3" strokeWidth="1" />
      {/* Band line */}
      <rect x="65" y="100" width="170" height="10" rx="5" fill="#D9A8A0" opacity="0.85" />
      {/* Size label */}
      <text
        x="150"
        y="120"
        textAnchor="middle"
        fontSize="11"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#FFFFFF"
        fontWeight="700"
        letterSpacing="1"
      >
        75B
      </text>
      {/* Cup letter indicator */}
      <text
        x="150"
        y="55"
        textAnchor="middle"
        fontSize="28"
        fontFamily="Vazirmatn, system-ui, sans-serif"
        fill="#D9A8A0"
        fontWeight="300"
        letterSpacing="2"
      >
        B
      </text>
      {/* Small decorative lines */}
      <line x1="85" y1="102" x2="215" y2="102" stroke="#FFFFFF" strokeWidth="0.5" opacity="0.6" />
    </svg>
  );
}
