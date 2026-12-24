import React from 'react';

/**
 * Mahalliy SVG mahsulot rasmlari — tashqi URL yoki ruxsatsiz rasm ishlatilmaydi.
 */
export function ProductIllustration({ type, accent = '#007F79', className = 'w-full h-full' }) {
  const renderShape = () => {
    switch (type) {
      case 'headphones':
        return (
          <g>
            <path
              d="M42 74V58C42 36 58 22 80 22C102 22 118 36 118 58V74"
              stroke="#0F172A"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <rect x="30" y="64" width="18" height="36" rx="9" fill={accent} />
            <rect x="112" y="64" width="18" height="36" rx="9" fill={accent} />
            <rect x="44" y="68" width="8" height="28" rx="4" fill="#CBD5E1" />
            <rect x="108" y="68" width="8" height="28" rx="4" fill="#CBD5E1" />
          </g>
        );
      case 'keyboard':
        return (
          <g>
            <rect x="18" y="42" width="124" height="52" rx="10" fill="#0F172A" />
            <rect x="26" y="50" width="14" height="10" rx="2" fill="#E2E8F0" />
            <rect x="44" y="50" width="14" height="10" rx="2" fill="#E2E8F0" />
            <rect x="62" y="50" width="14" height="10" rx="2" fill="#E2E8F0" />
            <rect x="80" y="50" width="14" height="10" rx="2" fill="#E2E8F0" />
            <rect x="98" y="50" width="14" height="10" rx="2" fill="#E2E8F0" />
            <rect x="116" y="50" width="18" height="10" rx="2" fill={accent} />
            <rect x="26" y="64" width="20" height="10" rx="2" fill="#CBD5E1" />
            <rect x="50" y="64" width="14" height="10" rx="2" fill="#CBD5E1" />
            <rect x="68" y="64" width="14" height="10" rx="2" fill="#CBD5E1" />
            <rect x="86" y="64" width="14" height="10" rx="2" fill="#CBD5E1" />
            <rect x="104" y="64" width="30" height="10" rx="2" fill="#CBD5E1" />
            <rect x="48" y="78" width="64" height="9" rx="3" fill={accent} />
          </g>
        );
      case 'mouse':
        return (
          <g>
            <rect x="54" y="24" width="52" height="80" rx="26" fill="#0F172A" />
            <line x1="80" y1="24" x2="80" y2="56" stroke="#334155" strokeWidth="2" />
            <rect x="76" y="34" width="8" height="16" rx="4" fill={accent} />
            <circle cx="80" cy="82" r="5" fill="#94A3B8" opacity="0.5" />
          </g>
        );
      case 'webcam':
        return (
          <g>
            <rect x="42" y="32" width="76" height="46" rx="14" fill="#0F172A" />
            <circle cx="80" cy="55" r="15" fill="#1E293B" stroke={accent} strokeWidth="4" />
            <circle cx="80" cy="55" r="6" fill="#38BDF8" />
            <circle cx="106" cy="43" r="3" fill="#22C55E" />
            <path d="M64 78L52 98H108L96 78H64Z" fill="#334155" />
          </g>
        );
      case 'speaker':
        return (
          <g>
            <rect x="48" y="24" width="64" height="84" rx="16" fill="#0F172A" />
            <circle cx="80" cy="50" r="12" fill="#1E293B" stroke={accent} strokeWidth="3" />
            <circle cx="80" cy="82" r="18" fill="#1E293B" stroke={accent} strokeWidth="4" />
            <circle cx="80" cy="82" r="6" fill={accent} />
          </g>
        );
      case 'monitor':
        return (
          <g>
            <rect x="24" y="24" width="112" height="68" rx="8" fill="#0F172A" />
            <rect x="30" y="30" width="100" height="54" rx="4" fill="#E6F5F3" />
            <rect x="42" y="42" width="44" height="8" rx="4" fill={accent} />
            <rect x="42" y="56" width="72" height="6" rx="3" fill="#94A3B8" />
            <rect x="42" y="67" width="54" height="6" rx="3" fill="#CBD5E1" />
            <rect x="72" y="92" width="16" height="14" fill="#334155" />
            <rect x="54" y="104" width="52" height="6" rx="3" fill="#0F172A" />
          </g>
        );
      case 'watch':
        return (
          <g>
            <rect x="64" y="16" width="32" height="96" rx="8" fill="#334155" />
            <rect x="50" y="36" width="60" height="56" rx="16" fill="#0F172A" stroke={accent} strokeWidth="3" />
            <text x="80" y="62" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="700">
              12:45
            </text>
            <rect x="64" y="70" width="32" height="5" rx="2.5" fill={accent} />
          </g>
        );
      case 'hub':
        return (
          <g>
            <path d="M24 64H52" stroke="#0F172A" strokeWidth="6" strokeLinecap="round" />
            <rect x="52" y="44" width="84" height="40" rx="10" fill="#0F172A" />
            <rect x="64" y="56" width="14" height="16" rx="3" fill={accent} />
            <rect x="84" y="56" width="14" height="16" rx="3" fill="#E2E8F0" />
            <rect x="104" y="56" width="14" height="16" rx="3" fill="#E2E8F0" />
          </g>
        );
      case 'microphone':
        return (
          <g>
            <rect x="64" y="22" width="32" height="50" rx="16" fill="#0F172A" />
            <line x1="70" y1="36" x2="90" y2="36" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            <line x1="70" y1="45" x2="90" y2="45" stroke={accent} strokeWidth="3" strokeLinecap="round" />
            <path d="M52 54V60C52 75 64 86 80 86C96 86 108 75 108 60V54" stroke="#334155" strokeWidth="5" fill="none" strokeLinecap="round" />
            <line x1="80" y1="86" x2="80" y2="104" stroke="#0F172A" strokeWidth="5" />
            <rect x="56" y="102" width="48" height="7" rx="3.5" fill="#0F172A" />
          </g>
        );
      case 'powerbank':
        return (
          <g>
            <rect x="46" y="22" width="68" height="86" rx="14" fill="#0F172A" />
            <rect x="58" y="34" width="44" height="24" rx="6" fill="#1E293B" />
            <text x="80" y="51" textAnchor="middle" fill="#2DD4BF" fontSize="13" fontWeight="700">
              100%
            </text>
            <path d="M84 68L72 84H80L76 96L88 80H80L84 68Z" fill={accent} />
          </g>
        );
      case 'ringlight':
        return (
          <g>
            <circle cx="80" cy="52" r="28" stroke={accent} strokeWidth="9" fill="none" />
            <circle cx="80" cy="52" r="28" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeDasharray="8 6" />
            <line x1="80" y1="80" x2="80" y2="106" stroke="#0F172A" strokeWidth="5" />
            <rect x="56" y="102" width="48" height="7" rx="3.5" fill="#0F172A" />
          </g>
        );
      case 'stand':
      default:
        return (
          <g>
            <path d="M32 76L86 42L126 42" stroke="#0F172A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M34 94H122" stroke="#334155" strokeWidth="7" strokeLinecap="round" />
            <path d="M54 94L78 62" stroke={accent} strokeWidth="6" strokeLinecap="round" />
            <path d="M106 94L92 62" stroke={accent} strokeWidth="6" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 160 128"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={type}
    >
      <rect width="160" height="128" rx="14" fill="#F1F5F9" />
      <circle cx="132" cy="24" r="18" fill="#E6F5F3" />
      <circle cx="26" cy="104" r="14" fill="#E2E8F0" />
      {renderShape()}
    </svg>
  );
}
