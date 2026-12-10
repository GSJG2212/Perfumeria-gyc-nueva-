import { useId } from 'react';
import { BottleVisualStyle } from '../types/perfume';

interface PerfumeBottleVisualProps {
  styleKey?: BottleVisualStyle;
  brand: string;
  name: string;
  className?: string;
}

interface StyleTheme {
  bgFrom: string;
  bgTo: string;
  glassMain: string;
  glassShade: string;
  capColor: string;
  trimColor: string;
  labelBg: string;
  labelText: string;
  shape: 'faceted' | 'arch' | 'decanter' | 'cylindrical' | 'sculptural';
}

const STYLE_MAP: Record<BottleVisualStyle, StyleTheme> = {
  'obsidian-chain': {
    bgFrom: '#E8EFF8',
    bgTo: '#CFDCEE',
    glassMain: '#121E36',
    glassShade: '#081020',
    capColor: '#CBD5E1',
    trimColor: '#94A3B8',
    labelBg: '#0B1D3A',
    labelText: '#F4F7FB',
    shape: 'faceted',
  },
  'sapphire-faceted': {
    bgFrom: '#E3EEFB',
    bgTo: '#C4D9F4',
    glassMain: '#1D4ED8',
    glassShade: '#0F2B70',
    capColor: '#1E293B',
    trimColor: '#93C5FD',
    labelBg: '#0B1D3A',
    labelText: '#E2EAF4',
    shape: 'faceted',
  },
  'silver-ice': {
    bgFrom: '#EDF3FA',
    bgTo: '#D5E2F1',
    glassMain: '#DCE5F2',
    glassShade: '#9FB3CC',
    capColor: '#94A3B8',
    trimColor: '#475569',
    labelBg: '#F8FAFC',
    labelText: '#0B1D3A',
    shape: 'faceted',
  },
  'champagne-gold': {
    bgFrom: '#F1EFE9',
    bgTo: '#DFD9CE',
    glassMain: '#D4B475',
    glassShade: '#9A7B41',
    capColor: '#C5A059',
    trimColor: '#0B1D3A',
    labelBg: '#FAF8F5',
    labelText: '#0B1D3A',
    shape: 'faceted',
  },
  'ruby-crystal': {
    bgFrom: '#EEF2FA',
    bgTo: '#DCE3F2',
    glassMain: '#9F2B3F',
    glassShade: '#661826',
    capColor: '#D4AF6A',
    trimColor: '#E5DEC9',
    labelBg: '#FFFBF7',
    labelText: '#4A101D',
    shape: 'faceted',
  },
  'midnight-slate': {
    bgFrom: '#E5ECF5',
    bgTo: '#CBD8EA',
    glassMain: '#283B5B',
    glassShade: '#132038',
    capColor: '#94A3B8',
    trimColor: '#38BDF8',
    labelBg: '#0F172A',
    labelText: '#E2E8F0',
    shape: 'faceted',
  },
  'hawas-cobalt': {
    bgFrom: '#E3F0FB',
    bgTo: '#C2DDF6',
    glassMain: '#3B82F6',
    glassShade: '#1D4ED8',
    capColor: '#64748B',
    trimColor: '#BFDBFE',
    labelBg: '#EFF6FF',
    labelText: '#0B1D3A',
    shape: 'arch',
  },
  'hawas-glacier': {
    bgFrom: '#E7F3FC',
    bgTo: '#C9E4F9',
    glassMain: '#7DD3FC',
    glassShade: '#0284C7',
    capColor: '#94A3B8',
    trimColor: '#E0F2FE',
    labelBg: '#F0F9FF',
    labelText: '#0C4A6E',
    shape: 'arch',
  },
  'hawas-obsidian': {
    bgFrom: '#E4EAF4',
    bgTo: '#C5D2E8',
    glassMain: '#1E293B',
    glassShade: '#090E1A',
    capColor: '#475569',
    trimColor: '#60A5FA',
    labelBg: '#0F172A',
    labelText: '#F1F5F9',
    shape: 'arch',
  },
  'hawas-crimson': {
    bgFrom: '#EAEFF8',
    bgTo: '#CFD9EC',
    glassMain: '#7F1D1D',
    glassShade: '#450A0A',
    capColor: '#64748B',
    trimColor: '#FCA5A5',
    labelBg: '#1E1B2E',
    labelText: '#F8FAFC',
    shape: 'arch',
  },
  'leather-bronze': {
    bgFrom: '#EAECEF',
    bgTo: '#D3D9E3',
    glassMain: '#332620',
    glassShade: '#1B130F',
    capColor: '#A17C47',
    trimColor: '#D4AF6A',
    labelBg: '#1C1917',
    labelText: '#E7E5E4',
    shape: 'cylindrical',
  },
  'decanter-amber': {
    bgFrom: '#E9EFF7',
    bgTo: '#CFDCED',
    glassMain: '#B45309',
    glassShade: '#78350F',
    capColor: '#D4AF6A',
    trimColor: '#FDE68A',
    labelBg: '#1E293B',
    labelText: '#F8FAFC',
    shape: 'decanter',
  },
  'decanter-espresso': {
    bgFrom: '#E8EDF6',
    bgTo: '#CDD7EA',
    glassMain: '#5C3317',
    glassShade: '#2D1608',
    capColor: '#C59B57',
    trimColor: '#E2C38B',
    labelBg: '#17110E',
    labelText: '#F3ECE4',
    shape: 'decanter',
  },
  'asad-indigo': {
    bgFrom: '#E4EBF6',
    bgTo: '#C5D3EB',
    glassMain: '#0B1D3A',
    glassShade: '#050E1E',
    capColor: '#D4AF6A',
    trimColor: '#D4AF6A',
    labelBg: '#0B1D3A',
    labelText: '#F3E5C2',
    shape: 'cylindrical',
  },
  'asad-turquoise': {
    bgFrom: '#E5F2F8',
    bgTo: '#C5E3F0',
    glassMain: '#0E7490',
    glassShade: '#164E63',
    capColor: '#CBD5E1',
    trimColor: '#A5F3FC',
    labelBg: '#083344',
    labelText: '#ECFEFF',
    shape: 'cylindrical',
  },
  'asad-bronze': {
    bgFrom: '#ECEFF5',
    bgTo: '#D4DCEB',
    glassMain: '#5B3A29',
    glassShade: '#2F1B12',
    capColor: '#C59B57',
    trimColor: '#E5C48B',
    labelBg: '#271710',
    labelText: '#F7EFE6',
    shape: 'cylindrical',
  },
  'oud-glory-black': {
    bgFrom: '#E5EAF2',
    bgTo: '#CBD4E4',
    glassMain: '#111827',
    glassShade: '#030712',
    capColor: '#D4AF6A',
    trimColor: '#D4AF6A',
    labelBg: '#111827',
    labelText: '#F3D999',
    shape: 'arch',
  },
  'oud-amethyst': {
    bgFrom: '#EDEAF6',
    bgTo: '#D7CFE9',
    glassMain: '#4C1D95',
    glassShade: '#2E1065',
    capColor: '#D4AF6A',
    trimColor: '#DDD6FE',
    labelBg: '#2E1065',
    labelText: '#F5F3FF',
    shape: 'arch',
  },
  'oud-ivory': {
    bgFrom: '#EEF2F8',
    bgTo: '#DCE4F0',
    glassMain: '#F8FAFC',
    glassShade: '#E2E8F0',
    capColor: '#D4AF6A',
    trimColor: '#B89352',
    labelBg: '#FFFFFF',
    labelText: '#0B1D3A',
    shape: 'arch',
  },
  'oud-garnet': {
    bgFrom: '#EEEAF2',
    bgTo: '#DCD2E5',
    glassMain: '#881337',
    glassShade: '#4C0519',
    capColor: '#D4AF6A',
    trimColor: '#FECDD3',
    labelBg: '#4C0519',
    labelText: '#FFF1F2',
    shape: 'arch',
  },
  'yara-ivory': {
    bgFrom: '#EFF3F9',
    bgTo: '#DCE4F2',
    glassMain: '#F1EFEA',
    glassShade: '#D6D0C4',
    capColor: '#1D4ED8',
    trimColor: '#D4AF6A',
    labelBg: '#FFFFFF',
    labelText: '#0B1D3A',
    shape: 'sculptural',
  },
  'yara-mango': {
    bgFrom: '#EFF2F8',
    bgTo: '#DDE5F2',
    glassMain: '#EAB308',
    glassShade: '#B45309',
    capColor: '#FFFFFF',
    trimColor: '#0B1D3A',
    labelBg: '#FEF9C3',
    labelText: '#0B1D3A',
    shape: 'sculptural',
  },
  'yara-blush': {
    bgFrom: '#EEF2F9',
    bgTo: '#DCE3F2',
    glassMain: '#F472B6',
    glassShade: '#BE185D',
    capColor: '#F8FAFC',
    trimColor: '#0B1D3A',
    labelBg: '#FDF2F8',
    labelText: '#831843',
    shape: 'sculptural',
  },
  'yara-white': {
    bgFrom: '#ECF2FA',
    bgTo: '#D4E1F2',
    glassMain: '#E2E8F0',
    glassShade: '#94A3B8',
    capColor: '#D4AF6A',
    trimColor: '#1D4ED8',
    labelBg: '#FFFFFF',
    labelText: '#0B1D3A',
    shape: 'sculptural',
  },
  'fakhar-silver': {
    bgFrom: '#E7EEF8',
    bgTo: '#C9D8EE',
    glassMain: '#1E3A8A',
    glassShade: '#0B1D3A',
    capColor: '#E2E8F0',
    trimColor: '#94A3B8',
    labelBg: '#F8FAFC',
    labelText: '#0B1D3A',
    shape: 'cylindrical',
  },
  'maahir-chrome': {
    bgFrom: '#EAF1FA',
    bgTo: '#CEDDF0',
    glassMain: '#CBD5E1',
    glassShade: '#64748B',
    capColor: '#94A3B8',
    trimColor: '#1D4ED8',
    labelBg: '#F8FAFC',
    labelText: '#0B1D3A',
    shape: 'sculptural',
  },
  'nebras-navy': {
    bgFrom: '#E6EDF7',
    bgTo: '#C7D5EB',
    glassMain: '#0F274D',
    glassShade: '#061226',
    capColor: '#D4AF6A',
    trimColor: '#D4AF6A',
    labelBg: '#0B1D3A',
    labelText: '#F5E4BF',
    shape: 'decanter',
  },
  'fursan-knight': {
    bgFrom: '#E6EBF3',
    bgTo: '#CBD4E3',
    glassMain: '#18181B',
    glassShade: '#09090B',
    capColor: '#D4AF6A',
    trimColor: '#C59B57',
    labelBg: '#18181B',
    labelText: '#F5E4BF',
    shape: 'cylindrical',
  },
  'eclaire-cream': {
    bgFrom: '#EFF3F9',
    bgTo: '#DCE3F0',
    glassMain: '#E6D6BC',
    glassShade: '#B69A71',
    capColor: '#D4AF6A',
    trimColor: '#7C582B',
    labelBg: '#FFFDF9',
    labelText: '#432B13',
    shape: 'sculptural',
  },
  'ramz-steel': {
    bgFrom: '#E7EEF8',
    bgTo: '#CCD8EC',
    glassMain: '#475569',
    glassShade: '#1E293B',
    capColor: '#CBD5E1',
    trimColor: '#3B82F6',
    labelBg: '#0F172A',
    labelText: '#E2E8F0',
    shape: 'cylindrical',
  },
  'afnan-midnight': {
    bgFrom: '#E5ECF7',
    bgTo: '#C4D3EA',
    glassMain: '#0B1D3A',
    glassShade: '#030B18',
    capColor: '#334155',
    trimColor: '#60A5FA',
    labelBg: '#0B1D3A',
    labelText: '#F8FAFC',
    shape: 'cylindrical',
  },
  'turathi-cobalt': {
    bgFrom: '#E1EEFC',
    bgTo: '#BDD7F6',
    glassMain: '#1D4ED8',
    glassShade: '#1E3A8A',
    capColor: '#D4AF6A',
    trimColor: '#93C5FD',
    labelBg: '#0B1D3A',
    labelText: '#EFF6FF',
    shape: 'faceted',
  },
  'haramain-gold': {
    bgFrom: '#EBF0F8',
    bgTo: '#D2DDEE',
    glassMain: '#D4AF6A',
    glassShade: '#9A7634',
    capColor: '#0B1D3A',
    trimColor: '#1D4ED8',
    labelBg: '#0B1D3A',
    labelText: '#F5E4BF',
    shape: 'arch',
  },
};

function splitTitleLines(rawName: string): [string, string?] {
  const cleaned = rawName
    .replace('Club de Nuit ', '')
    .replace('Rasasi ', '')
    .replace('Lattafa ', '')
    .replace("Bade'e Al Oud ", '')
    .replace('Al Haramain ', '')
    .trim();

  if (cleaned.length <= 13) {
    return [cleaned];
  }

  const words = cleaned.split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if ((line1 + ' ' + w).trim().length <= 13 && line2 === '') {
      line1 = (line1 + ' ' + w).trim();
    } else {
      line2 = (line2 + ' ' + w).trim();
    }
  }
  if (!line1) return [cleaned.slice(0, 13)];
  return line2 ? [line1, line2.slice(0, 14)] : [line1];
}

export function PerfumeBottleVisual({
  styleKey = 'sapphire-faceted',
  brand,
  name,
  className = '',
}: PerfumeBottleVisualProps) {
  const uid = useId().replace(/:/g, '');
  const gradId = `bottle-grad-${uid}`;
  const theme = STYLE_MAP[styleKey] ?? STYLE_MAP['sapphire-faceted'];
  const [line1, line2] = splitTitleLines(name);
  const brandLabel = brand === 'Otras Casas Árabes' ? 'DUBAI HOUSE' : brand.toUpperCase();

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center relative overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 50% 38%, ${theme.bgFrom} 0%, ${theme.bgTo} 100%)`,
      }}
    >
      <div className="absolute inset-x-0 bottom-0 h-10 bg-[#0B1D3A]/8 border-t border-[#0B1D3A]/10" />

      <svg
        viewBox="0 0 180 155"
        className="w-40 h-36 relative z-10 drop-shadow-[0_10px_18px_rgba(11,29,58,0.22)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={theme.glassMain} />
            <stop offset="100%" stopColor={theme.glassShade} />
          </linearGradient>
        </defs>

        <ellipse cx="90" cy="142" rx="44" ry="5.5" fill="#0B1D3A" opacity="0.18" />

        <rect x="78" y="42" width="24" height="10" rx="1" fill={theme.trimColor} />

        {theme.shape === 'decanter' ? (
          <g>
            <path d="M71 42H109L105 24H75L71 42Z" fill={theme.capColor} />
            <circle cx="90" cy="20" r="6" fill={theme.capColor} />
          </g>
        ) : theme.shape === 'sculptural' ? (
          <g>
            <ellipse cx="90" cy="30" rx="18" ry="12" fill={theme.capColor} />
            <circle cx="90" cy="30" r="4" fill={theme.trimColor} />
          </g>
        ) : (
          <g>
            <rect x="73" y="20" width="34" height="22" rx="2.5" fill={theme.capColor} />
            <rect x="73" y="34" width="34" height="3.5" fill={theme.trimColor} opacity="0.85" />
          </g>
        )}

        {theme.shape === 'faceted' ? (
          <g>
            <path
              d="M50 54L64 50H116L130 54L134 132L126 138H54L46 132L50 54Z"
              fill={`url(#${gradId})`}
              stroke={theme.trimColor}
              strokeWidth="1"
            />
            <path d="M50 54L90 82L130 54" stroke="#FFFFFF" strokeOpacity="0.22" strokeWidth="1" fill="none" />
            <path d="M90 82V138" stroke="#FFFFFF" strokeOpacity="0.14" strokeWidth="1" />
          </g>
        ) : theme.shape === 'arch' ? (
          <path
            d="M50 72C50 56 66 50 90 50C114 50 130 56 130 72V132C130 135 127 138 123 138H57C53 138 50 135 50 132V72Z"
            fill={`url(#${gradId})`}
            stroke={theme.trimColor}
            strokeWidth="1.2"
          />
        ) : theme.shape === 'sculptural' ? (
          <path
            d="M58 56C45 72 44 104 57 130C63 136 74 138 90 138C106 138 117 136 123 130C136 104 135 72 122 56C114 50 66 50 58 56Z"
            fill={`url(#${gradId})`}
            stroke={theme.trimColor}
            strokeWidth="1.2"
          />
        ) : (
          <rect
            x="50"
            y="50"
            width="80"
            height="88"
            rx="6"
            fill={`url(#${gradId})`}
            stroke={theme.trimColor}
            strokeWidth="1.2"
          />
        )}

        <rect x="56" y="60" width="4.5" height="64" rx="2" fill="#FFFFFF" opacity="0.22" />

        {/* Wider centered plaque with clean 2-line wrapping */}
        <rect
          x="59"
          y="76"
          width="62"
          height="40"
          rx="1.5"
          fill={theme.labelBg}
          stroke={theme.trimColor}
          strokeWidth="1"
        />
        <text
          x="90"
          y="88"
          textAnchor="middle"
          fill={theme.trimColor}
          fontSize="5.4"
          fontWeight="600"
          letterSpacing="1.2"
        >
          {brandLabel}
        </text>
        <text
          x="90"
          y={line2 ? '99' : '103'}
          textAnchor="middle"
          fill={theme.labelText}
          fontSize="6.3"
          fontWeight="600"
          fontFamily="Georgia, serif"
        >
          {line1}
        </text>
        {line2 && (
          <text
            x="90"
            y="108"
            textAnchor="middle"
            fill={theme.labelText}
            fontSize="6"
            fontWeight="600"
            fontFamily="Georgia, serif"
          >
            {line2}
          </text>
        )}
      </svg>
    </div>
  );
}
