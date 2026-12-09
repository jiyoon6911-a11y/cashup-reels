import React, {useEffect, useState} from 'react';
import {ArrowUpRight, BookOpen, Layers} from 'lucide-react';
import {
  CAMPAIGN_META,
  MEME_ENTRIES,
  PLANNING_INTENT_PARAGRAPHS,
  PRODUCTION_STEPS,
} from './data/campaignData';
import {ReelsPlayer} from './components/ReelsPlayer';
import {
  loadVideoFromIndexedDb,
  saveVideoToIndexedDb,
} from './utils/videoStorage';

const STORAGE_KEY_THUMBNAIL = 'cashup_manual_thumbnail_v2';

export default function App() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [thumbnailUrl] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_THUMBNAIL);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(CAMPAIGN_META.videoUrl, {method: 'HEAD'});
        const contentType = res.headers.get('content-type') || '';
        if (active && res.ok && contentType.startsWith('video/')) {
          setVideoUrl(CAMPAIGN_META.videoUrl);
          return;
        }
      } catch {
        // Ignore HEAD check errors and fall back to IndexedDB
      }

      const savedFile = await loadVideoFromIndexedDb();
      if (!active || !savedFile) return;
      const nextUrl = URL.createObjectURL(savedFile);
      setVideoUrl(nextUrl);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (videoUrl && videoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(videoUrl);
      }
    };
  }, [videoUrl]);

  const handleSelectVideo = (file: File) => {
    if (videoUrl && videoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(videoUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setVideoUrl(nextUrl);
    void saveVideoToIndexedDb(file);
  };

  return (
    <div className="min-h-screen bg-[#06080F] text-[#E6ECF8] system-grid-bg">
      {/* Main Split Workspace */}
      <main
        id="top"
        className="mx-auto max-w-[1280px] px-6 py-10 lg:px-10 lg:py-14"
      >
        <div className="flex flex-col lg:flex-row lg:items-start gap-12 xl:gap-16">
          {/* LEFT COLUMN: Sticky 9:16 Reels Video Showcase */}
          <aside className="w-full max-w-[420px] mx-auto lg:mx-0 lg:w-[390px] xl:w-[420px] shrink-0 lg:sticky lg:top-10">
            <ReelsPlayer
              videoUrl={videoUrl}
              thumbnailUrl={thumbnailUrl}
              onSelectVideo={handleSelectVideo}
            />
          </aside>

          {/* RIGHT COLUMN: Exact Editorial Text & External Links */}
          <div className="flex-1 min-w-0 space-y-14">
            {/* Campaign Title & Prototype / Notion Link Buttons */}
            <section aria-labelledby="campaign-title" className="space-y-6 pb-8 border-b border-slate-800/80">
              <p className="text-xs sm:text-sm text-sky-300/90 font-medium">
                {CAMPAIGN_META.collaboration}
              </p>

              <h1
                id="campaign-title"
                className="font-display font-bold tracking-tight text-white text-balance"
                style={{fontSize: 'clamp(2.25rem, 3.8vw, 3.25rem)', lineHeight: 1.15}}
              >
                {CAMPAIGN_META.productName}
              </h1>

              {/* Prototype & Notion Action Buttons */}
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href={CAMPAIGN_META.prototypeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-300 transition-colors whitespace-nowrap"
                >
                  <Layers className="h-4 w-4" />
                  <span>프로토타입 링크</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>

                <a
                  href={CAMPAIGN_META.notionUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-sky-400/35 bg-[#0B1222] px-5 py-2.5 text-sm font-medium text-sky-100 hover:border-sky-400 hover:bg-sky-950/40 transition-colors whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4 text-sky-300" />
                  <span>프로젝트 노션</span>
                  <ArrowUpRight className="h-4 w-4 text-sky-300" />
                </a>
              </div>
            </section>

            {/* Section 1: 나 혼자만 캐시업 홍보 릴스 기획 의도 */}
            <section id="intent" aria-labelledby="intent-heading" className="space-y-5 scroll-mt-10">
              <h2 id="intent-heading" className="font-display text-2xl sm:text-3xl font-bold text-white">
                {CAMPAIGN_META.productName} 홍보 릴스 기획 의도
              </h2>

              <div className="rounded-2xl system-window p-6 sm:p-8 space-y-5">
                {PLANNING_INTENT_PARAGRAPHS.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-[15px] sm:text-base text-slate-200 leading-[1.8] tracking-[0.005em]"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>

            {/* Section 2: 제작 과정 */}
            <section id="process" aria-labelledby="process-heading" className="space-y-5 scroll-mt-10">
              <h2 id="process-heading" className="font-display text-2xl sm:text-3xl font-bold text-white">
                제작 과정
              </h2>

              <ol className="divide-y divide-slate-800/80 rounded-2xl system-panel overflow-hidden">
                {PRODUCTION_STEPS.map((step) => (
                  <li
                    key={step.number}
                    className="p-6 sm:p-7 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6"
                  >
                    <div className="sm:w-56 shrink-0 flex items-baseline gap-2">
                      <span className="font-mono-num text-sm font-semibold text-sky-400">
                        {step.number}
                      </span>
                      <h3 className="text-base sm:text-lg font-semibold text-white">
                        {step.title}
                      </h3>
                    </div>
                    <p className="flex-1 text-sm sm:text-[15px] text-slate-200 leading-relaxed">
                      {step.description}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Section 3: 활용 밈 */}
            <section id="memes" aria-labelledby="memes-heading" className="space-y-5 scroll-mt-10">
              <h2 id="memes-heading" className="font-display text-2xl sm:text-3xl font-bold text-white">
                활용 밈
              </h2>

              <div className="space-y-6">
                {MEME_ENTRIES.map((meme) => (
                  <article
                    key={meme.id}
                    className="rounded-2xl system-window p-6 sm:p-8 space-y-6"
                  >
                    <header className="pb-4 border-b border-slate-800/80">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="font-mono-num text-base font-semibold text-sky-400">
                          {meme.number}
                        </span>
                        <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
                          {meme.title}
                        </h3>
                      </div>
                    </header>

                    <div className="space-y-5">
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-sky-300">
                          밈 유래 및 유행 배경
                        </h4>
                        <p className="text-[15px] text-slate-200 leading-[1.8]">
                          {meme.origin}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-slate-800/70 space-y-2">
                        <h4 className="text-sm font-semibold text-amber-300">
                          적용 포인트
                        </h4>
                        <p className="text-[15px] text-slate-200 leading-[1.8]">
                          {meme.application}
                        </p>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="mt-16 border-t border-slate-800/80 bg-[#05070D]">
        <div className="mx-auto flex max-w-[1280px] flex-col sm:flex-row items-start sm:items-end justify-between gap-4 px-6 py-8 lg:px-10 text-xs text-slate-400">
          <div className="space-y-1.5 leading-relaxed">
            <p className="text-slate-300">26-2 게임과 스포테인먼트 콘텐츠</p>
            <p>팀 이벤트 홍보영상 제작</p>
            <p>{CAMPAIGN_META.collaboration} · {CAMPAIGN_META.productName}</p>
          </div>
          <p className="font-mono-num text-slate-300 sm:text-right">
            디지털인문예술전공 20236645 홍지윤
          </p>
        </div>
      </footer>

    </div>
  );
}
