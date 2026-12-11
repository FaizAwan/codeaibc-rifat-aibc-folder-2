import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Bell,
  BellOff,
  BellRing,
  ChevronDown,
  ChevronUp,
  Download,
  Heart,
  ListPlus,
  ListVideo,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import {
  formatDuration,
  formatFullDate,
  formatRelativeTime,
  formatSubscribers,
  formatViews,
  generateFallbackThumbnail,
} from '../utils/formatters';
import { VerifiedBadge } from '../components/Icons';
import VideoPlayer from '../components/VideoPlayer';
import { SaveToPlaylistModal, ShareModal } from '../components/Modals';

function RelatedVideoCard({ video, channel }) {
  const [src, setSrc] = useState(video.thumbnail);
  return (
    <Link to={`/watch/${video.id}`} className="yt-related-card">
      <div className="yt-related-thumb">
        <img
          src={src}
          alt={video.title}
          loading="lazy"
          onError={() => setSrc(generateFallbackThumbnail(video.title, video.accentColor))}
        />
        {video.isLive ? (
          <span className="yt-thumb-live">LIVE</span>
        ) : (
          <span className="yt-thumb-duration">{formatDuration(video.duration)}</span>
        )}
      </div>
      <div className="yt-related-meta">
        <div className="yt-related-title">{video.title}</div>
        <div className="yt-related-sub" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span>{channel.name}</span>
          {channel.verified && <VerifiedBadge size={12} />}
        </div>
        <div className="yt-related-sub">
          {formatViews(video.views)} views • {formatRelativeTime(video.uploadedAt)}
        </div>
      </div>
    </Link>
  );
}

export default function WatchPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const playerRef = useRef(null);

  const {
    allVideos,
    getVideoById,
    getChannelById,
    likedVideos,
    dislikedVideos,
    toggleLikeVideo,
    toggleDislikeVideo,
    subscribedChannels,
    toggleSubscribe,
    setBellMode,
    recordWatch,
    updateWatchProgress,
    commentsByVideo,
    addComment,
    addReply,
    toggleCommentLike,
    autoplay,
    toggleAutoplay,
    currentUser,
    setMiniPlayer,
    showToast,
    watchLater,
    customPlaylists,
  } = useYouTube();

  const video = getVideoById(id) || allVideos[0];
  const channel = getChannelById(video.channelId);

  const [theater, setTheater] = useState(false);
  const [descState, setDescState] = useState({ videoId: video.id, open: false });
  const descExpanded = descState.videoId === video.id ? descState.open : false;
  const setDescExpanded = (updater) =>
    setDescState((prev) => {
      const curr = prev.videoId === video.id ? prev.open : false;
      const next = typeof updater === 'function' ? updater(curr) : updater;
      return { videoId: video.id, open: next };
    });

  const [bellMenuOpen, setBellMenuOpen] = useState(false);
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareTime, setShareTime] = useState(0);
  const [filterState, setFilterState] = useState({ videoId: video.id, value: 'All' });
  const relatedFilter = filterState.videoId === video.id ? filterState.value : 'All';
  const setRelatedFilter = (val) => setFilterState({ videoId: video.id, value: val });

  // Comment UI state
  const [commentText, setCommentText] = useState('');
  const [commentFocused, setCommentFocused] = useState(false);
  const [commentSort, setCommentSort] = useState('top');
  const [replyTarget, setReplyTarget] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [expandedReplies, setExpandedReplies] = useState({});

  const listId = searchParams.get('list');
  const startTimeParam = Number(searchParams.get('t')) || 0;

  useEffect(() => {
    window.scrollTo(0, 0);
    if (video?.id) {
      recordWatch(video.id);
    }
  }, [video?.id, recordWatch]);

  const activePlaylist = useMemo(() => {
    if (!listId) return null;
    if (listId === 'watch-later') {
      return { id: 'watch-later', name: 'Watch later', videoIds: watchLater };
    }
    if (listId === 'liked') {
      return { id: 'liked', name: 'Liked videos', videoIds: likedVideos };
    }
    return customPlaylists.find((p) => p.id === listId) || null;
  }, [listId, watchLater, likedVideos, customPlaylists]);

  const relatedVideos = useMemo(() => {
    const others = allVideos.filter((v) => v.id !== video.id);
    if (relatedFilter === 'channel') {
      return others.filter((v) => v.channelId === video.channelId);
    }
    if (relatedFilter === 'related') {
      return others.filter((v) => v.category === video.category);
    }
    return [...others].sort((a, b) => {
      const aScore = (a.category === video.category ? 2 : 0) + (a.channelId === video.channelId ? 1 : 0);
      const bScore = (b.category === video.category ? 2 : 0) + (b.channelId === video.channelId ? 1 : 0);
      return bScore - aScore;
    });
  }, [allVideos, video.id, video.category, video.channelId, relatedFilter]);

  const nextVideo = useMemo(() => {
    if (activePlaylist && activePlaylist.videoIds.length > 0) {
      const idx = activePlaylist.videoIds.indexOf(video.id);
      if (idx >= 0 && idx + 1 < activePlaylist.videoIds.length) {
        return getVideoById(activePlaylist.videoIds[idx + 1]);
      }
    }
    return relatedVideos[0] || null;
  }, [activePlaylist, video.id, getVideoById, relatedVideos]);

  const comments = useMemo(() => {
    const list = commentsByVideo[video.id] || [];
    if (commentSort === 'newest') {
      return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return [...list].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.likes - a.likes);
  }, [commentsByVideo, video.id, commentSort]);

  const isLiked = likedVideos.includes(video.id);
  const isDisliked = dislikedVideos.includes(video.id);
  const bellMode = subscribedChannels[channel.id];
  const isSubscribed = Boolean(bellMode);

  const handleNextVideo = () => {
    if (!nextVideo) return;
    const suffix = activePlaylist ? `?list=${activePlaylist.id}` : '';
    navigate(`/watch/${nextVideo.id}${suffix}`);
  };

  const handleOpenMiniplayer = (time) => {
    setMiniPlayer({ videoId: video.id, currentTime: time });
    navigate('/');
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addComment(video.id, commentText);
    setCommentText('');
    setCommentFocused(false);
  };

  const handleReplySubmit = (e, commentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    addReply(video.id, commentId, replyText);
    setReplyText('');
    setReplyTarget(null);
    setExpandedReplies((prev) => ({ ...prev, [commentId]: true }));
  };

  const renderPrimaryDetails = () => (
    <div>
      <h1 className="yt-watch-title">{video.title}</h1>

      <div className="yt-watch-top-row">
        <div className="yt-watch-channel-info">
          <Link to={`/channel/${channel.handle}`}>
            <img src={channel.avatar} alt={channel.name} className="yt-watch-channel-avatar" />
          </Link>
          <div>
            <Link to={`/channel/${channel.handle}`} className="yt-watch-channel-name">
              <span>{channel.name}</span>
              {channel.verified && <VerifiedBadge size={14} />}
            </Link>
            <div className="yt-watch-channel-subs">{formatSubscribers(channel.subscribers)}</div>
          </div>

          <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
            {!isSubscribed ? (
              <button className="yt-sub-btn" onClick={() => toggleSubscribe(channel.id)}>
                Subscribe
              </button>
            ) : (
              <>
                <button
                  className="yt-sub-btn subscribed"
                  onClick={() => setBellMenuOpen((o) => !o)}
                >
                  {bellMode === 'all' ? (
                    <BellRing size={16} />
                  ) : bellMode === 'none' ? (
                    <BellOff size={16} />
                  ) : (
                    <Bell size={16} />
                  )}
                  <span>Subscribed</span>
                  <ChevronDown size={15} />
                </button>
                {bellMenuOpen && (
                  <div className="yt-popover" style={{ top: 42, left: 12, width: 200 }}>
                    {[
                      ['all', 'All', BellRing],
                      ['personalized', 'Personalized', Bell],
                      ['none', 'None', BellOff],
                    ].map(([mode, label, IconComp]) => (
                      <button
                        key={mode}
                        className="yt-menu-item"
                        onClick={() => {
                          setBellMode(channel.id, mode);
                          setBellMenuOpen(false);
                        }}
                      >
                        <IconComp size={16} />
                        <span>{label}</span>
                        {bellMode === mode && <span style={{ marginLeft: 'auto' }}>✓</span>}
                      </button>
                    ))}
                    <div className="yt-divider" />
                    <button
                      className="yt-menu-item"
                      onClick={() => {
                        toggleSubscribe(channel.id);
                        setBellMenuOpen(false);
                      }}
                    >
                      <span>Unsubscribe</span>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="yt-watch-actions">
          <div className="yt-pill-group">
            <button
              className="yt-pill-btn"
              onClick={() => toggleLikeVideo(video.id)}
              title="I like this"
            >
              <ThumbsUp size={18} fill={isLiked ? 'currentColor' : 'none'} />
              <span>{formatViews(video.likes + (isLiked ? 1 : 0))}</span>
            </button>
            <div className="yt-pill-divider" />
            <button
              className="yt-pill-btn"
              onClick={() => toggleDislikeVideo(video.id)}
              title="I dislike this"
            >
              <ThumbsDown size={18} fill={isDisliked ? 'currentColor' : 'none'} />
            </button>
          </div>

          <button
            className="yt-pill-btn"
            onClick={() => {
              setShareTime(playerRef.current?.getCurrentTime() || 0);
              setShareModalOpen(true);
            }}
          >
            <Share2 size={18} />
            <span>Share</span>
          </button>

          <button className="yt-pill-btn" onClick={() => setPlaylistModalOpen(true)}>
            <ListPlus size={18} />
            <span>Save</span>
          </button>

          <button
            className="yt-pill-btn"
            onClick={() => showToast('Offline download saved in browser cache')}
          >
            <Download size={18} />
            <span>Download</span>
          </button>
        </div>
      </div>

      {/* Expandable Description Box */}
      <div className="yt-desc-box">
        <div className="yt-desc-meta">
          <span>{formatViews(video.views)} views</span>
          <span>{formatFullDate(video.uploadedAt)}</span>
          {video.tags?.map((t) => (
            <Link
              key={t}
              to={`/results?search_query=${encodeURIComponent(t)}`}
              style={{ color: 'var(--yt-blue)' }}
            >
              #{t}
            </Link>
          ))}
        </div>

        <div
          className="yt-desc-text"
          style={
            !descExpanded
              ? {
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }
              : {}
          }
        >
          {video.description}
        </div>

        {descExpanded && video.chapters?.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>Chapters</div>
            <div className="yt-chapters-list">
              {video.chapters.map((ch) => (
                <button
                  key={ch.time}
                  className="yt-chapter-chip"
                  onClick={() => playerRef.current?.seekTo(ch.time)}
                >
                  <span className="yt-chapter-time">{formatDuration(ch.time)}</span>
                  <span>{ch.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setDescExpanded((e) => !e)}
          style={{ fontWeight: 600, fontSize: 13, marginTop: 8 }}
        >
          {descExpanded ? 'Show less' : '...more'}
        </button>
      </div>

      {/* Comments Section */}
      <section className="yt-comments-section">
        <div className="yt-comments-header">
          <h2 style={{ fontSize: 20, margin: 0 }}>{comments.length} Comments</h2>
          <select
            className="yt-input-field"
            style={{ width: 'auto', padding: '5px 10px' }}
            value={commentSort}
            onChange={(e) => setCommentSort(e.target.value)}
          >
            <option value="top">Top comments</option>
            <option value="newest">Newest first</option>
          </select>
        </div>

        <form className="yt-comment-form" onSubmit={handleCommentSubmit}>
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            style={{ width: 40, height: 40, borderRadius: '50%', flexShrink: 0 }}
          />
          <div style={{ flex: 1 }}>
            <input
              className="yt-comment-input"
              placeholder="Add a comment..."
              value={commentText}
              onFocus={() => setCommentFocused(true)}
              onChange={(e) => setCommentText(e.target.value)}
            />
            {(commentFocused || commentText) && (
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10 }}>
                <button
                  type="button"
                  className="yt-pill-btn"
                  onClick={() => {
                    setCommentText('');
                    setCommentFocused(false);
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="yt-primary-btn"
                  disabled={!commentText.trim()}
                >
                  Comment
                </button>
              </div>
            )}
          </div>
        </form>

        <div>
          {comments.map((c) => {
            const repliesOpen = Boolean(expandedReplies[c.id]);
            return (
              <div key={c.id} className="yt-comment-item">
                <div className="yt-comment-avatar" style={{ background: c.avatarColor || '#3b82f6' }}>
                  {c.author.charAt(0).toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  {c.pinned && (
                    <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)', marginBottom: 4 }}>
                      Pinned by {channel.name}
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{c.handle}</span>
                    <span style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>
                      {formatRelativeTime(c.createdAt)}
                    </span>
                  </div>
                  <div style={{ fontSize: 14, lineHeight: 1.45 }}>{c.text}</div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 8 }}>
                    <button
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12 }}
                      onClick={() => toggleCommentLike(video.id, c.id)}
                    >
                      <ThumbsUp size={14} fill={c.likedByMe ? 'currentColor' : 'none'} />
                      <span>{c.likes > 0 ? formatViews(c.likes) : ''}</span>
                    </button>

                    {c.creatorHeart && (
                      <span
                        title={`Hearted by ${channel.name}`}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                      >
                        <img
                          src={channel.avatar}
                          alt={channel.name}
                          style={{ width: 16, height: 16, borderRadius: '50%' }}
                        />
                        <Heart size={11} color="#ff0000" fill="#ff0000" />
                      </span>
                    )}

                    <button
                      style={{ fontSize: 12, fontWeight: 500, padding: '4px 8px', borderRadius: 12 }}
                      onClick={() => setReplyTarget(replyTarget === c.id ? null : c.id)}
                    >
                      Reply
                    </button>
                  </div>

                  {replyTarget === c.id && (
                    <form
                      onSubmit={(e) => handleReplySubmit(e, c.id)}
                      style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                      <input
                        className="yt-comment-input"
                        placeholder={`Reply to ${c.handle}...`}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        autoFocus
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <button
                          type="button"
                          className="yt-pill-btn"
                          style={{ height: 30, fontSize: 12 }}
                          onClick={() => setReplyTarget(null)}
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="yt-primary-btn"
                          style={{ height: 30, fontSize: 12 }}
                          disabled={!replyText.trim()}
                        >
                          Reply
                        </button>
                      </div>
                    </form>
                  )}

                  {c.replies?.length > 0 && (
                    <div style={{ marginTop: 8 }}>
                      <button
                        style={{
                          color: 'var(--yt-blue)',
                          fontSize: 13,
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                        }}
                        onClick={() =>
                          setExpandedReplies((prev) => ({ ...prev, [c.id]: !prev[c.id] }))
                        }
                      >
                        {repliesOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        <span>
                          {c.replies.length} {c.replies.length === 1 ? 'reply' : 'replies'}
                        </span>
                      </button>

                      {repliesOpen && (
                        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 12 }}>
                          {c.replies.map((r) => (
                            <div key={r.id} style={{ display: 'flex', gap: 10 }}>
                              <div
                                className="yt-comment-avatar"
                                style={{
                                  width: 26,
                                  height: 26,
                                  fontSize: 12,
                                  background: r.avatarColor || '#2563eb',
                                }}
                              >
                                {r.author.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                  <span
                                    style={{
                                      fontSize: 12,
                                      fontWeight: 600,
                                      padding: r.isCreator ? '2px 7px' : 0,
                                      borderRadius: 10,
                                      background: r.isCreator ? 'var(--yt-text-secondary)' : 'transparent',
                                      color: r.isCreator ? 'var(--yt-bg)' : 'inherit',
                                    }}
                                  >
                                    {r.handle}
                                  </span>
                                  <span style={{ fontSize: 11, color: 'var(--yt-text-secondary)' }}>
                                    {formatRelativeTime(r.createdAt)}
                                  </span>
                                </div>
                                <div style={{ fontSize: 13, marginTop: 3 }}>{r.text}</div>
                                <button
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    fontSize: 12,
                                    marginTop: 4,
                                  }}
                                  onClick={() => toggleCommentLike(video.id, c.id, r.id)}
                                >
                                  <ThumbsUp size={12} fill={r.likedByMe ? 'currentColor' : 'none'} />
                                  <span>{r.likes > 0 ? r.likes : ''}</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );

  const renderSidebarColumn = () => (
    <div>
      {activePlaylist && (
        <div
          style={{
            border: '1px solid var(--yt-border)',
            borderRadius: 12,
            marginBottom: 18,
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '12px 14px', background: 'var(--yt-bg-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
              <ListVideo size={18} />
              <span>{activePlaylist.name}</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)', marginTop: 4 }}>
              {activePlaylist.videoIds.length} videos
            </div>
          </div>
          <div style={{ maxHeight: 300, overflowY: 'auto', padding: 8 }}>
            {activePlaylist.videoIds.map((vidId, i) => {
              const v = getVideoById(vidId);
              if (!v) return null;
              const isCurrent = v.id === video.id;
              return (
                <Link
                  key={v.id}
                  to={`/watch/${v.id}?list=${activePlaylist.id}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: 6,
                    borderRadius: 8,
                    background: isCurrent ? 'var(--yt-bg-chip)' : 'transparent',
                  }}
                >
                  <span style={{ fontSize: 12, width: 18, textAlign: 'center' }}>
                    {isCurrent ? '▶' : i + 1}
                  </span>
                  <img
                    src={v.thumbnail}
                    alt={v.title}
                    style={{ width: 92, aspectRatio: '16/9', borderRadius: 6, objectFit: 'cover' }}
                  />
                  <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.3 }}>{v.title}</div>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        {[
          ['All', 'All'],
          ['channel', `From ${channel.name}`],
          ['related', 'Related'],
        ].map(([key, label]) => (
          <button
            key={key}
            className={`yt-chip ${relatedFilter === key ? 'active' : ''}`}
            onClick={() => setRelatedFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div>
        {relatedVideos.map((rv) => (
          <RelatedVideoCard key={rv.id} video={rv} channel={getChannelById(rv.channelId)} />
        ))}
      </div>
    </div>
  );

  const playerNode = (
    <VideoPlayer
      key={video.id}
      ref={playerRef}
      video={video}
      initialTime={startTimeParam}
      autoplay={autoplay}
      onToggleAutoplay={toggleAutoplay}
      onNext={nextVideo ? handleNextVideo : null}
      theater={theater}
      onToggleTheater={() => setTheater((t) => !t)}
      onOpenMiniplayer={handleOpenMiniplayer}
      onProgress={(ratio) => updateWatchProgress(video.id, ratio)}
    />
  );

  return (
    <>
      {theater ? (
        <div className="yt-watch-page theater">
          <div className="yt-watch-theater-player">{playerNode}</div>
          <div className="yt-watch-below-grid">
            {renderPrimaryDetails()}
            {renderSidebarColumn()}
          </div>
        </div>
      ) : (
        <div className="yt-watch-page">
          <div>
            {playerNode}
            {renderPrimaryDetails()}
          </div>
          {renderSidebarColumn()}
        </div>
      )}

      <SaveToPlaylistModal
        videoId={playlistModalOpen ? video.id : null}
        onClose={() => setPlaylistModalOpen(false)}
      />
      <ShareModal
        videoId={shareModalOpen ? video.id : null}
        currentTime={shareTime}
        onClose={() => setShareModalOpen(false)}
      />
    </>
  );
}
