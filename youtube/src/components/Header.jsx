import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Clock,
  History,
  Keyboard,
  Menu,
  Mic,
  Moon,
  Plus,
  Search,
  Sun,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import { FunTubeLogo } from './Icons';

export default function Header({ onToggleSidebar }) {
  const {
    theme,
    toggleTheme,
    allVideos,
    allChannels,
    searchHistory,
    addSearchQuery,
    removeSearchQuery,
    notifications,
    markAllNotificationsRead,
    getChannelById,
    setUploadModalOpen,
    currentUser,
  } = useYouTube();

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('search_query') || '';
  const [queryState, setQueryState] = useState({ syncedUrl: urlQuery, value: urlQuery });
  const query = queryState.syncedUrl === urlQuery ? queryState.value : urlQuery;
  const setQuery = (val) => setQueryState({ syncedUrl: urlQuery, value: val });
  const [searchFocused, setSearchFocused] = useState(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Listening...');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const submitSearch = (text) => {
    const cleaned = text.trim();
    if (!cleaned) return;
    addSearchQuery(cleaned);
    setSearchFocused(false);
    navigate(`/results?search_query=${encodeURIComponent(cleaned)}`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitSearch(query);
  };

  // Compute live suggestions from searchHistory + video titles + channel names
  const trimmedQ = query.trim().toLowerCase();
  const matchingHistory = searchHistory
    .filter((item) => !trimmedQ || item.toLowerCase().includes(trimmedQ))
    .slice(0, 4)
    .map((text) => ({ type: 'history', text }));

  const liveMatches = trimmedQ
    ? [
        ...allChannels
          .filter((c) => c.name.toLowerCase().includes(trimmedQ))
          .map((c) => ({ type: 'search', text: c.name })),
        ...allVideos
          .filter((v) => v.title.toLowerCase().includes(trimmedQ))
          .map((v) => ({ type: 'search', text: v.title })),
      ]
        .filter(
          (item, idx, arr) =>
            arr.findIndex((x) => x.text.toLowerCase() === item.text.toLowerCase()) === idx &&
            !matchingHistory.some((h) => h.text.toLowerCase() === item.text.toLowerCase())
        )
        .slice(0, 6)
    : [];

  const suggestions = [...matchingHistory, ...liveMatches];

  const startVoiceSearch = () => {
    setVoiceModalOpen(true);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setVoiceStatus('Listening... Speak now');
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        setVoiceModalOpen(false);
        submitSearch(transcript);
      };
      recognition.onerror = () => {
        setVoiceStatus('Microphone unavailable. Try a sample phrase below.');
      };
      recognition.start();
    } else {
      setVoiceStatus('Browser speech recognition unavailable. Pick a phrase or type to search.');
    }
  };

  return (
    <>
      <header className="yt-header">
        <div className="yt-header-left">
          <button
            className="yt-icon-btn"
            onClick={onToggleSidebar}
            aria-label="Guide"
            title="Toggle navigation"
          >
            <Menu size={22} />
          </button>
          <Link to="/" className="yt-logo-link" title="FunTube Home">
            <FunTubeLogo theme={theme} />
            <span className="yt-logo-country">US</span>
          </Link>
        </div>

        <div className="yt-header-center" ref={searchRef}>
          <form className="yt-search-form" onSubmit={handleSubmit}>
            <div className={`yt-search-input-wrap ${searchFocused ? 'focused' : ''}`}>
              {searchFocused && (
                <span className="yt-search-leading-icon">
                  <Search size={18} />
                </span>
              )}
              <input
                className="yt-search-input"
                type="text"
                placeholder="Search"
                value={query}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search"
              />
              {query && (
                <button
                  type="button"
                  className="yt-icon-btn yt-icon-btn-sm"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                >
                  <X size={18} />
                </button>
              )}
            </div>
            <button type="submit" className="yt-search-submit" aria-label="Search" title="Search">
              <Search size={20} />
            </button>
          </form>

          <button
            type="button"
            className="yt-mic-btn"
            onClick={startVoiceSearch}
            aria-label="Search with your voice"
            title="Search with your voice"
          >
            <Mic size={20} />
          </button>

          {searchFocused && suggestions.length > 0 && (
            <div className="yt-search-dropdown">
              {suggestions.map((item) => (
                <div
                  key={`${item.type}-${item.text}`}
                  className="yt-search-suggestion"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setQuery(item.text);
                    submitSearch(item.text);
                  }}
                >
                  <div className="yt-search-suggestion-left">
                    {item.type === 'history' ? (
                      <History size={18} color="var(--yt-text-secondary)" />
                    ) : (
                      <Search size={18} color="var(--yt-text-secondary)" />
                    )}
                    <span className="yt-search-suggestion-text">{item.text}</span>
                  </div>
                  {item.type === 'history' && (
                    <button
                      type="button"
                      className="yt-search-remove"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeSearchQuery(item.text);
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="yt-header-right">
          <button
            type="button"
            className="yt-create-btn"
            onClick={() => setUploadModalOpen(true)}
            title="Create / Upload video"
          >
            <Plus size={20} />
            <span className="yt-create-label">Create</span>
          </button>

          <div style={{ position: 'relative' }} ref={notifRef}>
            <button
              type="button"
              className="yt-icon-btn"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                if (!notifOpen) markAllNotificationsRead();
              }}
              aria-label="Notifications"
              title="Notifications"
            >
              <Bell size={22} />
              {unreadCount > 0 && <span className="yt-badge-count">{unreadCount}</span>}
            </button>

            {notifOpen && (
              <div className="yt-popover" style={{ width: 380, maxWidth: '90vw' }}>
                <div
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid var(--yt-border)',
                    fontWeight: 500,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span>Notifications</span>
                  <span style={{ fontSize: 12, color: 'var(--yt-text-secondary)' }}>Recent</span>
                </div>
                <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                  {notifications.map((n) => {
                    const ch = getChannelById(n.channelId);
                    return (
                      <Link
                        key={n.id}
                        to={`/watch/${n.videoId}`}
                        className="yt-menu-item"
                        style={{ alignItems: 'flex-start', padding: '12px 16px' }}
                        onClick={() => setNotifOpen(false)}
                      >
                        <img
                          src={ch.avatar}
                          alt={ch.name}
                          style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }}
                        />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: 14, lineHeight: 1.35 }}>{n.text}</div>
                          <div style={{ fontSize: 12, color: 'var(--yt-text-secondary)', marginTop: 4 }}>
                            {n.time}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div style={{ position: 'relative' }} ref={profileRef}>
            <button
              type="button"
              className="yt-avatar-btn"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-label="Account menu"
              title="Account & Theme"
            >
              <img src={currentUser.avatar} alt={currentUser.name} />
            </button>

            {profileOpen && (
              <div className="yt-popover" style={{ width: 270 }}>
                <div style={{ padding: '14px 16px', display: 'flex', gap: 12, alignItems: 'center' }}>
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    style={{ width: 40, height: 40, borderRadius: '50%' }}
                  />
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 15 }}>Your Channel</div>
                    <div style={{ fontSize: 13, color: 'var(--yt-text-secondary)' }}>
                      {currentUser.handle}
                    </div>
                    <Link
                      to="/channel/@yourchannel"
                      onClick={() => setProfileOpen(false)}
                      style={{ fontSize: 13, color: 'var(--yt-blue)', display: 'inline-block', marginTop: 4 }}
                    >
                      View your channel
                    </Link>
                  </div>
                </div>
                <div className="yt-divider" />
                <button
                  className="yt-menu-item"
                  onClick={() => {
                    toggleTheme();
                  }}
                >
                  {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                  <span>Appearance: {theme === 'dark' ? 'Dark' : 'Light'} theme</span>
                </button>
                <button
                  className="yt-menu-item"
                  onClick={() => {
                    setProfileOpen(false);
                    setUploadModalOpen(true);
                  }}
                >
                  <Upload size={18} />
                  <span>Upload video</span>
                </button>
                <Link
                  to="/feed/history"
                  className="yt-menu-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <Clock size={18} />
                  <span>Watch history</span>
                </Link>
                <Link
                  to="/channel/@yourchannel"
                  className="yt-menu-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <User size={18} />
                  <span>Your videos</span>
                </Link>
                <div className="yt-divider" />
                <button
                  className="yt-menu-item"
                  onClick={() => {
                    setProfileOpen(false);
                    setShortcutsOpen(true);
                  }}
                >
                  <Keyboard size={18} />
                  <span>Keyboard shortcuts</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {voiceModalOpen && (
        <div className="yt-modal-backdrop" onClick={() => setVoiceModalOpen(false)}>
          <div className="yt-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="yt-modal-header">
              <span>Voice search</span>
              <button className="yt-icon-btn yt-icon-btn-sm" onClick={() => setVoiceModalOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="yt-modal-body" style={{ textAlign: 'center', padding: '28px 20px' }}>
              <div
                style={{
                  width: 68,
                  height: 68,
                  borderRadius: '50%',
                  background: '#cc0000',
                  color: '#fff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}
              >
                <Mic size={30} />
              </div>
              <p style={{ margin: '0 0 16px', fontSize: 15 }}>{voiceStatus}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
                {['React 19', 'Lofi beats', 'Black hole', 'Ramen'].map((phrase) => (
                  <button
                    key={phrase}
                    className="yt-chip"
                    onClick={() => {
                      setQuery(phrase);
                      setVoiceModalOpen(false);
                      submitSearch(phrase);
                    }}
                  >
                    “{phrase}”
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {shortcutsOpen && (
        <div className="yt-modal-backdrop" onClick={() => setShortcutsOpen(false)}>
          <div className="yt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="yt-modal-header">
              <span>Player Keyboard Shortcuts</span>
              <button className="yt-icon-btn yt-icon-btn-sm" onClick={() => setShortcutsOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="yt-modal-body">
              {[
                ['Space / K', 'Play or pause video'],
                ['J / L', 'Rewind / Fast-forward 10 seconds'],
                ['Left / Right Arrow', 'Seek backward / forward 5 seconds'],
                ['M', 'Mute or unmute audio'],
                ['C', 'Toggle captions'],
                ['T', 'Toggle Theater mode'],
                ['F', 'Toggle Fullscreen'],
                ['I', 'Open Miniplayer'],
              ].map(([key, desc]) => (
                <div
                  key={key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--yt-border)',
                    fontSize: 14,
                  }}
                >
                  <span>{desc}</span>
                  <kbd
                    style={{
                      padding: '2px 8px',
                      borderRadius: 4,
                      background: 'var(--yt-bg-secondary)',
                      fontSize: 12,
                      fontWeight: 600,
                    }}
                  >
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
