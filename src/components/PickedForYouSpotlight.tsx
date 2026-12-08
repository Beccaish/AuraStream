import { Bookmark, Clock, Heart, Play, Sparkles } from 'lucide-react';
import { getCategoryMeta, VideoItem } from '../data/videos';
import { VideoThumbnail } from './VideoThumbnail';

interface PickedForYouSpotlightProps {
  videos: VideoItem[];
  reasonLabel: string;
  savedIds: string[];
  auraLikedIds: string[];
  onPlayVideo: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
  onToggleAura: (videoId: string) => void;
}

export function PickedForYouSpotlight({
  videos,
  reasonLabel,
  savedIds,
  auraLikedIds,
  onPlayVideo,
  onToggleSave,
  onToggleAura,
}: PickedForYouSpotlightProps) {
  if (videos.length === 0) return null;

  const lead = videos[0];
  const sidePicks = videos.slice(1, 4);
  const leadCategory = getCategoryMeta(lead.category);
  const isLeadSaved = savedIds.includes(lead.id);
  const isLeadAuraLiked = auraLikedIds.includes(lead.id);

  return (
    <section className="py-6" aria-labelledby="picked-for-you-heading">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5EEAD4] mb-1">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{reasonLabel}</span>
          </div>
          <h2
            id="picked-for-you-heading"
            className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight"
          >
            Picked Just For You
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Dominant Personalized Feature Card */}
        <article className="lg:col-span-7 bg-[#151823] border border-[#5EEAD4]/25 rounded-3xl overflow-hidden flex flex-col sm:flex-row">
          <div className="relative sm:w-[54%] aspect-video sm:aspect-auto bg-[#0B0D14] overflow-hidden shrink-0">
            <button
              type="button"
              onClick={() => onPlayVideo(lead)}
              aria-label={`Play ${lead.title}`}
              className="w-full h-full block cursor-pointer group focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#5EEAD4]"
            >
              <VideoThumbnail
                youtubeId={lead.youtubeId}
                title={lead.title}
                accentHex={leadCategory.accentHex}
                customThumbnailUrl={lead.customThumbnailUrl}
                className="group-hover:scale-[1.03] transition-transform duration-200"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="w-13 h-13 rounded-full bg-[#5EEAD4] text-[#0B1316] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                  <Play className="w-6 h-6 fill-current ml-0.5" aria-hidden="true" />
                </div>
              </div>
              <span className="absolute bottom-3 left-3 text-xs font-medium text-white bg-black/70 px-2.5 py-1 rounded-md tabular-nums">
                {lead.duration}
              </span>
            </button>
          </div>

          <div className="p-5 sm:p-6 flex flex-col justify-between gap-4 flex-1">
            <div>
              <p className="text-xs font-semibold text-[#C4B5FD] mb-1.5">
                {leadCategory.label} · {lead.channel}
              </p>
              <h3 className="font-display text-xl font-bold text-white leading-snug">
                {lead.title}
              </h3>
              <p className="mt-2.5 text-sm text-[#A3AAB8] leading-relaxed line-clamp-3">
                {lead.takeaway}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => onPlayVideo(lead)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                <span>Watch This</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleAura(lead.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                  isLeadAuraLiked
                    ? 'bg-[#5EEAD4]/20 border-[#5EEAD4] text-[#5EEAD4]'
                    : 'bg-[#1B1F2E] border-white/10 text-white hover:border-[#5EEAD4]/40 hover:text-[#5EEAD4]'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${isLeadAuraLiked ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isLeadAuraLiked ? '+10 Aura' : 'Aura'}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(lead.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  isLeadSaved
                    ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316]'
                    : 'bg-[#1B1F2E] border-white/10 text-white hover:border-[#C4B5FD]/40'
                }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${isLeadSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isLeadSaved ? 'Saved' : 'Save'}</span>
              </button>

              <span className="ml-auto inline-flex items-center gap-1 text-xs text-[#8D95A5] tabular-nums">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                {lead.duration}
              </span>
            </div>
          </div>
        </article>

        {/* Right: 3 Quick-Pick Personalized Cards */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3">
          {sidePicks.map((vid) => {
            const cat = getCategoryMeta(vid.category);
            const isSaved = savedIds.includes(vid.id);
            const isAuraLiked = auraLikedIds.includes(vid.id);
            return (
              <div
                key={vid.id}
                className="flex-1 flex items-center gap-3.5 p-3 rounded-2xl bg-[#151823] border border-white/[0.08] hover:border-[#C4B5FD]/35 transition-colors group"
              >
                <button
                  type="button"
                  onClick={() => onPlayVideo(vid)}
                  className="relative w-28 sm:w-36 aspect-video rounded-xl overflow-hidden bg-[#0B0D14] shrink-0 cursor-pointer"
                >
                  <VideoThumbnail
                    youtubeId={vid.youtubeId}
                    title={vid.title}
                    accentHex={cat.accentHex}
                    customThumbnailUrl={vid.customThumbnailUrl}
                    className="group-hover:scale-[1.04] transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="w-5 h-5 text-[#5EEAD4] fill-current" aria-hidden="true" />
                  </div>
                </button>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-[#C4B5FD] truncate">
                    {cat.shortLabel} · {vid.channel}
                  </p>
                  <button
                    type="button"
                    onClick={() => onPlayVideo(vid)}
                    className="text-left w-full cursor-pointer"
                  >
                    <h4 className="font-display text-sm font-semibold text-white group-hover:text-[#5EEAD4] transition-colors line-clamp-2 leading-snug mt-0.5">
                      {vid.title}
                    </h4>
                  </button>
                  <p className="mt-1 text-xs text-[#8D95A5] tabular-nums">
                    {vid.duration}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleAura(vid.id)}
                    aria-label={isAuraLiked ? 'Remove Aura Points' : 'Give 10 Aura Points'}
                    className={`w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                      isAuraLiked
                        ? 'bg-[#5EEAD4] border-[#5EEAD4] text-[#0B1316]'
                        : 'bg-[#1A1E2D] border-white/10 text-white/75 hover:text-[#5EEAD4]'
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isAuraLiked ? 'fill-current' : ''}`} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(vid.id)}
                    aria-label={isSaved ? 'Remove from My List' : 'Save to My List'}
                    className={`w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                      isSaved
                        ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316]'
                        : 'bg-[#1A1E2D] border-white/10 text-white/75 hover:text-white'
                    }`}
                  >
                    <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
