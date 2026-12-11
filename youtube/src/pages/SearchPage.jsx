import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Radio, SlidersHorizontal } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import {
  formatDuration,
  formatRelativeTime,
  formatSubscribers,
  formatViews,
  generateFallbackThumbnail,
} from '../utils/formatters';
import { VerifiedBadge } from '../components/Icons';

function SearchVideoRow({ video, channel }) {
  const [src, setSrc] = useState(video.thumbnail);
  return (
    <div className="yt-search-result-card">
      <Link to={`/watch/${video.id}`} className="yt-search-result-thumb">
        <img
          src={src}
          alt={video.title}
          onError={() => setSrc(generateFallbackThumbnail(video.title, video.accentColor))}
        />
        {video.isLive ? (
          <span className="yt-thumb-live">
            <Radio size={12} /> LIVE
          </span>
        ) : (
          <span className="yt-thumb-duration">{formatDuration(video.duration)}</span>
        )}
      </Link>

      <div style={{ flex: 1, minWidth: 0 }}>
        <Link
          to={`/watch/${video.id}`}
          style={{ fontSize: 18, fontWeight: 500, lineHeight: 1.35, display: 'block' }}
        >
          {video.title}
        </Link>
        <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)', marginTop: 4 }}>
          {formatViews(video.views)} views • {formatRelativeTime(video.uploadedAt)}
        </div>
        <Link
          to={`/channel/${channel.handle}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            margin: '12px 0',
            fontSize: 13,
            color: 'var(--yt-text-secondary)',
          }}
        >
          <img
            src={channel.avatar}
            alt={channel.name}
            style={{ width: 24, height: 24, borderRadius: '50%' }}
          />
          <span>{channel.name}</span>
          {channel.verified && <VerifiedBadge size={13} />}
        </Link>
        <div
          style={{
            fontSize: 13,
            color: 'var(--yt-text-secondary)',
            lineHeight: 1.45,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {video.description}
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('search_query') || '').trim();
  const { allVideos, allChannels, getChannelById, subscribedChannels, toggleSubscribe } =
    useYouTube();

  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'videos' | 'channels'
  const [sortBy, setSortBy] = useState('relevance'); // 'relevance' | 'views' | 'date'

  const q = query.toLowerCase();

  const matchedChannels = useMemo(() => {
    if (!q || typeFilter === 'videos') return [];
    return allChannels.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
    );
  }, [allChannels, q, typeFilter]);

  const matchedVideos = useMemo(() => {
    if (typeFilter === 'channels') return [];
    const list = allVideos.filter((v) => {
      if (!q) return true;
      const ch = getChannelById(v.channelId);
      return (
        v.title.toLowerCase().includes(q) ||
        v.description.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.tags?.some((t) => t.toLowerCase().includes(q)) ||
        ch.name.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'views') {
      return [...list].sort((a, b) => b.views - a.views);
    }
    if (sortBy === 'date') {
      return [...list].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    }
    return list;
  }, [allVideos, q, getChannelById, typeFilter, sortBy]);

  return (
    <div className="yt-search-page">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          paddingBottom: 14,
          marginBottom: 18,
          borderBottom: '1px solid var(--yt-border)',
        }}
      >
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {[
            ['all', 'All'],
            ['videos', 'Videos'],
            ['channels', 'Channels'],
          ].map(([key, label]) => (
            <button
              key={key}
              className={`yt-chip ${typeFilter === key ? 'active' : ''}`}
              onClick={() => setTypeFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SlidersHorizontal size={16} color="var(--yt-text-secondary)" />
          <select
            className="yt-input-field"
            style={{ width: 'auto', padding: '6px 10px' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="views">Sort: View count</option>
            <option value="date">Sort: Upload date</option>
          </select>
        </div>
      </div>

      {matchedChannels.map((ch) => {
        const isSub = Boolean(subscribedChannels[ch.id]);
        return (
          <div
            key={ch.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              padding: '18px 0',
              marginBottom: 18,
              borderBottom: '1px solid var(--yt-border)',
              flexWrap: 'wrap',
            }}
          >
            <Link
              to={`/channel/${ch.handle}`}
              style={{ display: 'flex', alignItems: 'center', gap: 24, flex: 1, minWidth: 260 }}
            >
              <img
                src={ch.avatar}
                alt={ch.name}
                style={{ width: 96, height: 96, borderRadius: '50%', flexShrink: 0 }}
              />
              <div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>{ch.name}</span>
                  {ch.verified && <VerifiedBadge size={15} />}
                </div>
                <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginTop: 4 }}>
                  {ch.handle} • {formatSubscribers(ch.subscribers)}
                </div>
                <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginTop: 6 }}>
                  {ch.description}
                </div>
              </div>
            </Link>

            <button
              className={`yt-sub-btn ${isSub ? 'subscribed' : ''}`}
              onClick={() => toggleSubscribe(ch.id)}
            >
              {isSub ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>
        );
      })}

      {matchedVideos.length === 0 && matchedChannels.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '64px 16px' }}>
          <h2 style={{ margin: '0 0 8px' }}>No results found for “{query}”</h2>
          <p style={{ color: 'var(--yt-text-secondary)' }}>
            Try different keywords or check your spelling.
          </p>
        </div>
      ) : (
        matchedVideos.map((video) => (
          <SearchVideoRow key={video.id} video={video} channel={getChannelById(video.channelId)} />
        ))
      )}
    </div>
  );
}
