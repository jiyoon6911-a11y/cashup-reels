import React, {useEffect, useRef, useState} from 'react';
import {Maximize2, Pause, Play, Volume2, VolumeX} from 'lucide-react';
import {CAMPAIGN_META} from '../data/campaignData';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      width?: number | string;
      height?: number | string;
      videoId: string;
      playerVars?: Record<string, number | string>;
      events?: {
        onReady?: (event: {target: YTPlayerInstance}) => void;
        onStateChange?: (event: {data: number; target: YTPlayerInstance}) => void;
      };
    },
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ReelsPlayer: React.FC = () => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const playerMountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);

  const [playerReady, setPlayerReady] = useState(false);
  const [useFallbackIframe, setUseFallbackIframe] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let playerInstance: YTPlayerInstance | null = null;

    const initPlayer = () => {
      if (cancelled || !playerMountRef.current || !window.YT?.Player) return;
      playerInstance = new window.YT.Player(playerMountRef.current, {
        width: '100%',
        height: '100%',
        videoId: CAMPAIGN_META.youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          rel: 0,
          playsinline: 1,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
          loop: 1,
          playlist: CAMPAIGN_META.youtubeId,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            if (cancelled) return;
            playerRef.current = e.target;
            setPlayerReady(true);
            const d = e.target.getDuration();
            if (Number.isFinite(d) && d > 0) setDuration(d);
          },
          onStateChange: (e) => {
            if (cancelled) return;
            if (e.data === 1) {
              setIsPlaying(true);
              setHasStarted(true);
              const d = e.target.getDuration();
              if (Number.isFinite(d) && d > 0) setDuration(d);
            } else if (e.data === 2) {
              setIsPlaying(false);
            } else if (e.data === 0) {
              e.target.seekTo(0, true);
              e.target.playVideo();
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        initPlayer();
      };
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.head.appendChild(script);
      }
    }

    const fallbackTimer = window.setTimeout(() => {
      if (!cancelled && !playerRef.current) {
        setUseFallbackIframe(true);
      }
    }, 4500);

    return () => {
      cancelled = true;
      window.clearTimeout(fallbackTimer);
      try {
        playerInstance?.destroy();
      } catch {
        // Ignore cleanup errors
      }
      playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      const t = p.getCurrentTime();
      const d = p.getDuration();
      if (Number.isFinite(t)) setCurrentTime(t);
      if (Number.isFinite(d) && d > 0) setDuration(d);
    }, 250);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const togglePlay = () => {
    if (!playerReady || !playerRef.current) {
      setUseFallbackIframe(true);
      setHasStarted(true);
      return;
    }
    if (!hasStarted) {
      setHasStarted(true);
      setIsPlaying(true);
      playerRef.current.playVideo();
      return;
    }
    if (isPlaying) {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    const p = playerRef.current;
    if (!p) return;
    if (isMuted) {
      p.unMute();
      setIsMuted(false);
    } else {
      p.mute();
      setIsMuted(true);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const p = playerRef.current;
    if (!p) return;
    const next = Number(e.target.value);
    p.seekTo(next, true);
    setCurrentTime(next);
  };

  const toggleFullscreen = async () => {
    const el = viewportRef.current as
      | (HTMLDivElement & {
          webkitRequestFullscreen?: () => Promise<void> | void;
        })
      | null;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (el.requestFullscreen) {
        await el.requestFullscreen();
      } else if (el.webkitRequestFullscreen) {
        await el.webkitRequestFullscreen();
      }
    } catch {
      // Ignore fullscreen permission errors
    }
  };

  const fallbackEmbedUrl = `https://www.youtube.com/embed/${CAMPAIGN_META.youtubeId}?autoplay=1&controls=0&rel=0&playsinline=1&iv_load_policy=3&loop=1&playlist=${CAMPAIGN_META.youtubeId}`;

  return (
    <div className="w-full">
      {/* Solo Leveling System Window Frame around 9:16 Reels */}
      <div className="relative rounded-2xl p-2.5 system-window">
        {/* Crisp Architectural Corner Brackets */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -left-px h-4 w-4 border-t-2 border-l-2 border-sky-400 rounded-tl-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px -right-px h-4 w-4 border-t-2 border-r-2 border-sky-400 rounded-tr-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -left-px h-4 w-4 border-b-2 border-l-2 border-sky-400 rounded-bl-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-px -right-px h-4 w-4 border-b-2 border-r-2 border-sky-400 rounded-br-2xl"
        />

        {/* 9:16 Viewport (keeps 9:16 aspect ratio even in fullscreen) */}
        <div
          ref={viewportRef}
          className="relative flex items-center justify-center bg-black rounded-xl border border-slate-800/80 overflow-hidden"
        >
          <div
            className={`relative aspect-[9/16] overflow-hidden bg-black ${
              isFullscreen ? 'h-screen w-auto max-w-full' : 'w-full'
            }`}
          >
            {useFallbackIframe && hasStarted ? (
              <iframe
                src={fallbackEmbedUrl}
                title="나 혼자만 캐시업 홍보 릴스"
                className="h-full w-full border-0 bg-black"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
              />
            ) : (
              <>
                {/* YouTube IFrame API Mount (non-hoverable so YouTube hover chrome stays hidden) */}
                <div className="pointer-events-none absolute inset-0 h-full w-full">
                  <div ref={playerMountRef} className="h-full w-full" />
                </div>

                {/* Custom Thumbnail Poster before playback starts */}
                {!hasStarted && (
                  <img
                    src={CAMPAIGN_META.referenceImage}
                    alt="나 혼자만 캐시업 영상 썸네일"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 z-10 h-full w-full object-contain bg-black"
                  />
                )}

                {/* Transparent Click Layer */}
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? '일시정지' : '영상 재생'}
                  className="absolute inset-0 z-20 h-full w-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                />

                {/* Subtle bottom gradient scrim */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

                {/* Center Play Button Overlay when paused */}
                {!isPlaying && (
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label="영상 재생"
                    className="absolute inset-0 z-30 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/90 text-slate-950 shadow-lg backdrop-blur-sm transition-transform duration-150 hover:scale-105 cursor-pointer"
                  >
                    <Play className="h-7 w-7 fill-current translate-x-0.5" />
                  </button>
                )}

                {/* Bottom Custom Controls */}
                {hasStarted && (
                  <div className="absolute inset-x-0 bottom-0 z-30 p-4 space-y-2.5">
                    <input
                      type="range"
                      min={0}
                      max={duration || 0}
                      step={0.1}
                      value={currentTime}
                      onChange={handleSeek}
                      aria-label="영상 재생 위치 조절"
                      className="w-full h-1.5 accent-sky-400 cursor-pointer rounded-lg bg-slate-700/80"
                    />
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-200">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={togglePlay}
                          aria-label={isPlaying ? '일시정지' : '재생'}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-100 hover:border-sky-400/60 transition-colors"
                        >
                          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={isMuted ? '음소거 해제' : '음소거'}
                          className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-100 hover:border-sky-400/60 transition-colors"
                        >
                          {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                        </button>
                        <span className="font-mono-num text-xs text-slate-300 whitespace-nowrap">
                          {formatTime(currentTime)} / {formatTime(duration)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={toggleFullscreen}
                        aria-label="전체화면"
                        className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-100 hover:border-sky-400/60 transition-colors"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
