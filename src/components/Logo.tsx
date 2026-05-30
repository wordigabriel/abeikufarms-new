import React from 'react';

interface LogoProps {
  className?: string;
  light?: boolean;
}

export default function Logo({ className = "w-12 h-12" }: LogoProps) {
  const bgColor = '#0B5D1E';
  const color = '#FFFFFF';

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      id="abeiku-farms-logo-svg"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Rounded green container background matching reference */}
      <rect width="200" height="200" rx="44" fill={bgColor} />

      {/* Minimalist Leaf Emblem */}
      <g
        stroke={color}
        strokeWidth="3.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Top central standing leaf */}
        <path d="M 100 95 C 82 80, 82 58, 100 45 C 118 58, 118 80, 100 95 Z" />

        {/* Left leaf curving outwards-upwards */}
        <path d="M 97 108 C 82 112, 60 102, 63 85 C 72 78, 90 92, 97 108 Z" />

        {/* Right leaf curving outwards-upwards */}
        <path d="M 103 108 C 118 112, 140 102, 137 85 C 128 78, 110 92, 103 108 Z" />

        {/* Continuous central stem line acting as divisor */}
        <line x1="100" y1="95" x2="100" y2="152" />
      </g>

      {/* Typography and Text spacing aligned with emblem */}
      <text
        x="89"
        y="145"
        fill={color}
        fontFamily="'Inter', system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="18"
        textAnchor="end"
        letterSpacing="0.08em"
      >
        ABE
      </text>

      <text
        x="111"
        y="145"
        fill={color}
        fontFamily="'Inter', system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="18"
        textAnchor="start"
        letterSpacing="0.08em"
      >
        KU
      </text>

      {/* Vertical 'FARMS' text correctly tracked along the right boundary */}
      <g
        fill={color}
        fontFamily="'Inter', system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontSize="5.8"
        letterSpacing="0.1em"
      >
        <text x="138" y="118">F</text>
        <text x="138" y="125">A</text>
        <text x="138" y="132">R</text>
        <text x="138" y="139">M</text>
        <text x="138" y="146">S</text>
      </g>
    </svg>
  );
}
