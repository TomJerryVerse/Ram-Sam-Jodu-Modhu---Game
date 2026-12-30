export function TitleEmblem() {
  return (
    <svg
      viewBox="0 0 420 132"
      className="landscape-title-emblem h-auto w-full max-w-[390px] select-none"
      role="img"
      aria-label="Ram Sam Jodu Modhu"
    >
      {/* Decorative Bengali Alpana folk drum medallion */}
      <g transform="translate(210, 44)">
        <circle cx="0" cy="0" r="36" fill="#0d2f27" stroke="#F2B929" strokeWidth="2.5" />
        <circle cx="0" cy="0" r="28" fill="none" stroke="#F2B929" strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="4 4" />
        {/* 4 cardinal beat nodes for Ram, Sham, Jodu, Modhu */}
        <circle cx="0" cy="-28" r="5" fill="#EF635D" stroke="#08201b" strokeWidth="1.5" />
        <circle cx="28" cy="0" r="5" fill="#5EA6FF" stroke="#08201b" strokeWidth="1.5" />
        <circle cx="0" cy="28" r="5" fill="#3AD28A" stroke="#08201b" strokeWidth="1.5" />
        <circle cx="-28" cy="0" r="5" fill="#F2B929" stroke="#08201b" strokeWidth="1.5" />
        {/* Inner terracotta dhol face */}
        <circle cx="0" cy="0" r="14" fill="#D96B38" stroke="#F7F3E9" strokeWidth="2" />
        <circle cx="0" cy="0" r="5.5" fill="#17191C" />
        {/* Minimal lotus chevron accents */}
        <path d="M-19 -19 L-14 -14 M19 -19 L14 -14 M19 19 L14 14 M-19 19 L-14 14" stroke="#F2B929" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Main title wordmark (clean system-matched bold sans) */}
      <text
        x="210"
        y="108"
        textAnchor="middle"
        fill="#F7F3E9"
        fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
        fontSize="31"
        fontWeight="800"
        letterSpacing="-0.5"
      >
        Ram Sam Jodu Modhu
      </text>
      <rect x="115" y="118" width="190" height="3" rx="1.5" fill="#F2B929" fillOpacity="0.9" />
    </svg>
  );
}
