import React, {useState} from 'react';
import {Play} from 'lucide-react';
import {CAMPAIGN_META} from '../data/campaignData';

export const ReelsPlayer: React.FC = () => {
  const [isPlayingEmbed, setIsPlayingEmbed] = useState(false);

  const embedUrl = `https://www.youtube.com/embed/${CAMPAIGN_META.youtubeId}?autoplay=1&rel=0&playsinline=1&loop=1&playlist=${CAMPAIGN_META.youtubeId}`;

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

        {/* 9:16 Viewport */}
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#04060D] border border-slate-800/80">
          {isPlayingEmbed ? (
            <iframe
              src={embedUrl}
              title="나 혼자만 캐시업 홍보 릴스"
              className="h-full w-full border-0 bg-black"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
            />
          ) : (
            <button
              type="button"
              onClick={() => setIsPlayingEmbed(true)}
              aria-label="영상 재생"
              className="group relative block h-full w-full cursor-pointer bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <img
                src={CAMPAIGN_META.referenceImage}
                alt="나 혼자만 캐시업 영상 썸네일"
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain bg-black"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
              <span className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/90 text-slate-950 shadow-lg backdrop-blur-sm transition-transform duration-150 group-hover:scale-105">
                <Play className="h-7 w-7 fill-current translate-x-0.5" />
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
