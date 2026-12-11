import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Copy, Maximize2, Plus, Upload, X } from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import { CATEGORIES } from '../data/mockData';

export function UploadVideoModal() {
  const { uploadModalOpen, setUploadModalOpen, uploadVideo } = useYouTube();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Tech');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');

  if (!uploadModalOpen) return null;

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);
    if (!title) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const created = uploadVideo({
      title,
      description,
      category,
      videoUrl,
      thumbnailUrl,
    });
    setTitle('');
    setDescription('');
    setVideoUrl('');
    setThumbnailUrl('');
    setUploadModalOpen(false);
    navigate(`/watch/${created.id}`);
  };

  return (
    <div className="yt-modal-backdrop" onClick={() => setUploadModalOpen(false)}>
      <div className="yt-modal" onClick={(e) => e.stopPropagation()}>
        <div className="yt-modal-header">
          <span>Upload video</span>
          <button
            className="yt-icon-btn yt-icon-btn-sm"
            onClick={() => setUploadModalOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <form className="yt-modal-body" onSubmit={handleSubmit}>
          <div
            style={{
              border: '1px dashed var(--yt-border)',
              borderRadius: 12,
              padding: 18,
              textAlign: 'center',
              marginBottom: 16,
              background: 'var(--yt-bg-secondary)',
            }}
          >
            <Upload size={28} style={{ marginBottom: 8, opacity: 0.8 }} />
            <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>
              Choose a local video file or paste an MP4 URL below
            </div>
            <label
              className="yt-primary-btn"
              style={{ cursor: 'pointer', display: 'inline-flex' }}
            >
              Select file
              <input
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>
                Title (required)
              </label>
              <input
                className="yt-input-field"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Add a title that describes your video"
                required
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>
                Description
              </label>
              <textarea
                className="yt-input-field"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell viewers about your video"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>
                  Category
                </label>
                <select
                  className="yt-input-field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>
                  Thumbnail URL (optional)
                </label>
                <input
                  className="yt-input-field"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 500, display: 'block', marginBottom: 6 }}>
                Video URL (optional — defaults to sample stream)
              </label>
              <input
                className="yt-input-field"
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://.../video.mp4"
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
              <button
                type="button"
                className="yt-pill-btn"
                onClick={() => setUploadModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="yt-primary-btn" disabled={!title.trim()}>
                Publish
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SaveToPlaylistModal({ videoId, onClose }) {
  const {
    watchLater,
    toggleWatchLater,
    customPlaylists,
    toggleVideoInPlaylist,
    createPlaylist,
  } = useYouTube();

  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [visibility, setVisibility] = useState('Private');

  if (!videoId) return null;

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    createPlaylist(name, visibility, videoId);
    setName('');
    setCreating(false);
  };

  return (
    <div className="yt-modal-backdrop" onClick={onClose}>
      <div className="yt-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 340 }}>
        <div className="yt-modal-header">
          <span>Save video to...</span>
          <button className="yt-icon-btn yt-icon-btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="yt-modal-body">
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '8px 4px',
              cursor: 'pointer',
              fontSize: 14,
            }}
          >
            <input
              type="checkbox"
              checked={watchLater.includes(videoId)}
              onChange={() => toggleWatchLater(videoId)}
              style={{ width: 18, height: 18, accentColor: 'var(--yt-blue)' }}
            />
            <span>Watch later</span>
          </label>

          {customPlaylists.map((pl) => (
            <label
              key={pl.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 4px',
                cursor: 'pointer',
                fontSize: 14,
              }}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <input
                  type="checkbox"
                  checked={pl.videoIds.includes(videoId)}
                  onChange={() => toggleVideoInPlaylist(pl.id, videoId)}
                  style={{ width: 18, height: 18, accentColor: 'var(--yt-blue)' }}
                />
                <span>{pl.name}</span>
              </span>
              <span style={{ fontSize: 11, color: 'var(--yt-text-secondary)' }}>
                {pl.visibility}
              </span>
            </label>
          ))}

          <div className="yt-divider" />

          {!creating ? (
            <button
              className="yt-menu-item"
              style={{ paddingLeft: 4 }}
              onClick={() => setCreating(true)}
            >
              <Plus size={18} />
              <span>Create new playlist</span>
            </button>
          ) : (
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <input
                className="yt-input-field"
                placeholder="Enter playlist name..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
              <select
                className="yt-input-field"
                value={visibility}
                onChange={(e) => setVisibility(e.target.value)}
              >
                <option value="Private">Private</option>
                <option value="Unlisted">Unlisted</option>
                <option value="Public">Public</option>
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="yt-pill-btn" onClick={() => setCreating(false)}>
                  Cancel
                </button>
                <button type="submit" className="yt-primary-btn" disabled={!name.trim()}>
                  Create
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export function ShareModal({ videoId, currentTime = 0, onClose }) {
  const { showToast } = useYouTube();
  const [includeTime, setIncludeTime] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!videoId) return null;

  const baseUrl = `${window.location.origin}/watch/${videoId}`;
  const shareUrl =
    includeTime && currentTime > 0 ? `${baseUrl}?t=${Math.floor(currentTime)}` : baseUrl;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Clipboard fallback
    }
    setCopied(true);
    showToast('Link copied to clipboard');
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="yt-modal-backdrop" onClick={onClose}>
      <div className="yt-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
        <div className="yt-modal-header">
          <span>Share</span>
          <button className="yt-icon-btn yt-icon-btn-sm" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <div className="yt-modal-body">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              border: '1px solid var(--yt-border)',
              borderRadius: 10,
              padding: '6px 8px 6px 12px',
              background: 'var(--yt-bg)',
            }}
          >
            <input
              readOnly
              value={shareUrl}
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                outline: 'none',
                fontSize: 13,
              }}
            />
            <button type="button" className="yt-primary-btn" onClick={copyLink}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span style={{ marginLeft: 6 }}>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          {currentTime > 0 && (
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                marginTop: 14,
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={includeTime}
                onChange={(e) => setIncludeTime(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: 'var(--yt-blue)' }}
              />
              <span>Start at {Math.floor(currentTime)}s</span>
            </label>
          )}
        </div>
      </div>
    </div>
  );
}

export function MiniPlayer() {
  const { miniPlayer, setMiniPlayer, getVideoById, getChannelById } = useYouTube();
  const navigate = useNavigate();

  if (!miniPlayer) return null;
  const video = getVideoById(miniPlayer.videoId);
  if (!video) return null;
  const channel = getChannelById(video.channelId);

  return (
    <div className="yt-miniplayer">
      <div style={{ position: 'relative', aspectRatio: '16 / 9', background: '#000' }}>
        <video
          src={video.videoUrl}
          autoPlay
          controls
          style={{ width: '100%', height: '100%', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            display: 'flex',
            gap: 6,
          }}
        >
          <button
            className="yt-icon-btn yt-icon-btn-sm"
            style={{ background: 'rgba(0,0,0,0.65)', color: '#fff' }}
            title="Expand"
            onClick={() => {
              const id = video.id;
              setMiniPlayer(null);
              navigate(`/watch/${id}`);
            }}
          >
            <Maximize2 size={15} />
          </button>
          <button
            className="yt-icon-btn yt-icon-btn-sm"
            style={{ background: 'rgba(0,0,0,0.65)', color: '#fff' }}
            title="Close miniplayer"
            onClick={() => setMiniPlayer(null)}
          >
            <X size={16} />
          </button>
        </div>
      </div>
      <div
        style={{ padding: '10px 12px', cursor: 'pointer' }}
        onClick={() => {
          const id = video.id;
          setMiniPlayer(null);
          navigate(`/watch/${id}`);
        }}
      >
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {video.title}
        </div>
        <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)', marginTop: 2 }}>
          {channel.name}
        </div>
      </div>
    </div>
  );
}
