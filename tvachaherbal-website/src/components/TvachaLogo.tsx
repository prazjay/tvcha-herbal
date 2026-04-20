/**
 * TvachaHerbal logo — code-based SVG (no image assets).
 * Three leaves + brand name + Devanagari tagline.
 */
import type { CSSProperties } from "react";

const COLORS = {
  leafDark: "#2d5a4a",
  leafMedium: "#4b8738",
  leafLight: "#71a681",
  leafPale: "#a5c196",
  text: "#1a2e24",
} as const;

interface TvachaLogoProps {
  className?: string;
  style?: CSSProperties;
  width?: number | string;
  height?: number | string;
}

export default function TvachaLogo({
  className = "",
  style = {},
  width,
  height,
}: TvachaLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 260"
      preserveAspectRatio="xMidYMid meet"
      fill="none"
      role="img"
      aria-label="Tvacha Herbal"
      className={`tvacha-logo ${className}`}
      style={{
        width:
          width !== undefined
            ? typeof width === "number"
              ? `${width}px`
              : width
            : undefined,
        height:
          height !== undefined
            ? typeof height === "number"
              ? `${height}px`
              : height
            : "auto",
        maxWidth: "100%",
        flexShrink: 0,
        display: "block",
        ...style,
      }}
    >
      {/* Three leaves — upward fan, organic shapes */}
      <g transform="translate(100, 48)">
        <path
          d="M-35 -5 C-42 8 -38 35 -28 48 C-18 58 0 52 2 28 C4 8 -10 -2 -28 -4 C-32 -5 -35 -5 -35 -5Z"
          fill={COLORS.leafDark}
        />
        <path
          d="M-5 -18 C2 2 8 38 20 52 C32 60 50 52 48 24 C46 0 28 -12 10 -16 C2 -18 -5 -18 -5 -18Z"
          fill={COLORS.leafMedium}
        />
        <path
          d="M30 -8 C42 6 48 38 52 52 C56 62 70 56 68 30 C66 4 48 -10 30 -12 C28 -12 30 -8 30 -8Z"
          fill={COLORS.leafLight}
        />
      </g>
      <text
        x="100"
        y="115"
        textAnchor="middle"
        fill={COLORS.text}
        style={{
          fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
          fontSize: 22,
          fontWeight: 600,
          letterSpacing: "0.02em",
        }}
      >
        TvachaHerbal
      </text>
      <text
        x="100"
        y="142"
        textAnchor="middle"
        fill={COLORS.text}
        style={{
          fontFamily: "'Noto Sans Devanagari', sans-serif",
          fontSize: 13,
          fontWeight: 500,
          letterSpacing: "0.04em",
        }}
      >
        शुद्ध. सुरक्षित. सुंदर
      </text>
    </svg>
  );
}
