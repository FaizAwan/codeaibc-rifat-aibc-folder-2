import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Clock, ListVideo, Play, Plus, Shuffle, ThumbsUp, Trash2 } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import {
  formatDuration,
  formatViews,
  generateFallbackThumbnail,
} from '../utils/formatters';

export function PlaylistsOverviewPage() {
  const {
    watchLater,
    likedVideos,
    customPlaylists,
    getVideoById,
    createPlaylist,
    deletePlaylist,
  } = useYouTube();

  const [newName, setNewName] = useState('');

  const builtInCards = [
    {
      id: 'watch-later',
      title: 'Watch later',
      count: watchLater.length,
      firstVideo: getVideoById(watchLater[0]),
      icon: Clock,
    },
    {
      id: 'liked',
      title: 'Liked videos',
      count: likedVideos.length,
      firstVideo: getVideoById(likedVideos[0]),
      icon: ThumbsUp,
    },
  ];

  const handleCreate = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    createPlaylist(newName);
    setNewName('');
  };

  return (
    <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 24px 64px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 28 }}>Playlists</h1>

        <form onSubmit={handleCreate} style={{ display: 'flex', gap: 8 }}>
          <input
            className="yt-input-field"
            style={{ width: 220 }}
            placeholder="New playlist name..."
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
          <button type="submit" className="yt-primary-btn" disabled={!newName.trim()}>
            <Plus size={16} style={{ marginRight: 4 }} /> Create
          </button>
        </form>
      </div>

      <div className="yt-video-grid">
        {builtInCards.map((card) => (
          <Link key={card.id} to={`/playlist/${card.id}`} className="yt-video-card">
            <div className="yt-thumb-wrap">
              <img
                src={
                  card.firstVideo?.thumbnail ||
                  generateFallbackThumbnail(card.title, '#2563eb')
                }
                alt={card.title}
                className="yt-thumb-img"
                onError={(e) => {
                  e.currentTarget.src = generateFallbackThumbnail(card.title, '#2563eb');
                }}
              />
              <span className="yt-thumb-duration">
                <ListVideo size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {card.count} videos
              </span>
            </div>
            <div style={{ marginTop: 10, fontWeight: 600, fontSize: 16 }}>{card.title}</div>
            <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginTop: 2 }}>
              View full playlist
            </div>
          </Link>
        ))}

        {customPlaylists.map((pl) => {
          const first = getVideoById(pl.videoIds[0]);
          return (
            <div key={pl.id} className="yt-video-card">
              <Link to={`/playlist/${pl.id}`} className="yt-thumb-wrap">
                <img
                  src={first?.thumbnail || generateFallbackThumbnail(pl.name, '#7c3aed')}
                  alt={pl.name}
                  className="yt-thumb-img"
                  onError={(e) => {
                    e.currentTarget.src = generateFallbackThumbnail(pl.name, '#7c3aed');
                  }}
                />
                <span className="yt-thumb-duration">
                  <ListVideo size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {pl.videoIds.length} videos
                </span>
              </Link>
              <div
                style={{
                  marginTop: 10,
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                }}
              >
                <div>
                  <Link to={`/playlist/${pl.id}`} style={{ fontWeight: 600, fontSize: 16 }}>
                    {pl.name}
                  </Link>
                  <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginTop: 2 }}>
                    {pl.visibility} • {pl.videoIds.length} videos
                  </div>
                </div>
                <button
                  className="yt-icon-btn yt-icon-btn-sm"
                  title="Delete playlist"
                  onClick={() => deletePlaylist(pl.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PlaylistDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    watchLater,
    likedVideos,
    customPlaylists,
    getVideoById,
    getChannelById,
    toggleWatchLater,
    toggleLikeVideo,
    toggleVideoInPlaylist,
  } = useYouTube();

  let title = 'Playlist';
  let videoIds = [];
  let onRemove = null;

  if (id === 'watch-later') {
    title = 'Watch later';
    videoIds = watchLater;
    onRemove = toggleWatchLater;
  } else if (id === 'liked') {
    title = 'Liked videos';
    videoIds = likedVideos;
    onRemove = toggleLikeVideo;
  } else {
    const found = customPlaylists.find((p) => p.id === id);
    if (found) {
      title = found.name;
      videoIds = found.videoIds;
      onRemove = (vidId) => toggleVideoInPlaylist(found.id, vidId);
    }
  }

  const videos = videoIds.map((vidId) => getVideoById(vidId)).filter(Boolean);
  const cover = videos[0]?.thumbnail || generateFallbackThumbnail(title, '#2563eb');

  const playIndex = (idx) => {
    if (!videos[idx]) return;
    navigate(`/watch/${videos[idx].id}?list=${id}`);
  };

  return (
    <div
      style={{
        maxWidth: 1400,
        margin: '0 auto',
        padding: '24px 24px 64px',
        display: 'grid',
        gridTemplateColumns: '360px minmax(0, 1fr)',
        gap: 28,
      }}
    >
      {/* Left Hero Panel */}
      <aside
        style={{
          background: 'linear-gradient(180deg, rgba(62,166,255,0.22) 0%, var(--yt-bg-secondary) 100%)',
          borderRadius: 16,
          padding: 24,
          alignSelf: 'start',
        }}
      >
        <img
          src={cover}
          alt={title}
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
            borderRadius: 12,
            objectFit: 'cover',
            marginBottom: 18,
          }}
          onError={(e) => {
            e.currentTarget.src = generateFallbackThumbnail(title, '#2563eb');
          }}
        />
        <h1 style={{ margin: '0 0 8px', fontSize: 24 }}>{title}</h1>
        <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginBottom: 18 }}>
          Your Channel • {videos.length} videos
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="yt-sub-btn"
            style={{ marginLeft: 0, flex: 1, justifyContent: 'center' }}
            disabled={videos.length === 0}
            onClick={() => playIndex(0)}
          >
            <Play size={16} fill="currentColor" />
            <span>Play all</span>
          </button>
          <button
            className="yt-pill-btn"
            style={{ flex: 1, justifyContent: 'center' }}
            disabled={videos.length === 0}
            onClick={() => playIndex(Math.floor(Math.random() * videos.length))}
          >
            <Shuffle size={16} />
            <span>Shuffle</span>
          </button>
        </div>
      </aside>

      {/* Right Video List */}
      <div>
        {videos.length === 0 ? (
          <div style={{ padding: '48px 0', color: 'var(--yt-text-secondary)' }}>
            No videos in this playlist yet.
          </div>
        ) : (
          videos.map((v, idx) => {
            const ch = getChannelById(v.channelId);
            return (
              <div
                key={v.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '10px 8px',
                  borderRadius: 10,
                  marginBottom: 6,
                }}
              >
                <span
                  style={{
                    width: 24,
                    textAlign: 'center',
                    fontSize: 13,
                    color: 'var(--yt-text-secondary)',
                  }}
                >
                  {idx + 1}
                </span>
                <Link
                  to={`/watch/${v.id}?list=${id}`}
                  style={{
                    width: 160,
                    aspectRatio: '16 / 9',
                    borderRadius: 8,
                    overflow: 'hidden',
                    position: 'relative',
                    flexShrink: 0,
                    background: 'var(--yt-bg-secondary)',
                  }}
                >
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.currentTarget.src = generateFallbackThumbnail(v.title, v.accentColor);
                    }}
                  />
                  <span className="yt-thumb-duration">{formatDuration(v.duration)}</span>
                </Link>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Link
                    to={`/watch/${v.id}?list=${id}`}
                    style={{ fontSize: 15, fontWeight: 500, display: 'block', marginBottom: 4 }}
                  >
                    {v.title}
                  </Link>
                  <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)' }}>
                    {ch.name} • {formatViews(v.views)} views
                  </div>
                </div>
                {onRemove && (
                  <button
                    className="yt-icon-btn yt-icon-btn-sm"
                    title="Remove from playlist"
                    onClick={() => onRemove(v.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
