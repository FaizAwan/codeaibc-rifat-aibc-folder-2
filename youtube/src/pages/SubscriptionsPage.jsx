import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tv } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import VideoCard from '../components/VideoCard';
import { SaveToPlaylistModal, ShareModal } from '../components/Modals';

export default function SubscriptionsPage() {
  const { allVideos, subscribedChannels, getChannelById } = useYouTube();
  const [selectedChannel, setSelectedChannel] = useState('all');
  const [playlistVideoId, setPlaylistVideoId] = useState(null);
  const [shareVideoId, setShareVideoId] = useState(null);

  const subIds = Object.keys(subscribedChannels);

  const subVideos = allVideos
    .filter((v) =>
      selectedChannel === 'all' ? subIds.includes(v.channelId) : v.channelId === selectedChannel
    )
    .sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

  return (
    <div className="yt-feed-container" style={{ paddingTop: 20 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 18,
        }}
      >
        <h1 style={{ margin: 0, fontSize: 22 }}>Latest</h1>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`yt-chip ${selectedChannel === 'all' ? 'active' : ''}`}
            onClick={() => setSelectedChannel('all')}
          >
            All subscriptions
          </button>
          {subIds.map((id) => {
            const ch = getChannelById(id);
            return (
              <button
                key={id}
                className={`yt-chip ${selectedChannel === id ? 'active' : ''}`}
                onClick={() => setSelectedChannel(id)}
              >
                {ch.name}
              </button>
            );
          })}
        </div>
      </div>

      {subIds.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '72px 16px' }}>
          <Tv size={48} style={{ opacity: 0.5, marginBottom: 12 }} />
          <h2 style={{ margin: '0 0 8px' }}>Don’t miss new videos</h2>
          <p style={{ color: 'var(--yt-text-secondary)', marginBottom: 18 }}>
            Subscribe to channels you enjoy and their latest uploads will appear right here.
          </p>
          <Link to="/" className="yt-primary-btn">
            Browse Home
          </Link>
        </div>
      ) : (
        <div className="yt-video-grid">
          {subVideos.map((v) => (
            <VideoCard
              key={v.id}
              video={v}
              onSavePlaylist={setPlaylistVideoId}
              onShare={setShareVideoId}
            />
          ))}
        </div>
      )}

      <SaveToPlaylistModal videoId={playlistVideoId} onClose={() => setPlaylistVideoId(null)} />
      <ShareModal videoId={shareVideoId} onClose={() => setShareVideoId(null)} />
    </div>
  );
}
