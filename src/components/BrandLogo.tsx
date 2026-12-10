interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ variant = 'light', compact = false }: BrandLogoProps) {
  const isDark = variant === 'dark';
  const primaryText = isDark ? 'text-[#F4F7FB]' : 'text-[#0B1D3A]';
  const subText = isDark ? 'text-[#93C5FD]' : 'text-[#1D4ED8]';
  const outerStroke = isDark ? '#93C5FD' : '#0B1D3A';
  const accentStroke = isDark ? '#D4AF6A' : '#1D4ED8';
  const innerFill = isDark ? '#132B52' : '#EAF0F8';
  const gemFill = isDark ? '#D4AF6A' : '#1D4ED8';

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      {/* Custom Arabian Octagonal Star & Arch Flacon Emblem */}
      <svg
        width={compact ? 32 : 38}
        height={compact ? 32 : 38}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer octagonal Rub el Hizb geometry */}
        <rect
          x="8.5"
          y="8.5"
          width="23"
          height="23"
          rx="1.5"
          fill={innerFill}
          stroke={outerStroke}
          strokeWidth="1.35"
        />
        <rect
          x="8.5"
          y="8.5"
          width="23"
          height="23"
          rx="1.5"
          transform="rotate(45 20 20)"
          stroke={accentStroke}
          strokeWidth="1.15"
        />
        {/* Inner Arabian pointed arch flacon silhouette */}
        <path
          d="M20 11.5C17.4 13.8 15.8 16.3 15.8 19.6V25.5H24.2V19.6C24.2 16.3 22.6 13.8 20 11.5Z"
          fill={isDark ? '#0B1D3A' : '#FFFFFF'}
          stroke={outerStroke}
          strokeWidth="1.2"
        />
        {/* Sapphire drop / gem */}
        <path d="M20 15.5L22.2 19L20 22.5L17.8 19L20 15.5Z" fill={gemFill} />
      </svg>

      <span className="flex flex-col leading-none text-left">
        <span
          className={`font-display ${
            compact ? 'text-[1.45rem]' : 'text-[1.75rem]'
          } font-semibold tracking-[0.12em] ${primaryText}`}
        >
          GyC
        </span>
        <span
          className={`text-[9px] font-semibold uppercase tracking-[0.26em] mt-0.5 ${subText}`}
        >
          Perfumes Árabes
        </span>
      </span>
    </span>
  );
}
