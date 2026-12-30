import { f4tSdk } from '../free4talk/sdk';

interface F4TAvatarProps {
  userId: string | null;
  folkName: string;
  accent: string;
  isBot?: boolean;
  inFree4Talk: boolean;
  sizeClass?: string;
}

export function F4TAvatar({
  userId,
  folkName,
  accent,
  isBot = false,
  inFree4Talk,
  sizeClass = 'w-11 h-11',
}: F4TAvatarProps) {
  const showIframe = Boolean(inFree4Talk && userId && !isBot && !userId.startsWith('bot-') && !userId.startsWith('guest-'));

  if (showIframe && userId) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full border-2 border-[#245e51] bg-[#0a2721] ${sizeClass}`}
      >
        <iframe
          title={`Avatar for ${folkName}`}
          src={f4tSdk.getAvatarUrl(userId)}
          sandbox="allow-scripts allow-same-origin"
          className="pointer-events-none block h-full w-full border-0"
          scrolling="no"
        />
      </div>
    );
  }

  // Stylized folk seat emblem for bots, open seats, and standalone testing
  const initial = userId ? folkName.charAt(0).toUpperCase() : '?';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border-2 ${sizeClass}`}
      style={{
        backgroundColor: userId ? '#0d2f27' : '#08201b',
        borderColor: userId ? accent : '#245e51',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 44 44"
        className="h-full w-full"
      >
        {userId && (
          <>
            <circle
              cx="22"
              cy="22"
              r="16"
              fill={accent}
              fillOpacity="0.18"
            />
            <circle
              cx="22"
              cy="22"
              r="12"
              fill="none"
              stroke={accent}
              strokeOpacity="0.55"
              strokeWidth="1.2"
              strokeDasharray="3 2.5"
            />
          </>
        )}
        <text
          x="22"
          y="27.5"
          textAnchor="middle"
          fill={userId ? '#F7F3E9' : '#6A8E84'}
          fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif"
          fontSize="16"
          fontWeight="800"
        >
          {initial}
        </text>
      </svg>
      {isBot && (
        <span
          className="absolute bottom-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-[#08201b] text-[8px] font-extrabold text-[#17191c]"
          style={{ backgroundColor: accent }}
        >
          B
        </span>
      )}
    </div>
  );
}

interface F4TNameProps {
  userId: string | null;
  fallback: string;
  inFree4Talk: boolean;
  isBot?: boolean;
  widthClass?: string;
  heightPx?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  align?: 'left' | 'center' | 'right';
}

/**
 * Renders Free4Talk's official cross-origin name iframe with explicit width & height
 * (never w-auto!) and exact system sans-serif metrics matching sibling spans.
 */
export function F4TName({
  userId,
  fallback,
  inFree4Talk,
  isBot = false,
  widthClass = 'w-[92px]',
  heightPx = 18,
  fontSize = 13,
  fontWeight = 700,
  color = '#F7F3E9',
  align = 'left',
}: F4TNameProps) {
  const showIframe = Boolean(inFree4Talk && userId && !isBot && !userId.startsWith('bot-') && !userId.startsWith('guest-'));

  if (showIframe && userId) {
    return (
      <iframe
        title={`Player ${fallback}`}
        src={f4tSdk.getNameUrl(userId, {
          fontSize: `${fontSize}px`,
          fontWeight: String(fontWeight),
          lineHeight: `${heightPx}px`,
          color,
          textAlign: align,
        })}
        sandbox="allow-scripts allow-same-origin"
        className={`pointer-events-none block shrink-0 border-0 ${widthClass}`}
        style={{ height: `${heightPx}px` }}
        scrolling="no"
      />
    );
  }

  return (
    <span
      className={`font-f4t inline-flex shrink-0 items-center overflow-hidden text-ellipsis whitespace-nowrap`}
      style={{
        height: `${heightPx}px`,
        lineHeight: `${heightPx}px`,
        fontSize: `${fontSize}px`,
        fontWeight,
        color,
        maxWidth: '120px',
        justifyContent:
          align === 'center'
            ? 'center'
            : align === 'right'
              ? 'flex-end'
              : 'flex-start',
      }}
    >
      {fallback}
    </span>
  );
}
