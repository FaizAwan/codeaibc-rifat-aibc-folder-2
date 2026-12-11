import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PauseCircle, PlayCircle, Search, Trash2, X } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import {
  formatDuration,
  formatRelativeTime,
  formatViews,
  generateFallbackThumbnail,
} from '../utils/formatters';

export default function HistoryPage() {
  const {
    watchHistory,
    historyPaused,
    getVideoById,
    getChannelById,
    removeFromHistory,
    clearHistory,
    toggleHistoryPaused,
  } = useYouTube();

  const [filterText, setFilterText] = useState('');

  const items = watchHistory
    .map((entry) => {
      const video = getVideoById(entry.videoId);
      if (!video) return null;
      const channel = getChannelById(video.channelId);
      return { ...entry, video, channel };
    })
    .filter(Boolean)
    .filter(({ video, channel }) => {
      const q = filterText.trim().toLowerCase();
      if (!q) return true;
      return (
        video.title.toLowerCase().includes(q) || channel.name.toLowerCase().includes(q)
      );
    });

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: '0 auto',
        padding: '24px 24px 64px',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr) 320px',
        gap: 36,
      }}
    >
      <div>
        <h1 style={{ margin: '0 0 22px', fontSize: 28 }}>Watch history</h1>

        {items.length === 0 ? (
          <div style={{ padding: '48px 0', color: 'var(--yt-text-secondary)' }}>
            {filterText
              ? `No watch history matches “${filterText}”.`
              : 'Your watch history is empty.'}
          </div>
        ) : (
          items.map(({ video, channel, watchedAt, progress }) => (
            <div
              key={video.id}
              style={{
                display: 'flex',
                gap: 16,
                marginBottom: 18,
                alignItems: 'flex-start',
              }}
            >
              <Link
                to={`/watch/${video.id}`}
                style={{
                  width: 246,
                  aspectRatio: '16 / 9',
                  borderRadius: 10,
                  overflow: 'hidden',
                  position: 'relative',
                  flexShrink: 0,
                  background: 'var(--yt-bg-secondary)',
                }}
              >
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.src = generateFallbackThumbnail(video.title, video.accentColor);
                  }}
                />
                <span className="yt-thumb-duration">{formatDuration(video.duration)}</span>
                {progress > 0.04 && (
                  <div className="yt-thumb-progress">
                    <div
                      className="yt-thumb-progress-fill"
                      style={{ width: `${Math.min(100, Math.round(progress * 100))}%` }}
                    />
                  </div>
                )}
              </Link>

              <div style={{ flex: 1, minWidth: 0 }}>
                <Link
                  to={`/watch/${video.id}`}
                  style={{ fontSize: 17, fontWeight: 500, lineHeight: 1.35, display: 'block' }}
                >
                  {video.title}
                </Link>
                <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginTop: 4 }}>
                  <Link to={`/channel/${channel.handle}`}>{channel.name}</Link> •{' '}
                  {formatViews(video.views)} views • Watched {formatRelativeTime(watchedAt)}
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: 'var(--yt-text-secondary)',
                    marginTop: 8,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {video.description}
                </div>
              </div>

              <button
                className="yt-icon-btn yt-icon-btn-sm"
                title="Remove from watch history"
                onClick={() => removeFromHistory(video.id)}
              >
                <X size={18} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Right Controls */}
      <aside>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            borderBottom: '1px solid var(--yt-border)',
            paddingBottom: 8,
            marginBottom: 20,
          }}
        >
          <Search size={18} color="var(--yt-text-secondary)" />
          <input
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Search watch history"
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: 14,
            }}
          />
          {filterText && (
            <button onClick={() => setFilterText('')}>
              <X size={16} />
            </button>
          )}
        </div>

        <button className="yt-menu-item" onClick={clearHistory}>
          <Trash2 size={18} />
          <span>Clear all watch history</span>
        </button>

        <button className="yt-menu-item" onClick={toggleHistoryPaused}>
          {historyPaused ? <PlayCircle size={18} /> : <PauseCircle size={18} />}
          <span>{historyPaused ? 'Turn on watch history' : 'Pause watch history'}</span>
        </button>
      </aside>
    </div>
  );
}
