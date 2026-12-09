import React, {useEffect, useRef, useState} from 'react';
import {
  Maximize2,
  Pause,
  Play,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {CAMPAIGN_META} from '../data/campaignData';

interface ReelsPlayerProps {
  videoUrl: string | null;
  thumbnailUrl: string | null;
  onSelectVideo: (file: File) => void;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ReelsPlayer: React.FC<ReelsPlayerProps> = ({
  videoUrl,
  thumbnailUrl,
  onSelectVideo,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setIsPlaying(false);
    setHasPlayed(false);
    setCurrentTime(0);
    setDuration(0);
    if (videoUrl && videoRef.current) {
      videoRef.current.load();
    }
  }, [videoUrl]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('video/')) {
      setUploadError('MP4 등 동영상 파일만 업로드할 수 있습니다.');
      return;
    }
    setUploadError(null);
    onSelectVideo(file);
  };

  const togglePlay = async () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      try {
        await vid.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setIsMuted(vid.muted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = Number(e.target.value);
    vid.currentTime = next;
    setCurrentTime(next);
    setHasPlayed(true);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFile(file);
  };

  return (
    <div className="w-full">
      {/* Solo Leveling System Window Frame around 9:16 Reels */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`relative rounded-2xl p-2.5 system-window transition-colors duration-200 ${
          isDragging ? 'border-sky-400 bg-sky-950/30' : ''
        }`}
      >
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

        {/* 9:16 Viewport */}
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#04060D] border border-slate-800/80">
          {videoUrl ? (
            <>
              <video
                ref={videoRef}
                src={videoUrl}
                poster={thumbnailUrl ?? CAMPAIGN_META.referenceImage}
                preload="metadata"
                playsInline
                loop
                muted={isMuted}
                onClick={togglePlay}
                onTimeUpdate={() => {
                  if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
                }}
                onLoadedMetadata={() => {
                  if (videoRef.current) setDuration(videoRef.current.duration);
                }}
                onPlay={() => {
                  setIsPlaying(true);
                  setHasPlayed(true);
                }}
                onPause={() => setIsPlaying(false)}
                className="h-full w-full object-contain bg-black cursor-pointer"
              />

              {/* Thumbnail Poster Overlay before playback starts */}
              {!hasPlayed && (
                <img
                  src={thumbnailUrl ?? CAMPAIGN_META.referenceImage}
                  alt="나 혼자만 캐시업 영상 썸네일"
                  referrerPolicy="no-referrer"
                  onClick={togglePlay}
                  className="absolute inset-0 h-full w-full object-contain bg-black cursor-pointer"
                />
              )}

              {/* Subtle bottom gradient scrim for legible controls */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />

              {/* Center Play Button Overlay when paused */}
              {!isPlaying && (
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label="영상 재생"
                  className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/90 text-slate-950 shadow-lg backdrop-blur-sm transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
                >
                  <Play className="h-7 w-7 fill-current translate-x-0.5" />
                </button>
              )}

              {/* Bottom Interactive Scrubber & Controls */}
              <div className="absolute inset-x-0 bottom-0 p-4 space-y-2.5">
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
                    onClick={async () => {
                      const vid = videoRef.current as
                        | (HTMLVideoElement & {
                            webkitRequestFullscreen?: () => Promise<void> | void;
                            webkitEnterFullscreen?: () => void;
                          })
                        | null;
                      if (!vid) return;
                      try {
                        if (document.fullscreenElement) {
                          await document.exitFullscreen();
                        } else if (vid.requestFullscreen) {
                          await vid.requestFullscreen();
                        } else if (vid.webkitRequestFullscreen) {
                          await vid.webkitRequestFullscreen();
                        } else if (vid.webkitEnterFullscreen) {
                          vid.webkitEnterFullscreen();
                        }
                      } catch {
                        // Ignore fullscreen permission errors
                      }
                    }}
                    aria-label="전체화면"
                    className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900/80 border border-slate-700/80 text-slate-100 hover:border-sky-400/60 transition-colors"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Empty / Waiting for MP4 State with Reference Visual & Upload */
            <div className="relative h-full w-full flex flex-col justify-between">
              <img
                src={thumbnailUrl ?? CAMPAIGN_META.referenceImage}
                alt="나 혼자만 캐시업 홍보 릴스 썸네일"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050814]/90 via-[#050814]/70 to-[#050814]/55" />

              {/* Top System Header Inside Frame */}
              <div className="relative z-10 p-5 flex items-center justify-between text-xs text-slate-300">
                <span className="font-medium tracking-wide text-sky-300">
                  9:16 릴스 플레이어
                </span>
                <span className="font-mono-num text-slate-400">MP4 대기 중</span>
              </div>

              {/* Center Upload Prompt */}
              <div className="relative z-10 px-6 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-sky-500/15 border border-sky-400/40 text-sky-300">
                  <Upload className="h-6 w-6" />
                </div>
                <div className="space-y-1.5">
                  <p className="text-base font-semibold text-white">
                    홍보 릴스 MP4 영상 연결
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    제작하신 MP4 파일을 선택하거나 이 화면으로 드래그하면 즉시 9:16 프레임에서 재생됩니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors duration-150 hover:bg-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 whitespace-nowrap"
                >
                  <Upload className="h-4 w-4" />
                  <span>MP4 파일 선택</span>
                </button>
                {uploadError && (
                  <p className="text-xs text-rose-400" role="alert">
                    {uploadError}
                  </p>
                )}
              </div>

              {/* Bottom Caption */}
              <div className="relative z-10 p-5 border-t border-slate-800/80 bg-[#050814]/75 backdrop-blur-sm">
                <p className="text-xs text-slate-300 leading-relaxed">
                  {CAMPAIGN_META.collaboration} · {CAMPAIGN_META.productName}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hidden File Input for Drag-and-Drop / Empty State */}
      <input
        ref={fileInputRef}
        type="file"
        accept="video/mp4,video/*"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
};
