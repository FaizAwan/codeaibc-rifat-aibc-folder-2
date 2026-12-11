import { useEffect, useMemo, useState, useCallback } from 'react';
import {
  CHANNELS,
  VIDEOS,
  SHORTS,
  INITIAL_COMMENTS,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';
import { generateAvatarSvg, generateFallbackThumbnail } from '../utils/formatters';
import { YouTubeContext } from './useYouTube';

const STORAGE_KEY = 'yt_clone_state_v1';

const DEFAULT_PERSISTED = {
  theme: 'dark',
  likedVideos: ['vid-react-19', 'vid-quantum'],
  dislikedVideos: [],
  subscribedChannels: {
    'ch-fireship': 'all',
    'ch-veritasium': 'personalized',
    'ch-mkbhd': 'all',
    'ch-lofi': 'none',
  },
  watchHistory: [
    { videoId: 'vid-react-19', watchedAt: '2026-12-01T20:10:00Z', progress: 0.72 },
    { videoId: 'vid-m4-studio', watchedAt: '2026-11-30T19:00:00Z', progress: 0.38 },
    { videoId: 'vid-quantum', watchedAt: '2026-11-28T14:20:00Z', progress: 1 },
  ],
  historyPaused: false,
  watchLater: ['vid-sintel', 'vid-tonkotsu', 'vid-blackholes'],
  customPlaylists: [
    {
      id: 'pl-dev',
      name: 'Frontend Architecture',
      description: 'Curated React, CSS, and AI engineering talks',
      visibility: 'Private',
      videoIds: ['vid-react-19', 'vid-css-mastery', 'vid-ai-agents'],
      createdAt: '2026-11-20T12:00:00Z',
    },
  ],
  commentsByVideo: INITIAL_COMMENTS,
  searchHistory: ['React 19 compiler', 'Veritasium light speed', 'lofi beats', 'Kyoto rain 4K'],
  uploadedVideos: [],
  hiddenVideoIds: [],
  autoplay: true,
  likedShorts: [],
};

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PERSISTED, ...parsed };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

export function YouTubeProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [miniPlayer, setMiniPlayer] = useState(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const currentUser = useMemo(
    () => ({
      id: 'ch-you',
      name: 'You',
      handle: '@yourchannel',
      avatar: generateAvatarSvg('Y', '#2563eb'),
    }),
    []
  );

  // Sync theme to document root & persist state
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((message) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const allChannels = useMemo(() => {
    return [
      ...CHANNELS,
      {
        id: 'ch-you',
        handle: '@yourchannel',
        name: 'Your Channel',
        verified: false,
        subscribers: 128,
        avatar: currentUser.avatar,
        bannerColor: 'linear-gradient(135deg, #1e293b 0%, #2563eb 100%)',
        description: 'Your personal FunTube channel. Upload videos and manage playlists.',
        joinedDate: 'Dec 2026',
        location: 'United States',
        totalViews: '1,420',
      },
    ];
  }, [currentUser.avatar]);

  const allVideos = useMemo(() => {
    return [...state.uploadedVideos, ...VIDEOS].filter(
      (v) => !state.hiddenVideoIds.includes(v.id)
    );
  }, [state.uploadedVideos, state.hiddenVideoIds]);

  const getChannelById = useCallback(
    (id) => allChannels.find((c) => c.id === id) || allChannels[0],
    [allChannels]
  );

  const getChannelByHandle = useCallback(
    (handle) => {
      const normalized = handle.startsWith('@') ? handle : `@${handle}`;
      return (
        allChannels.find((c) => c.handle.toLowerCase() === normalized.toLowerCase()) ||
        allChannels.find((c) => c.id === handle) ||
        null
      );
    },
    [allChannels]
  );

  const getVideoById = useCallback(
    (id) => [...state.uploadedVideos, ...VIDEOS].find((v) => v.id === id) || null,
    [state.uploadedVideos]
  );

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const toggleLikeVideo = useCallback(
    (videoId) => {
      setState((prev) => {
        const isLiked = prev.likedVideos.includes(videoId);
        const likedVideos = isLiked
          ? prev.likedVideos.filter((id) => id !== videoId)
          : [videoId, ...prev.likedVideos];
        const dislikedVideos = prev.dislikedVideos.filter((id) => id !== videoId);
        return { ...prev, likedVideos, dislikedVideos };
      });
      showToast('Updated your liked videos');
    },
    [showToast]
  );

  const toggleDislikeVideo = useCallback((videoId) => {
    setState((prev) => {
      const isDisliked = prev.dislikedVideos.includes(videoId);
      const dislikedVideos = isDisliked
        ? prev.dislikedVideos.filter((id) => id !== videoId)
        : [videoId, ...prev.dislikedVideos];
      const likedVideos = prev.likedVideos.filter((id) => id !== videoId);
      return { ...prev, likedVideos, dislikedVideos };
    });
  }, []);

  const toggleSubscribe = useCallback(
    (channelId) => {
      setState((prev) => {
        const next = { ...prev.subscribedChannels };
        if (next[channelId]) {
          delete next[channelId];
          showToast('Subscription removed');
        } else {
          next[channelId] = 'personalized';
          showToast('Subscription added');
        }
        return { ...prev, subscribedChannels: next };
      });
    },
    [showToast]
  );

  const setBellMode = useCallback(
    (channelId, mode) => {
      setState((prev) => ({
        ...prev,
        subscribedChannels: {
          ...prev.subscribedChannels,
          [channelId]: mode,
        },
      }));
      showToast(
        mode === 'all'
          ? 'Notifications set to All'
          : mode === 'personalized'
            ? 'Notifications set to Personalized'
            : 'Notifications turned off'
      );
    },
    [showToast]
  );

  const recordWatch = useCallback((videoId, progress = 0) => {
    setState((prev) => {
      if (prev.historyPaused) return prev;
      const existing = prev.watchHistory.find((item) => item.videoId === videoId);
      const nextProgress = Math.max(existing?.progress || 0, progress);
      const filtered = prev.watchHistory.filter((item) => item.videoId !== videoId);
      return {
        ...prev,
        watchHistory: [
          { videoId, watchedAt: new Date().toISOString(), progress: nextProgress },
          ...filtered,
        ].slice(0, 100),
      };
    });
  }, []);

  const updateWatchProgress = useCallback((videoId, progress) => {
    setState((prev) => {
      if (prev.historyPaused) return prev;
      const existing = prev.watchHistory.find((item) => item.videoId === videoId);
      if (!existing) {
        return {
          ...prev,
          watchHistory: [
            { videoId, watchedAt: new Date().toISOString(), progress },
            ...prev.watchHistory,
          ],
        };
      }
      if (Math.abs(existing.progress - progress) < 0.05) return prev;
      return {
        ...prev,
        watchHistory: prev.watchHistory.map((item) =>
          item.videoId === videoId ? { ...item, progress } : item
        ),
      };
    });
  }, []);

  const removeFromHistory = useCallback(
    (videoId) => {
      setState((prev) => ({
        ...prev,
        watchHistory: prev.watchHistory.filter((item) => item.videoId !== videoId),
      }));
      showToast('Removed from watch history');
    },
    [showToast]
  );

  const clearHistory = useCallback(() => {
    setState((prev) => ({ ...prev, watchHistory: [] }));
    showToast('Watch history cleared');
  }, [showToast]);

  const toggleHistoryPaused = useCallback(() => {
    setState((prev) => {
      const nextPaused = !prev.historyPaused;
      showToast(nextPaused ? 'Watch history paused' : 'Watch history resumed');
      return { ...prev, historyPaused: nextPaused };
    });
  }, [showToast]);

  const toggleWatchLater = useCallback(
    (videoId) => {
      setState((prev) => {
        const exists = prev.watchLater.includes(videoId);
        const watchLater = exists
          ? prev.watchLater.filter((id) => id !== videoId)
          : [videoId, ...prev.watchLater];
        showToast(exists ? 'Removed from Watch later' : 'Saved to Watch later');
        return { ...prev, watchLater };
      });
    },
    [showToast]
  );

  const createPlaylist = useCallback(
    (name, visibility = 'Private', initialVideoId = null) => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const newPlaylist = {
        id: `pl-${Date.now()}`,
        name: trimmed,
        description: '',
        visibility,
        videoIds: initialVideoId ? [initialVideoId] : [],
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        customPlaylists: [newPlaylist, ...prev.customPlaylists],
      }));
      showToast(`Created playlist "${trimmed}"`);
      return newPlaylist;
    },
    [showToast]
  );

  const toggleVideoInPlaylist = useCallback(
    (playlistId, videoId) => {
      setState((prev) => ({
        ...prev,
        customPlaylists: prev.customPlaylists.map((pl) => {
          if (pl.id !== playlistId) return pl;
          const exists = pl.videoIds.includes(videoId);
          showToast(exists ? `Removed from ${pl.name}` : `Saved to ${pl.name}`);
          return {
            ...pl,
            videoIds: exists
              ? pl.videoIds.filter((id) => id !== videoId)
              : [...pl.videoIds, videoId],
          };
        }),
      }));
    },
    [showToast]
  );

  const deletePlaylist = useCallback(
    (playlistId) => {
      setState((prev) => ({
        ...prev,
        customPlaylists: prev.customPlaylists.filter((pl) => pl.id !== playlistId),
      }));
      showToast('Playlist deleted');
    },
    [showToast]
  );

  const addComment = useCallback(
    (videoId, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const newComment = {
        id: `c-${Date.now()}`,
        author: currentUser.name,
        handle: currentUser.handle,
        avatarColor: '#2563eb',
        text: trimmed,
        likes: 0,
        likedByMe: false,
        creatorHeart: false,
        pinned: false,
        createdAt: new Date().toISOString(),
        replies: [],
      };
      setState((prev) => ({
        ...prev,
        commentsByVideo: {
          ...prev.commentsByVideo,
          [videoId]: [newComment, ...(prev.commentsByVideo[videoId] || [])],
        },
      }));
      showToast('Comment added');
    },
    [currentUser, showToast]
  );

  const addReply = useCallback(
    (videoId, commentId, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const newReply = {
        id: `r-${Date.now()}`,
        author: currentUser.name,
        handle: currentUser.handle,
        avatarColor: '#2563eb',
        isCreator: false,
        text: trimmed,
        likes: 0,
        likedByMe: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        commentsByVideo: {
          ...prev.commentsByVideo,
          [videoId]: (prev.commentsByVideo[videoId] || []).map((c) =>
            c.id === commentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
          ),
        },
      }));
      showToast('Reply posted');
    },
    [currentUser, showToast]
  );

  const toggleCommentLike = useCallback((videoId, commentId, replyId = null) => {
    setState((prev) => ({
      ...prev,
      commentsByVideo: {
        ...prev.commentsByVideo,
        [videoId]: (prev.commentsByVideo[videoId] || []).map((c) => {
          if (c.id !== commentId) return c;
          if (!replyId) {
            const liked = !c.likedByMe;
            return {
              ...c,
              likedByMe: liked,
              likes: Math.max(0, c.likes + (liked ? 1 : -1)),
            };
          }
          return {
            ...c,
            replies: (c.replies || []).map((r) => {
              if (r.id !== replyId) return r;
              const liked = !r.likedByMe;
              return {
                ...r,
                likedByMe: liked,
                likes: Math.max(0, r.likes + (liked ? 1 : -1)),
              };
            }),
          };
        }),
      },
    }));
  }, []);

  const addSearchQuery = useCallback((query) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      searchHistory: [
        trimmed,
        ...prev.searchHistory.filter((q) => q.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 10),
    }));
  }, []);

  const removeSearchQuery = useCallback((query) => {
    setState((prev) => ({
      ...prev,
      searchHistory: prev.searchHistory.filter((q) => q !== query),
    }));
  }, []);

  const hideVideo = useCallback(
    (videoId) => {
      setState((prev) => ({
        ...prev,
        hiddenVideoIds: [...prev.hiddenVideoIds, videoId],
      }));
      showToast('Video removed from recommendations');
    },
    [showToast]
  );

  const toggleAutoplay = useCallback(() => {
    setState((prev) => ({ ...prev, autoplay: !prev.autoplay }));
  }, []);

  const toggleShortLike = useCallback((shortId) => {
    setState((prev) => {
      const exists = prev.likedShorts.includes(shortId);
      return {
        ...prev,
        likedShorts: exists
          ? prev.likedShorts.filter((id) => id !== shortId)
          : [...prev.likedShorts, shortId],
      };
    });
  }, []);

  const uploadVideo = useCallback(
    ({ title, description, category, videoUrl, thumbnailUrl, duration }) => {
      const newVideo = {
        id: `vid-user-${Date.now()}`,
        title: title.trim() || 'Untitled Video',
        channelId: 'ch-you',
        category: category || 'Tech',
        tags: [category || 'Tech', 'Upload'],
        thumbnail:
          thumbnailUrl?.trim() || generateFallbackThumbnail(title.trim() || 'New Upload', '#2563eb'),
        accentColor: '#2563eb',
        videoUrl:
          videoUrl?.trim() ||
          'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
        duration: duration || 60,
        views: 1,
        likes: 1,
        uploadedAt: new Date().toISOString(),
        isLive: false,
        description: description.trim() || 'Uploaded via FunTube Studio.',
        chapters: [],
        captions: [],
      };
      setState((prev) => ({
        ...prev,
        uploadedVideos: [newVideo, ...prev.uploadedVideos],
      }));
      showToast('Video published to your channel');
      return newVideo;
    },
    [showToast]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const value = {
    theme: state.theme,
    toggleTheme,
    currentUser,
    allChannels,
    allVideos,
    shorts: SHORTS,
    getChannelById,
    getChannelByHandle,
    getVideoById,
    likedVideos: state.likedVideos,
    dislikedVideos: state.dislikedVideos,
    toggleLikeVideo,
    toggleDislikeVideo,
    subscribedChannels: state.subscribedChannels,
    toggleSubscribe,
    setBellMode,
    watchHistory: state.watchHistory,
    historyPaused: state.historyPaused,
    recordWatch,
    updateWatchProgress,
    removeFromHistory,
    clearHistory,
    toggleHistoryPaused,
    watchLater: state.watchLater,
    toggleWatchLater,
    customPlaylists: state.customPlaylists,
    createPlaylist,
    toggleVideoInPlaylist,
    deletePlaylist,
    commentsByVideo: state.commentsByVideo,
    addComment,
    addReply,
    toggleCommentLike,
    searchHistory: state.searchHistory,
    addSearchQuery,
    removeSearchQuery,
    hideVideo,
    autoplay: state.autoplay,
    toggleAutoplay,
    likedShorts: state.likedShorts,
    toggleShortLike,
    uploadedVideos: state.uploadedVideos,
    uploadVideo,
    uploadModalOpen,
    setUploadModalOpen,
    notifications,
    markAllNotificationsRead,
    miniPlayer,
    setMiniPlayer,
    toastMessage,
    showToast,
  };

  return <YouTubeContext.Provider value={value}>{children}</YouTubeContext.Provider>;
}
