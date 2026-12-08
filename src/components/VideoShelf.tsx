import { useRef } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CategoryMeta, VideoItem } from '../data/videos';
import { VideoCard } from './VideoCard';

interface VideoShelfProps {
  category: CategoryMeta;
  videos: VideoItem[];
  savedIds: string[];
  auraLikedIds: string[];
  offlineSavedIds: string[];
  downloadingProgress: Record<string, number>;
  onPlayVideo: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
  onToggleAura: (videoId: string) => void;
  onDownloadOffline: (video: VideoItem) => void;
  onRemoveOffline: (videoId: string) => void;
  onSelectCategory: (categoryId: CategoryMeta['id']) => void;
}

export function VideoShelf({
  category,
  videos,
  savedIds,
  auraLikedIds,
  offlineSavedIds,
  downloadingProgress,
  onPlayVideo,
  onToggleSave,
  onToggleAura,
  onDownloadOffline,
  onRemoveOffline,
  onSelectCategory,
}: VideoShelfProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  if (videos.length === 0) return null;

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const distance = direction === 'left' ? -560 : 560;
    scrollRef.current.scrollBy({ left: distance, behavior: 'smooth' });
  };

  return (
    <section className="py-5" aria-labelledby={`heading-${category.id}`}>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        <div className="min-w-0">
          <button
            type="button"
            onClick={() => onSelectCategory(category.id)}
            className="text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5EEAD4] rounded"
          >
            <h2
              id={`heading-${category.id}`}
              className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-[#5EEAD4] transition-colors tracking-tight"
            >
              {category.label}
            </h2>
          </button>
          <p className="mt-0.5 text-xs sm:text-sm text-[#9CA3B4] line-clamp-1">
            {category.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByAmount('left')}
            aria-label={`Scroll ${category.label} left`}
            className="hidden sm:flex w-8 h-8 rounded-full bg-[#151823] hover:bg-[#1E2334] border border-white/[0.08] items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByAmount('right')}
            aria-label={`Scroll ${category.label} right`}
            className="hidden sm:flex w-8 h-8 rounded-full bg-[#151823] hover:bg-[#1E2334] border border-white/[0.08] items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory(category.id)}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-[#181C2B] hover:bg-[#5EEAD4] text-[#5EEAD4] hover:text-[#0B1316] border border-[#5EEAD4]/35 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>See All ({videos.length})</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x snap-mandatory"
      >
        {videos.map((video) => (
          <div
            key={video.id}
            className="w-[270px] sm:w-[295px] lg:w-[310px] shrink-0 snap-start"
          >
            <VideoCard
              video={video}
              isSaved={savedIds.includes(video.id)}
              isAuraLiked={auraLikedIds.includes(video.id)}
              isOfflineSaved={offlineSavedIds.includes(video.id)}
              downloadProgress={downloadingProgress[video.id]}
              onPlay={onPlayVideo}
              onToggleSave={onToggleSave}
              onToggleAura={onToggleAura}
              onDownloadOffline={onDownloadOffline}
              onRemoveOffline={onRemoveOffline}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
