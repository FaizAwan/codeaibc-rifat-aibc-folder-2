import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  Captions,
  Maximize,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  RectangleHorizontal,
  Settings,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { formatDuration, generateFallbackThumbnail } from '../utils/formatters';

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
const QUALITIES = ['Auto (1080p)', '1080p HD', '720p', '480p', '360p'];

const VideoPlayer = forwardRef(function VideoPlayer(
  {
    video,
    initialTime = 0,
    autoplay,
    onToggleAutoplay,
    onNext,
    theater,
    onToggleTheater,
    onOpenMiniplayer,
    onProgress,
  },
  ref
) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [duration, setDuration] = useState(video.duration || 0);
  const [bufferedEnd, setBufferedEnd] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [muted, setMuted] = useState(false);
  const [captionsOn, setCaptionsOn] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [quality, setQuality] = useState('Auto (1080p)');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState('main'); // 'main' | 'speed' | 'quality'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoverTime, setHoverTime] = useState(null);
  const [hoverX, setHoverX] = useState(0);
  const [flashIcon, setFlashIcon] = useState(null);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [mediaError, setMediaError] = useState(false);

  const hideTimerRef = useRef(null);

  useImperativeHandle(ref, () => ({
    seekTo(sec) {
      if (videoRef.current) {
        videoRef.current.currentTime = sec;
        setCurrentTime(sec);
        videoRef.current.play().catch(() => {});
      }
    },
    getCurrentTime() {
      return videoRef.current ? videoRef.current.currentTime : currentTime;
    },
  }));

  const triggerFlash = (type) => {
    setFlashIcon({ type, key: Date.now() });
  };

  const resetHideTimer = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => {
      if (videoRef.current && !videoRef.current.paused && !settingsOpen) {
        setControlsVisible(false);
      }
    }, 2600);
  };

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.currentTime = initialTime;
      videoRef.current.playbackRate = playbackRate;
      videoRef.current.volume = volume;
      videoRef.current.muted = muted;
      videoRef.current
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.id]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play()
        .then(() => {
          setPlaying(true);
          triggerFlash('play');
        })
        .catch(() => {});
    } else {
      el.pause();
      setPlaying(false);
      triggerFlash('pause');
    }
    resetHideTimer();
  };

  const seekBy = (delta) => {
    const el = videoRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(el.duration || duration || 0, el.currentTime + delta));
    el.currentTime = target;
    setCurrentTime(target);
    resetHideTimer();
  };

  const toggleMute = () => {
    const el = videoRef.current;
    if (!el) return;
    const nextMuted = !muted;
    el.muted = nextMuted;
    setMuted(nextMuted);
  };

  const handleVolumeChange = (val) => {
    const num = Number(val);
    setVolume(num);
    setMuted(num === 0);
    if (videoRef.current) {
      videoRef.current.volume = num;
      videoRef.current.muted = num === 0;
    }
  };

  const handleSpeedChange = (rate) => {
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
    setSettingsTab('main');
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;
    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  // Keyboard shortcuts when not typing in an input/textarea
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (key === ' ' || key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (key === 'j') {
        e.preventDefault();
        seekBy(-10);
      } else if (key === 'l') {
        e.preventDefault();
        seekBy(10);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        seekBy(-5);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        seekBy(5);
      } else if (key === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (key === 't') {
        e.preventDefault();
        onToggleTheater?.();
      } else if (key === 'c') {
        e.preventDefault();
        setCaptionsOn((prev) => !prev);
      } else if (key === 'i') {
        e.preventDefault();
        onOpenMiniplayer?.(videoRef.current?.currentTime || currentTime);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handleProgressClick = (e) => {
    if (!progressRef.current || !videoRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const total = videoRef.current.duration || duration || 1;
    const nextTime = ratio * total;
    videoRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const handleProgressHover = (e) => {
    if (!progressRef.current) return;
    const rect = progressRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const total = videoRef.current?.duration || duration || 0;
    setHoverTime(ratio * total);
    setHoverX(e.clientX - rect.left);
  };

  const totalDur = videoRef.current?.duration || duration || 1;
  const progressPct = Math.min(100, (currentTime / totalDur) * 100);
  const bufferPct = Math.min(100, (bufferedEnd / totalDur) * 100);

  const activeCaption = captionsOn
    ? video.captions?.find((c) => currentTime >= c.start && currentTime <= c.end)?.text ||
      (video.captions?.length ? null : `[Auto-captions] ${video.title}`)
    : null;

  return (
    <div
      ref={containerRef}
      className="yt-player-container"
      onMouseMove={resetHideTimer}
      onMouseLeave={() => {
        if (playing && !settingsOpen) setControlsVisible(false);
      }}
    >
      {mediaError ? (
        <img
          src={generateFallbackThumbnail(video.title, video.accentColor)}
          alt={video.title}
          className="yt-player-video"
          onClick={togglePlay}
        />
      ) : (
        <video
          ref={videoRef}
          src={video.videoUrl}
          poster={video.thumbnail}
          className="yt-player-video"
          playsInline
          onClick={togglePlay}
          onDoubleClick={toggleFullscreen}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setMediaError(true)}
          onLoadedMetadata={(e) => {
            const dur = e.currentTarget.duration;
            if (Number.isFinite(dur) && dur > 0) setDuration(dur);
          }}
          onTimeUpdate={(e) => {
            const el = e.currentTarget;
            setCurrentTime(el.currentTime);
            if (el.buffered.length > 0) {
              setBufferedEnd(el.buffered.end(el.buffered.length - 1));
            }
            if (el.duration > 0) {
              onProgress?.(el.currentTime / el.duration);
            }
          }}
          onEnded={() => {
            setPlaying(false);
            if (autoplay && onNext) onNext();
          }}
        />
      )}

      {flashIcon && (
        <div key={flashIcon.key} className="yt-player-center-flash">
          {flashIcon.type === 'play' ? <Play size={30} fill="#fff" /> : <Pause size={30} />}
        </div>
      )}

      {activeCaption && <div className="yt-player-captions">{activeCaption}</div>}

      <div className={`yt-player-overlay ${controlsVisible || !playing ? 'visible' : ''}`}>
        {/* Seek bar */}
        <div
          ref={progressRef}
          className="yt-player-progress-area"
          onClick={handleProgressClick}
          onMouseMove={handleProgressHover}
          onMouseLeave={() => setHoverTime(null)}
        >
          {hoverTime !== null && (
            <div className="yt-player-hover-time" style={{ left: hoverX }}>
              {formatDuration(hoverTime)}
            </div>
          )}
          <div className="yt-player-progress-track">
            <div className="yt-player-progress-buffer" style={{ width: `${bufferPct}%` }} />
            <div className="yt-player-progress-fill" style={{ width: `${progressPct}%` }} />
            <div className="yt-player-progress-thumb" style={{ left: `${progressPct}%` }} />
          </div>
        </div>

        {/* Bottom Controls */}
        <div className="yt-player-controls">
          <div className="yt-player-controls-left">
            <button
              type="button"
              className="yt-player-btn"
              onClick={togglePlay}
              title={playing ? 'Pause (k)' : 'Play (k)'}
            >
              {playing ? <Pause size={20} fill="#fff" /> : <Play size={20} fill="#fff" />}
            </button>

            {onNext && (
              <button
                type="button"
                className="yt-player-btn"
                onClick={onNext}
                title="Next video"
              >
                <SkipForward size={20} />
              </button>
            )}

            <div className="yt-volume-wrap">
              <button
                type="button"
                className="yt-player-btn"
                onClick={toggleMute}
                title="Mute (m)"
              >
                {muted || volume === 0 ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={muted ? 0 : volume}
                onChange={(e) => handleVolumeChange(e.target.value)}
                className="yt-volume-slider"
                aria-label="Volume"
              />
            </div>

            <div className="yt-player-time">
              {video.isLive ? (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#ff0000',
                      display: 'inline-block',
                    }}
                  />
                  LIVE
                </span>
              ) : (
                `${formatDuration(currentTime)} / ${formatDuration(totalDur)}`
              )}
            </div>
          </div>

          <div className="yt-player-controls-right">
            <button
              type="button"
              className="yt-player-btn"
              onClick={onToggleAutoplay}
              title={`Autoplay is ${autoplay ? 'on' : 'off'}`}
              style={{ width: 44 }}
            >
              <div
                style={{
                  width: 30,
                  height: 14,
                  borderRadius: 99,
                  background: autoplay ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.2)',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: '#fff',
                    position: 'absolute',
                    top: -1,
                    left: autoplay ? 15 : 0,
                    transition: 'left 0.15s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Play size={8} color="#000" fill="#000" />
                </div>
              </div>
            </button>

            <button
              type="button"
              className={`yt-player-btn ${captionsOn ? 'active-cc' : ''}`}
              onClick={() => setCaptionsOn((c) => !c)}
              title="Subtitles/closed captions (c)"
            >
              <Captions size={20} />
            </button>

            <button
              type="button"
              className="yt-player-btn"
              onClick={() => {
                setSettingsOpen((o) => !o);
                setSettingsTab('main');
              }}
              title="Settings"
            >
              <Settings size={19} />
            </button>

            {onOpenMiniplayer && (
              <button
                type="button"
                className="yt-player-btn"
                onClick={() => onOpenMiniplayer(currentTime)}
                title="Miniplayer (i)"
              >
                <PictureInPicture2 size={19} />
              </button>
            )}

            {onToggleTheater && (
              <button
                type="button"
                className="yt-player-btn"
                onClick={onToggleTheater}
                title={theater ? 'Default view (t)' : 'Theater mode (t)'}
              >
                <RectangleHorizontal size={20} />
              </button>
            )}

            <button
              type="button"
              className="yt-player-btn"
              onClick={toggleFullscreen}
              title="Full screen (f)"
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
          </div>
        </div>
      </div>

      {settingsOpen && (
        <div className="yt-player-settings-menu" onClick={(e) => e.stopPropagation()}>
          {settingsTab === 'main' && (
            <>
              <button
                className="yt-player-settings-row"
                onClick={() => setSettingsTab('speed')}
              >
                <span>Playback speed</span>
                <span style={{ opacity: 0.75 }}>{playbackRate === 1 ? 'Normal' : `${playbackRate}x`} ›</span>
              </button>
              <button
                className="yt-player-settings-row"
                onClick={() => setSettingsTab('quality')}
              >
                <span>Quality</span>
                <span style={{ opacity: 0.75 }}>{quality} ›</span>
              </button>
            </>
          )}

          {settingsTab === 'speed' && (
            <>
              <button
                className="yt-player-settings-row"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.12)', fontWeight: 600 }}
                onClick={() => setSettingsTab('main')}
              >
                <span>‹ Playback speed</span>
              </button>
              {SPEEDS.map((r) => (
                <button
                  key={r}
                  className="yt-player-settings-row"
                  onClick={() => handleSpeedChange(r)}
                >
                  <span>{r === 1 ? 'Normal' : `${r}x`}</span>
                  {playbackRate === r && <span>✓</span>}
                </button>
              ))}
            </>
          )}

          {settingsTab === 'quality' && (
            <>
              <button
                className="yt-player-settings-row"
                style={{ borderBottom: '1px solid rgba(255,255,255,0.12)', fontWeight: 600 }}
                onClick={() => setSettingsTab('main')}
              >
                <span>‹ Quality</span>
              </button>
              {QUALITIES.map((q) => (
                <button
                  key={q}
                  className="yt-player-settings-row"
                  onClick={() => {
                    setQuality(q);
                    setSettingsTab('main');
                  }}
                >
                  <span>{q}</span>
                  {quality === q && <span>✓</span>}
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
});

export default VideoPlayer;
