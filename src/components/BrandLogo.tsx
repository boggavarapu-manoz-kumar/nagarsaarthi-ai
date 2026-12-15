import React from 'react';

interface BrandMarkProps {
  className?: string;
  variant?: 'light' | 'dark';
}

/**
 * Bespoke NagarSaarthi AI brand mark:
 * Combines a civic location pin silhouette with an integrated minimalist city skyline.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  className = 'w-9 h-9',
  variant = 'dark',
}) => {
  const isLight = variant === 'light';
  const pinFill = isLight ? '#FFFFFF' : '#142A3B';
  const accentFill = isLight ? '#86D9AD' : '#176B45';
  const skylineFill = isLight ? '#142A3B' : '#FFFFFF';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle outer civic halo ring */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="16"
        fill={isLight ? 'rgba(255,255,255,0.1)' : '#E9F3EE'}
        stroke={isLight ? 'rgba(255,255,255,0.22)' : '#CBE2D6'}
        strokeWidth="1.5"
      />
      {/* Location Pin outer body */}
      <path
        d="M32 10C21.5066 10 13 18.432 13 28.8333C13 40.9167 27.6 52.0833 31.02 54.52C31.608 54.94 32.392 54.94 32.98 54.52C36.4 52.0833 51 40.9167 51 28.8333C51 18.432 42.4934 10 32 10Z"
        fill={pinFill}
      />
      {/* Forest green civic base arc inside pin */}
      <path
        d="M19.5 34.5C22.4 38.4 26.8 42.4 32 46.2C37.2 42.4 41.6 38.4 44.5 34.5H19.5Z"
        fill={accentFill}
      />
      {/* Minimalist city / building silhouette inside pin */}
      <rect x="21.5" y="25.5" width="4.5" height="9" rx="0.8" fill={skylineFill} opacity="0.88" />
      <rect x="27.2" y="19.5" width="5.4" height="15" rx="0.8" fill={skylineFill} />
      <rect x="33.8" y="22.5" width="4.8" height="12" rx="0.8" fill={skylineFill} opacity="0.94" />
      <rect x="39.8" y="27.5" width="3.7" height="7" rx="0.8" fill={skylineFill} opacity="0.82" />
      {/* Subtle architectural window slits on center tower */}
      <rect x="29" y="22" width="1.8" height="1.8" rx="0.4" fill={accentFill} />
      <rect x="29" y="25.5" width="1.8" height="1.8" rx="0.4" fill={accentFill} />
      <rect x="29" y="29" width="1.8" height="1.8" rx="0.4" fill={accentFill} />
    </svg>
  );
};

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  size = 'md',
  subtitle,
}) => {
  const isLight = variant === 'light';
  const markSize =
    size === 'lg' ? 'w-14 h-14' : size === 'sm' ? 'w-8 h-8' : 'w-10 h-10';
  const titleSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-[15px]';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <BrandMark className={`${markSize} shrink-0`} variant={variant} />
      <div className="leading-tight">
        <div
          className={`font-bold tracking-tight ${titleSize} ${
            isLight ? 'text-white' : 'text-[#142A3B]'
          }`}
        >
          NagarSaarthi <span className={isLight ? 'text-[#86D9AD]' : 'text-[#176B45]'}>AI</span>
        </div>
        {subtitle && (
          <div className={`text-[11px] mt-0.5 ${isLight ? 'text-white/75' : 'text-[#758078]'}`}>
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};
