import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import { CATEGORIES } from '../data/mockData';
import { formatViews, generateFallbackThumbnail } from '../utils/formatters';
import { ShortsIcon } from '../components/Icons';
import VideoCard from '../components/VideoCard';
import { SaveToPlaylistModal, ShareModal } from '../components/Modals';

function ShortShelfCard({ short }) {
  const [src, setSrc] = useState(short.thumbnail);
  return (
    <Link to={`/shorts/${short.id}`} className="yt-short-card">
      <div className="yt-short-thumb">
        <img
          src={src}
          alt={short.title}
          loading="lazy"
          onError={() => setSrc(generateFallbackThumbnail(short.title, short.accentColor))}
        />
      </div>
      <div className="yt-short-card-title">{short.title}</div>
      <div className="yt-short-card-views">{formatViews(short.views)} views</div>
    </Link>
  );
}

export default function HomePage() {
  const { allVideos, shorts } = useYouTube();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [playlistVideoId, setPlaylistVideoId] = useState(null);
  const [shareVideoId, setShareVideoId] = useState(null);
  const chipsRef = useRef(null);

  const filteredVideos =
    selectedCategory === 'All'
      ? allVideos
      : selectedCategory === 'Live'
        ? allVideos.filter((v) => v.isLive)
        : allVideos.filter(
            (v) =>
              v.category === selectedCategory ||
              v.tags?.some((t) => t.toLowerCase() === selectedCategory.toLowerCase())
          );

  const topVideos = filteredVideos.slice(0, 8);
  const bottomVideos = filteredVideos.slice(8);

  const scrollChips = (dir) => {
    if (!chipsRef.current) return;
    chipsRef.current.scrollBy({ left: dir * 260, behavior: 'smooth' });
  };

  return (
    <div>
      <div className="yt-chips-bar">
        <button
          type="button"
          className="yt-icon-btn yt-icon-btn-sm"
          onClick={() => scrollChips(-1)}
          aria-label="Scroll categories left"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="yt-chips-scroll" ref={chipsRef}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`yt-chip ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          className="yt-icon-btn yt-icon-btn-sm"
          onClick={() => scrollChips(1)}
          aria-label="Scroll categories right"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="yt-feed-container">
        {filteredVideos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 16px' }}>
            <h2 style={{ margin: '0 0 8px' }}>No videos in “{selectedCategory}”</h2>
            <p style={{ color: 'var(--yt-text-secondary)', marginBottom: 18 }}>
              Try switching back to All or explore another topic.
            </p>
            <button className="yt-primary-btn" onClick={() => setSelectedCategory('All')}>
              Show all videos
            </button>
          </div>
        ) : (
          <>
            <div className="yt-video-grid">
              {topVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onSavePlaylist={setPlaylistVideoId}
                  onShare={setShareVideoId}
                />
              ))}
            </div>

            {selectedCategory === 'All' && (
              <section className="yt-shorts-shelf">
                <div className="yt-shorts-header">
                  <div className="yt-shorts-title">
                    <ShortsIcon size={24} filled />
                    <span>Shorts</span>
                  </div>
                  <Link
                    to="/shorts"
                    style={{ fontSize: 14, fontWeight: 500, color: 'var(--yt-blue)' }}
                  >
                    View all
                  </Link>
                </div>
                <div className="yt-shorts-grid">
                  {shorts.map((short) => (
                    <ShortShelfCard key={short.id} short={short} />
                  ))}
                </div>
              </section>
            )}

            {bottomVideos.length > 0 && (
              <div className="yt-video-grid">
                {bottomVideos.map((video) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    onSavePlaylist={setPlaylistVideoId}
                    onShare={setShareVideoId}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <SaveToPlaylistModal videoId={playlistVideoId} onClose={() => setPlaylistVideoId(null)} />
      <ShareModal videoId={shareVideoId} onClose={() => setShareVideoId(null)} />
    </div>
  );
}
