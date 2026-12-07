import { Bookmark, Play } from 'lucide-react';
import { getCategoryMeta, VideoItem } from '../data/videos';
import { VideoThumbnail } from './VideoThumbnail';

interface VideoCardProps {
  video: VideoItem;
  isSaved: boolean;
  onPlay: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
}

export function VideoCard({ video, isSaved, onPlay, onToggleSave }: VideoCardProps) {
  const category = getCategoryMeta(video.category);

  return (
    <article className="group flex flex-col bg-[#151823] border border-white/[0.08] hover:border-[#C4B5FD]/35 rounded-2xl overflow-hidden transition-colors duration-200">
      {/* Thumbnail Stage */}
      <div className="relative aspect-video bg-[#0B0D14] overflow-hidden">
        <button
          type="button"
          onClick={() => onPlay(video)}
          aria-label={`Play ${video.title}`}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#5EEAD4]"
        >
          <VideoThumbnail
            youtubeId={video.youtubeId}
            title={video.title}
            accentHex={category.accentHex}
            className="group-hover:scale-[1.04] transition-transform duration-200"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 opacity-85 group-hover:opacity-100 transition-opacity" />

          {/* Hover Play Center Button */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-[#5EEAD4] text-[#0B1316] flex items-center justify-center shadow-lg opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-200">
              <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
            </div>
          </div>

          <span className="absolute bottom-2.5 right-3 text-xs font-medium text-white bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded-md tabular-nums">
            {video.duration}
          </span>
        </button>

        {/* Save button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(video.id);
          }}
          aria-label={isSaved ? `Remove ${video.title} from My List` : `Save ${video.title} to My List`}
          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4] ${
            isSaved
              ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316]'
              : 'bg-black/55 border-white/15 text-white/85 hover:text-white hover:bg-black/80'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
        <div>
          <button
            type="button"
            onClick={() => onPlay(video)}
            className="text-left w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4] rounded"
          >
            <h3 className="font-display text-[15px] font-semibold text-white group-hover:text-[#5EEAD4] transition-colors line-clamp-2 leading-snug">
              {video.title}
            </h3>
          </button>
          <p className="mt-1.5 text-xs text-[#9CA3B4] line-clamp-2 leading-relaxed">
            {video.takeaway}
          </p>
        </div>

        <div className="pt-2 border-t border-white/[0.06] flex items-center gap-2 text-xs text-[#8D95A5] truncate">
          <span className="text-[#CBD2E0] font-medium truncate">{video.channel}</span>
          <span aria-hidden="true">·</span>
          <span className="whitespace-nowrap shrink-0">Ages {video.ageRange}</span>
        </div>
      </div>
    </article>
  );
}
