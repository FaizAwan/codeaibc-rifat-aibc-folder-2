import { NavLink, Link } from 'react-router-dom';
import {
  ChevronRight,
  Clock,
  Film,
  Flame,
  Gamepad2,
  GraduationCap,
  History,
  Home,
  ListVideo,
  Menu,
  Music2,
  Newspaper,
  PlaySquare,
  ThumbsUp,
  Trophy,
  Tv,
} from 'lucide-react';
import { useYouTube } from '../context/useYouTube';
import { FunTubeLogo, ShortsIcon } from './Icons';

function SidebarContent({ onNavigate }) {
  const { subscribedChannels, getChannelById } = useYouTube();
  const subIds = Object.keys(subscribedChannels);

  const linkClass = ({ isActive }) => `yt-nav-item ${isActive ? 'active' : ''}`;

  return (
    <>
      <div className="yt-sidebar-group">
        <NavLink to="/" end className={linkClass} onClick={onNavigate}>
          <Home size={20} />
          <span>Home</span>
        </NavLink>
        <NavLink to="/shorts" className={linkClass} onClick={onNavigate}>
          <ShortsIcon size={20} />
          <span>Shorts</span>
        </NavLink>
        <NavLink to="/subscriptions" className={linkClass} onClick={onNavigate}>
          <Tv size={20} />
          <span>Subscriptions</span>
        </NavLink>
      </div>

      <div className="yt-sidebar-group">
        <Link to="/feed/playlists" className="yt-nav-section-title" onClick={onNavigate}>
          <span>You</span>
          <ChevronRight size={14} />
        </Link>
        <NavLink to="/feed/history" className={linkClass} onClick={onNavigate}>
          <History size={20} />
          <span>History</span>
        </NavLink>
        <NavLink to="/feed/playlists" className={linkClass} onClick={onNavigate}>
          <ListVideo size={20} />
          <span>Playlists</span>
        </NavLink>
        <NavLink to="/channel/@yourchannel" className={linkClass} onClick={onNavigate}>
          <PlaySquare size={20} />
          <span>Your videos</span>
        </NavLink>
        <NavLink to="/playlist/watch-later" className={linkClass} onClick={onNavigate}>
          <Clock size={20} />
          <span>Watch later</span>
        </NavLink>
        <NavLink to="/playlist/liked" className={linkClass} onClick={onNavigate}>
          <ThumbsUp size={20} />
          <span>Liked videos</span>
        </NavLink>
      </div>

      <div className="yt-sidebar-group">
        <div className="yt-nav-section-title">Subscriptions</div>
        {subIds.length === 0 ? (
          <div style={{ padding: '8px 12px', fontSize: 13, color: 'var(--yt-text-secondary)' }}>
            No active subscriptions
          </div>
        ) : (
          subIds.map((id) => {
            const ch = getChannelById(id);
            return (
              <NavLink
                key={id}
                to={`/channel/${ch.handle}`}
                className={linkClass}
                onClick={onNavigate}
              >
                <img src={ch.avatar} alt={ch.name} className="yt-nav-channel-avatar" />
                <span
                  style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {ch.name}
                </span>
              </NavLink>
            );
          })
        )}
      </div>

      <div className="yt-sidebar-group">
        <div className="yt-nav-section-title">Explore</div>
        <NavLink to="/explore/Trending" className={linkClass} onClick={onNavigate}>
          <Flame size={20} />
          <span>Trending</span>
        </NavLink>
        <NavLink to="/explore/Music" className={linkClass} onClick={onNavigate}>
          <Music2 size={20} />
          <span>Music</span>
        </NavLink>
        <NavLink to="/explore/Gaming" className={linkClass} onClick={onNavigate}>
          <Gamepad2 size={20} />
          <span>Gaming</span>
        </NavLink>
        <NavLink to="/explore/Cinema" className={linkClass} onClick={onNavigate}>
          <Film size={20} />
          <span>Movies & Cinema</span>
        </NavLink>
        <NavLink to="/explore/Science" className={linkClass} onClick={onNavigate}>
          <GraduationCap size={20} />
          <span>Science & Learning</span>
        </NavLink>
        <NavLink to="/explore/Coding" className={linkClass} onClick={onNavigate}>
          <Newspaper size={20} />
          <span>Coding & Tech</span>
        </NavLink>
        <NavLink to="/explore/Travel" className={linkClass} onClick={onNavigate}>
          <Trophy size={20} />
          <span>Travel</span>
        </NavLink>
      </div>

      <div className="yt-sidebar-footer">
        <div>About Press Copyright Contact us Creators Advertise Developers</div>
        <div style={{ marginTop: 8 }}>Terms Privacy Policy & Safety How FunTube works</div>
        <div style={{ marginTop: 10, opacity: 0.7 }}>© 2026 FunTube</div>
      </div>
    </>
  );
}

export default function Sidebar({ mode, drawerOpen, onCloseDrawer }) {
  const { theme } = useYouTube();

  return (
    <>
      {mode === 'expanded' && (
        <aside className="yt-sidebar">
          <SidebarContent />
        </aside>
      )}

      {mode === 'mini' && (
        <aside className="yt-sidebar-mini">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `yt-sidebar-mini-item ${isActive ? 'active' : ''}`}
          >
            <Home size={20} />
            <span>Home</span>
          </NavLink>
          <NavLink
            to="/shorts"
            className={({ isActive }) => `yt-sidebar-mini-item ${isActive ? 'active' : ''}`}
          >
            <ShortsIcon size={20} />
            <span>Shorts</span>
          </NavLink>
          <NavLink
            to="/subscriptions"
            className={({ isActive }) => `yt-sidebar-mini-item ${isActive ? 'active' : ''}`}
          >
            <Tv size={20} />
            <span>Subscriptions</span>
          </NavLink>
          <NavLink
            to="/feed/playlists"
            className={({ isActive }) => `yt-sidebar-mini-item ${isActive ? 'active' : ''}`}
          >
            <PlaySquare size={20} />
            <span>You</span>
          </NavLink>
        </aside>
      )}

      {drawerOpen && (
        <>
          <div className="yt-sidebar-drawer-backdrop" onClick={onCloseDrawer} />
          <aside className="yt-sidebar-drawer">
            <div className="yt-sidebar-drawer-header">
              <button className="yt-icon-btn" onClick={onCloseDrawer} aria-label="Close guide">
                <Menu size={22} />
              </button>
              <Link to="/" className="yt-logo-link" onClick={onCloseDrawer}>
                <FunTubeLogo theme={theme} />
              </Link>
            </div>
            <div className="yt-sidebar-scroll">
              <SidebarContent onNavigate={onCloseDrawer} />
            </div>
          </aside>
        </>
      )}
    </>
  );
}
