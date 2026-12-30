import type { EventBannerData } from '../game/types';
import { F4TName } from './F4TIdentity';

interface EventBannerProps {
  banner: EventBannerData | null;
  inFree4Talk: boolean;
}

/**
 * Floating announcement banner using PURE translate() animation (never scale() overshoot)
 * and exact system sans-serif matching around Free4Talk <F4TName /> iframes.
 */
export function EventBanner({ banner, inFree4Talk }: EventBannerProps) {
  if (!banner) return null;

  const toneStyles: Record<EventBannerData['tone'], { bg: string; border: string; text: string }> = {
    gold: { bg: '#203b25', border: '#F2B929', text: '#F7F3E9' },
    mint: { bg: '#0f3a30', border: '#3AD28A', text: '#F7F3E9' },
    coral: { bg: '#3c1f21', border: '#EF635D', text: '#FFE8E6' },
  };
  const palette = toneStyles[banner.tone];

  return (
    <div
      key={banner.id}
      className="animate-pop-banner landscape-banner-shift pointer-events-none fixed left-1/2 top-[60px] z-40 flex max-w-[92vw] items-center justify-center rounded-xl border px-3 py-1.5 shadow-lg sm:top-[68px]"
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
      }}
      role="status"
      aria-live="polite"
    >
      <div className="font-f4t inline-flex items-center justify-center gap-1 whitespace-nowrap text-[13px] font-bold leading-[18px]">
        {banner.prefix && (
          <span
            className="inline-flex h-[18px] items-center whitespace-nowrap leading-[18px]"
            style={{ color: palette.text }}
          >
            {banner.prefix}
          </span>
        )}
        {banner.userId && (
          <F4TName
            userId={banner.userId}
            fallback={banner.userFolkName ?? 'Player'}
            inFree4Talk={inFree4Talk}
            widthClass="w-[70px]"
            heightPx={18}
            fontSize={13}
            fontWeight={700}
            color={palette.text}
            align={banner.prefix ? 'left' : 'right'}
          />
        )}
        {banner.middle && (
          <span
            className="inline-flex h-[18px] items-center leading-[18px]"
            style={{ color: '#F2B929' }}
          >
            {banner.middle}
          </span>
        )}
        {banner.targetUserId && (
          <F4TName
            userId={banner.targetUserId}
            fallback={banner.targetFolkName ?? 'Player'}
            inFree4Talk={inFree4Talk}
            widthClass="w-[70px]"
            heightPx={18}
            fontSize={13}
            fontWeight={700}
            color={palette.text}
            align="left"
          />
        )}
        {banner.suffix && (
          <span
            className="inline-flex h-[18px] items-center whitespace-nowrap leading-[18px]"
            style={{ color: palette.text }}
          >
            {banner.suffix}
          </span>
        )}
      </div>
    </div>
  );
}
