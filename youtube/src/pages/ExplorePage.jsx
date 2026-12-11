import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Flame } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import VideoCard from '../components/VideoCard';
import { SaveToPlaylistModal, ShareModal } from '../components/Modals';

export default function ExplorePage() {
  const { category } = useParams();
  const { allVideos } = useYouTube();
  const [playlistVideoId, setPlaylistVideoId] = useState(null);
  const [shareVideoId, setShareVideoId] = useState(null);

  const label = category || 'Trending';

  const videos =
    label.toLowerCase() === 'trending'
      ? [...allVideos].sort((a, b) => b.views - a.views)
      : allVideos.filter(
          (v) =>
            v.category.toLowerCase() === label.toLowerCase() ||
            v.tags?.some((t) => t.toLowerCase() === label.toLowerCase())
        );

  return (
    <div className="yt-feed-container" style={{ paddingTop: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24 }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: '#cc0000',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Flame size={28} />
        </div>
        <div>
          <h1 style={{ margin: 0, fontSize: 28 }}>{label}</h1>
          <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)', marginTop: 4 }}>
            {videos.length} videos
          </div>
        </div>
      </div>

      <div className="yt-video-grid">
        {videos.map((v) => (
          <VideoCard
            key={v.id}
            video={v}
            onSavePlaylist={setPlaylistVideoId}
            onShare={setShareVideoId}
          />
        ))}
      </div>

      <SaveToPlaylistModal videoId={playlistVideoId} onClose={() => setPlaylistVideoId(null)} />
      <ShareModal videoId={shareVideoId} onClose={() => setShareVideoId(null)} />
    </div>
  );
}
