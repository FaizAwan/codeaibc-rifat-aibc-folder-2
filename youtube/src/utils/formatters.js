/**
 * Formatting helpers and deterministic SVG fallback generators.
 */

export function formatViews(views) {
  if (views == null || Number.isNaN(views)) return '0 views';
  if (views >= 1_000_000_000) {
    return `${(views / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (views >= 1_000_000) {
    return `${(views / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (views >= 1_000) {
    return `${(views / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return `${views}`;
}

export function formatSubscribers(count) {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M subscribers`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, '')}K subscribers`;
  }
  return `${count} subscribers`;
}

export function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatRelativeTime(isoDate) {
  const then = new Date(isoDate).getTime();
  const now = Date.now();
  const diffSec = Math.max(1, Math.floor((now - then) / 1000));
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [label, secs] of units) {
    const val = Math.floor(diffSec / secs);
    if (val >= 1) {
      return `${val} ${label}${val > 1 ? 's' : ''} ago`;
    }
  }
  return 'Just now';
}

export function formatFullDate(isoDate) {
  return new Date(isoDate).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Generates a crisp data-URI SVG thumbnail fallback when an external image is unavailable.
 */
export function generateFallbackThumbnail(title = 'Video', accent = '#ff0000') {
  const safeTitle = String(title).replace(/[<>&"']/g, '').slice(0, 42);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#18181b"/>
        <stop offset="55%" stop-color="#27272a"/>
        <stop offset="100%" stop-color="${accent}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#g)"/>
    <circle cx="520" cy="70" r="110" fill="${accent}" opacity="0.18"/>
    <circle cx="110" cy="300" r="140" fill="#ffffff" opacity="0.06"/>
    <rect x="44" y="246" width="552" height="2" fill="#ffffff" opacity="0.25"/>
    <text x="44" y="216" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="26" font-weight="700">${safeTitle}</text>
    <circle cx="320" cy="128" r="34" fill="rgba(0,0,0,0.55)"/>
    <polygon points="310,112 310,144 338,128" fill="#ffffff"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function generateAvatarSvg(name = 'U', bg = '#cc0000') {
  const letter = (name || 'U').trim().charAt(0).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" rx="48" fill="${bg}"/>
    <text x="48" y="61" text-anchor="middle" fill="#ffffff" font-family="Roboto, Arial, sans-serif" font-size="42" font-weight="700">${letter}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
