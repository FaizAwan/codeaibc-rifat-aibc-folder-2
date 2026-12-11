import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { YouTubeProvider } from './context/YouTubeContext';
import { useYouTube } from './context/useYouTube';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import { MiniPlayer, UploadVideoModal } from './components/Modals';
import HomePage from './pages/HomePage';
import ShortsPage from './pages/ShortsPage';
import WatchPage from './pages/WatchPage';
import SearchPage from './pages/SearchPage';
import ChannelPage from './pages/ChannelPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import HistoryPage from './pages/HistoryPage';
import { PlaylistDetailPage, PlaylistsOverviewPage } from './pages/PlaylistsPage';
import ExplorePage from './pages/ExplorePage';

function AppShell() {
  const location = useLocation();
  const { toastMessage } = useYouTube();

  const [viewportWidth, setViewportWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [sidebarExpandedPref, setSidebarExpandedPref] = useState(true);
  const routeKey = `${location.pathname}${location.search}`;
  const [drawerState, setDrawerState] = useState({ route: routeKey, open: false });
  const drawerOpen = drawerState.route === routeKey ? drawerState.open : false;
  const setDrawerOpen = (updater) =>
    setDrawerState((prev) => {
      const currentOpen = prev.route === routeKey ? prev.open : false;
      const nextOpen = typeof updater === 'function' ? updater(currentOpen) : updater;
      return { route: routeKey, open: nextOpen };
    });

  const isWatchPage = location.pathname.startsWith('/watch');
  const isMobile = viewportWidth < 792;
  const isCompactDesktop = viewportWidth >= 792 && viewportWidth < 1312;

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  let sidebarMode = 'hidden';
  if (!isWatchPage && !isMobile) {
    if (isCompactDesktop) {
      sidebarMode = 'mini';
    } else {
      sidebarMode = sidebarExpandedPref ? 'expanded' : 'mini';
    }
  }

  const handleToggleSidebar = () => {
    if (isWatchPage || isMobile || isCompactDesktop) {
      setDrawerOpen((o) => !o);
    } else {
      setSidebarExpandedPref((p) => !p);
    }
  };

  const mainClass =
    sidebarMode === 'expanded'
      ? 'yt-main'
      : sidebarMode === 'mini'
        ? 'yt-main mini'
        : 'yt-main full';

  return (
    <>
      <Header onToggleSidebar={handleToggleSidebar} />
      <div className="yt-shell">
        <Sidebar
          mode={sidebarMode}
          drawerOpen={drawerOpen}
          onCloseDrawer={() => setDrawerOpen(false)}
        />
        <main className={mainClass}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/shorts" element={<ShortsPage />} />
            <Route path="/shorts/:id" element={<ShortsPage />} />
            <Route path="/watch/:id" element={<WatchPage />} />
            <Route path="/results" element={<SearchPage />} />
            <Route path="/channel/:handle" element={<ChannelPage />} />
            <Route path="/subscriptions" element={<SubscriptionsPage />} />
            <Route path="/feed/history" element={<HistoryPage />} />
            <Route path="/feed/playlists" element={<PlaylistsOverviewPage />} />
            <Route path="/playlist/:id" element={<PlaylistDetailPage />} />
            <Route path="/explore/:category" element={<ExplorePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <UploadVideoModal />
      <MiniPlayer />

      {toastMessage && <div className="yt-toast">{toastMessage}</div>}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <YouTubeProvider>
        <AppShell />
      </YouTubeProvider>
    </BrowserRouter>
  );
}
