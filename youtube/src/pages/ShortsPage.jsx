import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  MessageSquare,
  Music,
  Pause,
  Play,
  Share2,
  ThumbsDown,
  ThumbsUp,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import { formatViews } from '../utils/formatters';

export default function ShortsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    shorts,
    getChannelById,
    likedShorts,
    toggleShortLike,
    subscribedChannels,
    toggleSubscribe,
    showToast,
  } = useYouTube();

  const routeIdx = id ? shorts.findIndex((s) => s.id === id) : -1;
  const [localIndex, setLocalIndex] = useState(Math.max(0, routeIdx));
  const index = routeIdx >= 0 ? routeIdx : localIndex;
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [disliked, setDisliked] = useState(false);
  const videoRef = useRef(null);

  const current = shorts[index] || shorts[0];
  const channel = getChannelById(current.channelId);
  const isLiked = likedShorts.includes(current.id);
  const isSubscribed = Boolean(subscribedChannels[channel.id]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setPaused(false);
    } else {
      videoRef.current.pause();
      setPaused(true);
    }
  };

  const goTo = (nextIdx) => {
    const clamped = (nextIdx + shorts.length) % shorts.length;
    setLocalIndex(clamped);
    setDisliked(false);
    setPaused(false);
    navigate(`/shorts/${shorts[clamped].id}`, { replace: true });
  };

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        goTo(index + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        goTo(index - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  return (
    <div className="yt-shorts-viewport">
      <div className="yt-shorts-player-frame" onClick={togglePlay}>
        <video
          ref={videoRef}
          key={current.id}
          src={current.videoUrl}
          autoPlay
          loop
          muted={muted}
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />

        {/* Top controls */}
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            right: 14,
            display: 'flex',
            justifyContent: 'space-between',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="yt-icon-btn"
            style={{ background: 'rgba(0,0,0,0.48)', color: '#fff' }}
            onClick={togglePlay}
            aria-label={paused ? 'Play' : 'Pause'}
          >
            {paused ? <Play size={20} fill="#fff" /> : <Pause size={20} />}
          </button>
          <button
            className="yt-icon-btn"
            style={{ background: 'rgba(0,0,0,0.48)', color: '#fff' }}
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute' : 'Mute'}
          >
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        </div>

        {/* Bottom overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 'auto 0 0 0',
            padding: '48px 16px 18px',
            background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)',
            color: '#fff',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <Link to={`/channel/${channel.handle}`}>
              <img
                src={channel.avatar}
                alt={channel.name}
                style={{ width: 34, height: 34, borderRadius: '50%' }}
              />
            </Link>
            <Link
              to={`/channel/${channel.handle}`}
              style={{ fontWeight: 600, fontSize: 14 }}
            >
              {channel.handle}
            </Link>
            <button
              className="yt-sub-btn"
              style={{
                height: 30,
                padding: '0 12px',
                fontSize: 12,
                marginLeft: 4,
                background: isSubscribed ? 'rgba(255,255,255,0.22)' : '#ffffff',
                color: isSubscribed ? '#ffffff' : '#0f0f0f',
              }}
              onClick={() => toggleSubscribe(channel.id)}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>
          <div style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.35, marginBottom: 8 }}>
            {current.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, opacity: 0.9 }}>
            <Music size={13} />
            <span>{current.music}</span>
          </div>
        </div>
      </div>

      {/* Action Rail */}
      <div className="yt-shorts-rail">
        <button
          className="yt-shorts-rail-btn"
          onClick={() => {
            toggleShortLike(current.id);
            setDisliked(false);
          }}
        >
          <span
            className="yt-shorts-rail-circle"
            style={isLiked ? { background: 'var(--yt-text-primary)', color: 'var(--yt-bg)' } : {}}
          >
            <ThumbsUp size={22} />
          </span>
          <span>{formatViews(current.likes + (isLiked ? 1 : 0))}</span>
        </button>

        <button
          className="yt-shorts-rail-btn"
          onClick={() => setDisliked((d) => !d)}
        >
          <span
            className="yt-shorts-rail-circle"
            style={disliked ? { background: 'var(--yt-text-primary)', color: 'var(--yt-bg)' } : {}}
          >
            <ThumbsDown size={22} />
          </span>
          <span>Dislike</span>
        </button>

        <button
          className="yt-shorts-rail-btn"
          onClick={() => showToast(`${formatViews(current.commentsCount)} comments`)}
        >
          <span className="yt-shorts-rail-circle">
            <MessageSquare size={22} />
          </span>
          <span>{formatViews(current.commentsCount)}</span>
        </button>

        <button
          className="yt-shorts-rail-btn"
          onClick={() => {
            navigator.clipboard?.writeText(window.location.href).catch(() => {});
            showToast('Short link copied');
          }}
        >
          <span className="yt-shorts-rail-circle">
            <Share2 size={22} />
          </span>
          <span>Share</span>
        </button>
      </div>

      {/* Prev / Next Navigation Buttons */}
      <div
        style={{
          position: 'fixed',
          right: 24,
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <button
          className="yt-icon-btn"
          style={{ background: 'var(--yt-bg-secondary)' }}
          onClick={() => goTo(index - 1)}
          title="Previous Short (Up Arrow)"
        >
          <ArrowUp size={20} />
        </button>
        <button
          className="yt-icon-btn"
          style={{ background: 'var(--yt-bg-secondary)' }}
          onClick={() => goTo(index + 1)}
          title="Next Short (Down Arrow)"
        >
          <ArrowDown size={20} />
        </button>
      </div>
    </div>
  );
}
