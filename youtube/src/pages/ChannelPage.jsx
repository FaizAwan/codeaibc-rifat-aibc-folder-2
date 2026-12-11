import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Globe, Info, TrendingUp, Users } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import { formatSubscribers, formatViews, generateFallbackThumbnail } from '../utils/formatters';
import { VerifiedBadge } from '../components/Icons';
import VideoCard from '../components/VideoCard';
import { SaveToPlaylistModal, ShareModal } from '../components/Modals';

export default function ChannelPage() {
  const { handle } = useParams();
  const {
    getChannelByHandle,
    allVideos,
    shorts,
    subscribedChannels,
    toggleSubscribe,
    setUploadModalOpen,
  } = useYouTube();

  const channel = getChannelByHandle(handle || '@fireship');
  const [tab, setTab] = useState('videos');
  const [sortBy, setSortBy] = useState('latest');
  const [playlistVideoId, setPlaylistVideoId] = useState(null);
  const [shareVideoId, setShareVideoId] = useState(null);

  const channelVideos = useMemo(() => {
    if (!channel) return [];
    const list = allVideos.filter((v) => v.channelId === channel.id);
    if (sortBy === 'popular') return [...list].sort((a, b) => b.views - a.views);
    if (sortBy === 'oldest') return [...list].sort((a, b) => new Date(a.uploadedAt) - new Date(b.uploadedAt));
    return [...list].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
  }, [allVideos, channel, sortBy]);

  const channelShorts = useMemo(() => {
    if (!channel) return [];
    return shorts.filter((s) => s.channelId === channel.id);
  }, [shorts, channel]);

  if (!channel) {
    return (
      <div style={{ padding: '64px 24px', textAlign: 'center' }}>
        <h2>Channel not found</h2>
        <Link to="/" className="yt-primary-btn" style={{ marginTop: 12 }}>
          Go Home
        </Link>
      </div>
    );
  }

  const isOwnChannel = channel.id === 'ch-you';
  const isSubscribed = Boolean(subscribedChannels[channel.id]);

  return (
    <div style={{ maxWidth: 1284, margin: '0 auto', paddingBottom: 64 }}>
      {/* Banner */}
      <div
        style={{
          height: 200,
          margin: '16px 24px 0',
          borderRadius: 16,
          background: channel.bannerColor,
        }}
      />

      {/* Channel Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
          padding: '24px 24px 18px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
          <img
            src={channel.avatar}
            alt={channel.name}
            style={{ width: 120, height: 120, borderRadius: '50%', objectFit: 'cover' }}
          />
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 32,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <span>{channel.name}</span>
              {channel.verified && <VerifiedBadge size={20} />}
            </h1>
            <div style={{ color: 'var(--yt-text-secondary)', fontSize: 14, marginTop: 6 }}>
              {channel.handle} • {formatSubscribers(channel.subscribers)} • {channelVideos.length} videos
            </div>
            <p
              style={{
                color: 'var(--yt-text-secondary)',
                fontSize: 14,
                margin: '8px 0 0',
                maxWidth: 620,
              }}
            >
              {channel.description}
            </p>
          </div>
        </div>

        <div>
          {isOwnChannel ? (
            <button className="yt-primary-btn" onClick={() => setUploadModalOpen(true)}>
              Upload video
            </button>
          ) : (
            <button
              className={`yt-sub-btn ${isSubscribed ? 'subscribed' : ''}`}
              onClick={() => toggleSubscribe(channel.id)}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          display: 'flex',
          gap: 24,
          padding: '0 24px',
          borderBottom: '1px solid var(--yt-border)',
          marginBottom: 20,
        }}
      >
        {[
          ['videos', 'Videos'],
          ['shorts', 'Shorts'],
          ['about', 'About'],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              padding: '12px 4px',
              fontSize: 15,
              fontWeight: 500,
              color: tab === key ? 'var(--yt-text-primary)' : 'var(--yt-text-secondary)',
              borderBottom:
                tab === key ? '2px solid var(--yt-text-primary)' : '2px solid transparent',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div style={{ padding: '0 24px' }}>
        {tab === 'videos' && (
          <>
            <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
              {[
                ['latest', 'Latest'],
                ['popular', 'Popular'],
                ['oldest', 'Oldest'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  className={`yt-chip ${sortBy === key ? 'active' : ''}`}
                  onClick={() => setSortBy(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {channelVideos.length === 0 ? (
              <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--yt-text-secondary)' }}>
                {isOwnChannel
                  ? 'You have not uploaded any videos yet. Click "Upload video" to publish one!'
                  : 'No videos published on this channel yet.'}
              </div>
            ) : (
              <div className="yt-video-grid">
                {channelVideos.map((v) => (
                  <VideoCard
                    key={v.id}
                    video={v}
                    hideChannelAvatar
                    onSavePlaylist={setPlaylistVideoId}
                    onShare={setShareVideoId}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'shorts' && (
          <>
            {channelShorts.length === 0 ? (
              <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--yt-text-secondary)' }}>
                No Shorts from {channel.name} yet.
              </div>
            ) : (
              <div className="yt-shorts-grid">
                {channelShorts.map((s) => (
                  <Link key={s.id} to={`/shorts/${s.id}`} className="yt-short-card">
                    <div className="yt-short-thumb">
                      <img
                        src={s.thumbnail}
                        alt={s.title}
                        onError={(e) => {
                          e.currentTarget.src = generateFallbackThumbnail(s.title, s.accentColor);
                        }}
                      />
                    </div>
                    <div className="yt-short-card-title">{s.title}</div>
                    <div className="yt-short-card-views">{formatViews(s.views)} views</div>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'about' && (
          <div style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <h3 style={{ margin: '0 0 8px' }}>Description</h3>
              <p style={{ margin: 0, lineHeight: 1.6 }}>{channel.description}</p>
            </div>
            <div className="yt-divider" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, fontSize: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Users size={18} />
                <span>{formatSubscribers(channel.subscribers)}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <TrendingUp size={18} />
                <span>{channel.totalViews} views</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Globe size={18} />
                <span>{channel.location}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Info size={18} />
                <span>Joined {channel.joinedDate}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <SaveToPlaylistModal videoId={playlistVideoId} onClose={() => setPlaylistVideoId(null)} />
      <ShareModal videoId={shareVideoId} onClose={() => setShareVideoId(null)} />
    </div>
  );
}
