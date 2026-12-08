import { ArrowLeft, ArrowRight, Clock, Play, Shuffle, Sparkles } from 'lucide-react';
import { getCategoryMeta, VideoItem } from '../data/videos';
import { VideoThumbnail } from './VideoThumbnail';

interface HeroShowcaseProps {
  featuredVideos: VideoItem[];
  activeIndex: number;
  onChangeIndex: (index: number) => void;
  onPlayVideo: (video: VideoItem) => void;
  onSurpriseMe: () => void;
}

export function HeroShowcase({
  featuredVideos,
  activeIndex,
  onChangeIndex,
  onPlayVideo,
  onSurpriseMe,
}: HeroShowcaseProps) {
  const total = featuredVideos.length;
  if (total === 0) return null;

  const safeIndex = ((activeIndex % total) + total) % total;
  const prevIndex = (safeIndex - 1 + total) % total;
  const nextIndex = (safeIndex + 1) % total;

  const current = featuredVideos[safeIndex];
  const prevVideo = featuredVideos[prevIndex];
  const nextVideo = featuredVideos[nextIndex];
  const currentCat = getCategoryMeta(current.category);

  return (
    <section className="relative overflow-hidden pt-5 pb-6 sm:pt-12 sm:pb-12 border-b border-white/[0.06]">
      {/* Subtle rounded-tile geometric lattice matching cinema showcase background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.045]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='96' height='128' viewBox='0 0 96 128' xmlns='http://www.w3.org/2000/svg'%3E%3Crect x='6' y='6' width='84' height='116' rx='22' fill='none' stroke='%23ffffff' stroke-width='1.5'/%3E%3C/svg%3E")`,
          backgroundSize: '96px 128px',
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 35%, black 35%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 80% 70% at 50% 35%, black 35%, transparent 100%)',
        }}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 hero-aura-bg" />

      <div className="relative max-w-[1400px] mx-auto px-4 sm:px-8">
        {/* Centered Headline & Primary Actions */}
        <div className="max-w-3xl mx-auto text-center">
          <h1
            className="font-display font-semibold tracking-tight text-white/95 leading-[1.12] [text-wrap:balance]"
            style={{ fontSize: 'clamp(1.75rem, 4.3vw, 3.75rem)' }}
          >
            Stream Smart &amp; Curious Worlds on{' '}
            <span className="font-extrabold bg-gradient-to-r from-[#5EEAD4] to-[#C4B5FD] bg-clip-text text-transparent">
              AuraStream
            </span>
          </h1>
          <p className="mt-2.5 sm:mt-4 text-xs sm:text-base text-[#A8B0C2] max-w-xl mx-auto leading-relaxed line-clamp-2 sm:line-clamp-none">
            Safe, ad-free adventures from Dr. Binocs, Space, Art &amp; Crafts, Google AI Labs,
            Ocean Explorers, Growing Plants, Mindfulness, and Movement.
          </p>

          <div className="mt-4 sm:mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onPlayVideo(current)}
              className="inline-flex items-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 min-h-[44px] rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              Watch Now
            </button>
            <button
              type="button"
              onClick={onSurpriseMe}
              className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 min-h-[44px] rounded-full bg-[#171B28]/90 hover:bg-[#21273A] text-white border border-[#C4B5FD]/35 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C4B5FD]"
            >
              <Shuffle className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
              Surprise Me
            </button>
          </div>
        </div>

        {/* Signature 3-Card Horizontal Spotlight Carousel */}
        <div className="relative mt-6 sm:mt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left Preview Card (desktop) */}
            <button
              type="button"
              onClick={() => onChangeIndex(prevIndex)}
              aria-label={`Spotlight ${prevVideo.title}`}
              className="hidden lg:block lg:col-span-3 group relative rounded-3xl overflow-hidden bg-[#151823] border border-white/[0.08] text-left h-[320px] xl:h-[360px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]"
            >
              <VideoThumbnail
                youtubeId={prevVideo.youtubeId}
                title={prevVideo.title}
                accentHex={getCategoryMeta(prevVideo.category).accentHex}
                customThumbnailUrl={prevVideo.customThumbnailUrl}
                className="opacity-75 group-hover:opacity-95 group-hover:scale-[1.03] transition-all duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs font-medium text-[#C4B5FD] mb-1">
                  {getCategoryMeta(prevVideo.category).label}
                </p>
                <h2 className="font-display text-lg font-semibold text-white line-clamp-2 leading-snug">
                  {prevVideo.title}
                </h2>
              </div>
            </button>

            {/* Center Dominant Spotlight Card */}
            <div className="lg:col-span-6 relative rounded-2xl sm:rounded-3xl overflow-hidden bg-[#151823] border border-[#C4B5FD]/25 h-[220px] sm:h-[340px] xl:h-[360px] group">
              <button
                type="button"
                onClick={() => onPlayVideo(current)}
                className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]"
              >
                <VideoThumbnail
                  youtubeId={current.youtubeId}
                  title={current.title}
                  accentHex={currentCat.accentHex}
                  customThumbnailUrl={current.customThumbnailUrl}
                  className="group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/40 to-black/15" />

                {/* Top-left subtle channel callout */}
                <div className="absolute top-3.5 left-3.5 sm:top-5 sm:left-5 flex items-center gap-2 text-xs font-medium text-white/95 bg-black/55 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
                  <Sparkles className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                  <span>{current.channel}</span>
                </div>

                {/* Bottom info & unboxed metadata */}
                <div className="absolute bottom-3.5 left-4 right-4 sm:bottom-6 sm:left-7 sm:right-7 flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
                  <div className="max-w-md">
                    <p className="text-[11px] sm:text-xs font-semibold text-[#5EEAD4] mb-0.5 sm:mb-1">
                      {currentCat.label}
                    </p>
                    <h2 className="font-display text-lg sm:text-2xl font-bold text-white leading-tight line-clamp-2 [text-wrap:balance]">
                      {current.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-3 sm:gap-4 text-xs text-white/85 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
                      <span className="tabular-nums">{current.duration}</span>
                    </div>
                  </div>
                </div>

                {/* Center play affordance */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#5EEAD4] text-[#0B1316] flex items-center justify-center shadow-lg opacity-95 group-hover:scale-110 transition-transform duration-200">
                    <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current ml-0.5" aria-hidden="true" />
                  </div>
                </div>
              </button>
            </div>

            {/* Right Preview Card (desktop) */}
            <button
              type="button"
              onClick={() => onChangeIndex(nextIndex)}
              aria-label={`Spotlight ${nextVideo.title}`}
              className="hidden lg:block lg:col-span-3 group relative rounded-3xl overflow-hidden bg-[#151823] border border-white/[0.08] text-left h-[320px] xl:h-[360px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]"
            >
              <VideoThumbnail
                youtubeId={nextVideo.youtubeId}
                title={nextVideo.title}
                accentHex={getCategoryMeta(nextVideo.category).accentHex}
                customThumbnailUrl={nextVideo.customThumbnailUrl}
                className="opacity-75 group-hover:opacity-95 group-hover:scale-[1.03] transition-all duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs font-medium text-[#C4B5FD] mb-1">
                  {getCategoryMeta(nextVideo.category).label}
                </p>
                <h2 className="font-display text-lg font-semibold text-white line-clamp-2 leading-snug">
                  {nextVideo.title}
                </h2>
              </div>
            </button>
          </div>

          {/* Floating Circular Carousel Switcher */}
          <div className="mt-3 lg:mt-0 lg:absolute lg:top-1/2 lg:right-[23.5%] lg:-translate-y-1/2 z-10 flex items-center justify-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-[#151823]/90 backdrop-blur-md border border-[#C4B5FD]/25 shadow-xl">
              <button
                type="button"
                onClick={() => onChangeIndex(prevIndex)}
                aria-label="Previous featured video"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white/85 hover:text-[#0B1316] hover:bg-[#5EEAD4] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="lg:hidden px-2 text-xs font-medium text-[#A3AAB8] tabular-nums">
                {safeIndex + 1} / {total}
              </span>
              <button
                type="button"
                onClick={() => onChangeIndex(nextIndex)}
                aria-label="Next featured video"
                className="w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-white/85 hover:text-[#0B1316] hover:bg-[#5EEAD4] transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 6-Thumbnail Spotlight Strip (horizontal swipe on mobile, 6-col grid on tablet/desktop) */}
        <div className="mt-4 sm:mt-6 flex overflow-x-auto no-scrollbar gap-2.5 pb-1 sm:pb-0 sm:grid sm:grid-cols-6 sm:gap-3 max-w-4xl mx-auto">
          {featuredVideos.slice(0, 6).map((vid, idx) => {
            const isSelected = idx === safeIndex;
            const meta = getCategoryMeta(vid.category);
            return (
              <button
                key={vid.id}
                type="button"
                onClick={() => onChangeIndex(idx)}
                className={`group relative w-[108px] shrink-0 sm:w-auto aspect-[16/10] rounded-xl overflow-hidden bg-[#151823] transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4] ${
                  isSelected
                    ? 'ring-2 ring-[#5EEAD4] ring-offset-2 ring-offset-[#0D0F17] opacity-100'
                    : 'opacity-65 hover:opacity-95 border border-white/[0.08]'
                }`}
              >
                <VideoThumbnail
                  youtubeId={vid.youtubeId}
                  title={vid.title}
                  accentHex={meta.accentHex}
                  customThumbnailUrl={vid.customThumbnailUrl}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <span className="absolute bottom-1.5 left-2 right-2 text-[11px] font-medium text-white truncate text-left">
                  {meta.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
