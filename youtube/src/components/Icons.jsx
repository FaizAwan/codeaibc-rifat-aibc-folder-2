import { useId } from 'react';

export function FunTubeLogo({ theme }) {
  const gradId = useId();
  const textColor = theme === 'dark' ? '#FFFFFF' : '#0F0F0F';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 7,
      }}
      aria-label="FunTube"
    >
      <svg width="32" height="24" viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF2E4C" />
            <stop offset="100%" stopColor="#FF7A00" />
          </linearGradient>
        </defs>
        <rect x="2" y="4" width="60" height="40" rx="14" fill={`url(#${gradId})`} />
        <path
          d="M25.5 14.8c0-1.15 1.25-1.87 2.25-1.29l15.4 8.95c.99.58.99 2.01 0 2.58l-15.4 8.95c-1 .58-2.25-.14-2.25-1.29V14.8Z"
          fill="#FFFFFF"
        />
        <circle cx="51" cy="13" r="3.2" fill="#FFE066" />
      </svg>
      <span
        style={{
          fontSize: 19,
          fontWeight: 700,
          letterSpacing: '-0.6px',
          lineHeight: 1,
          color: textColor,
        }}
      >
        <span style={{ color: '#FF3D3D' }}>Fun</span>Tube
      </span>
    </span>
  );
}

export function ShortsIcon({ size = 22, color = 'currentColor', filled = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M17.77 10.32a2.5 2.5 0 0 0-1.1-2.07l-1.4-.93a1 1 0 0 1 0-1.66l1.33-.88a2.5 2.5 0 0 0-2.76-4.16l-7.61 5.07a2.5 2.5 0 0 0 0 4.16l1.4.93a1 1 0 0 1 0 1.66l-1.33.88a2.5 2.5 0 0 0 2.76 4.16l7.61-5.07a2.5 2.5 0 0 0 1.1-2.09Z"
        fill={filled ? '#FF0000' : 'none'}
        stroke={filled ? '#FF0000' : color}
        strokeWidth="1.7"
      />
      <polygon points="10,8.5 10,13.5 14.5,11" fill={filled ? '#FFFFFF' : color} />
    </svg>
  );
}

export function VerifiedBadge({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" title="Verified" aria-label="Verified">
      <circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.6" />
      <path
        d="M9.5 12.2 11.2 14l3.8-4"
        stroke="var(--yt-bg)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
