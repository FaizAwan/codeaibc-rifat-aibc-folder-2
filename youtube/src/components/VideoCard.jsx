import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ban, Clock, ListPlus, MoreVertical, Radio, Share2 } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import {
  formatDuration,
  formatRelativeTime,
  formatViews,
  generateFallbackThumbnail,
} from '../utils/formatters';
import { VerifiedBadge } from './Icons';

export default function VideoCard({
  video,
  onSavePlaylist,
  onShare,
  hideChannelAvatar = false,
}) {
  const { getChannelById, watchHistory, toggleWatchLater, watchLater, hideVideo } = useYouTube();
  const channel = getChannelById(video.channelId);
  const historyItem = watchHistory.find((h) => h.videoId === video.id);

  const [erroredSrc, setErroredSrc] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const imgSrc =
    erroredSrc === video.thumbnail
      ? generateFallbackThumbnail(video.title, video.accentColor)
      : video.thumbnail;

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const inWatchLater = watchLater.includes(video.id);

  return (
    <article className="yt-video-card">
      <Link to={`/watch/${video.id}`} className="yt-thumb-wrap">
        <img
          src={imgSrc}
          alt={video.title}
          className="yt-thumb-img"
          loading="lazy"
          onError={() => setErroredSrc(video.thumbnail)}
        />
        {video.isLive ? (
          <span className="yt-thumb-live">
            <Radio size={12} />
            LIVE
          </span>
        ) : (
          <span className="yt-thumb-duration">{formatDuration(video.duration)}</span>
        )}
        {historyItem && historyItem.progress > 0.04 && (
          <div className="yt-thumb-progress">
            <div
              className="yt-thumb-progress-fill"
              style={{ width: `${Math.min(100, Math.round(historyItem.progress * 100))}%` }}
            />
          </div>
        )}
      </Link>

      <div className="yt-card-body">
        {!hideChannelAvatar && (
          <Link to={`/channel/${channel.handle}`} title={channel.name}>
            <img src={channel.avatar} alt={channel.name} className="yt-card-avatar" />
          </Link>
        )}

        <div className="yt-card-meta">
          <Link to={`/watch/${video.id}`} className="yt-card-title" title={video.title}>
            {video.title}
          </Link>

          <div>
            <Link to={`/channel/${channel.handle}`} className="yt-card-channel">
              <span>{channel.name}</span>
              {channel.verified && <VerifiedBadge size={14} />}
            </Link>
          </div>

          <div className="yt-card-stats">
            {video.isLive
              ? `${formatViews(video.views)} watching`
              : `${formatViews(video.views)} views • ${formatRelativeTime(video.uploadedAt)}`}
          </div>
        </div>

        <div ref={menuRef} style={{ position: 'relative' }}>
          <button
            type="button"
            className={`yt-card-menu-btn ${menuOpen ? 'open' : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setMenuOpen((prev) => !prev);
            }}
            aria-label="More actions"
          >
            <MoreVertical size={18} />
          </button>

          {menuOpen && (
            <div className="yt-popover" style={{ top: 32, right: 0, width: 220 }}>
              <button
                className="yt-menu-item"
                onClick={() => {
                  toggleWatchLater(video.id);
                  setMenuOpen(false);
                }}
              >
                <Clock size={18} />
                <span>{inWatchLater ? 'Remove from Watch later' : 'Save to Watch later'}</span>
              </button>
              <button
                className="yt-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onSavePlaylist?.(video.id);
                }}
              >
                <ListPlus size={18} />
                <span>Save to playlist</span>
              </button>
              <button
                className="yt-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  onShare?.(video.id);
                }}
              >
                <Share2 size={18} />
                <span>Share</span>
              </button>
              <div className="yt-divider" />
              <button
                className="yt-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  hideVideo(video.id);
                }}
              >
                <Ban size={18} />
                <span>Not interested</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
