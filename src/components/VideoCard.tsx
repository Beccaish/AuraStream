import { Bookmark, CheckCircle2, Download, HardDrive, Heart, Loader2, Play, Trash2 } from 'lucide-react';
import { getCategoryMeta, VideoItem } from '../data/videos';
import { VideoThumbnail } from './VideoThumbnail';

interface VideoCardProps {
  video: VideoItem;
  isSaved: boolean;
  isAuraLiked: boolean;
  isOfflineSaved?: boolean;
  downloadProgress?: number;
  onPlay: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
  onToggleAura: (videoId: string) => void;
  onDownloadOffline?: (video: VideoItem) => void;
  onRemoveOffline?: (videoId: string) => void;
}

export function VideoCard({
  video,
  isSaved,
  isAuraLiked,
  isOfflineSaved = false,
  downloadProgress,
  onPlay,
  onToggleSave,
  onToggleAura,
  onDownloadOffline,
  onRemoveOffline,
}: VideoCardProps) {
  const category = getCategoryMeta(video.category);
  const isDownloading = typeof downloadProgress === 'number';
  const canDownload = Boolean(video.offlineVideoUrl) && !video.isLocalImport;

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
            customThumbnailUrl={video.customThumbnailUrl}
            className="group-hover:scale-[1.04] transition-transform duration-200"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 opacity-85 group-hover:opacity-100 transition-opacity" />

          {/* Play Center Button (always gently visible on touch, hover-revealed on desktop) */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="w-11 h-11 rounded-full bg-[#5EEAD4] text-[#0B1316] flex items-center justify-center shadow-lg opacity-90 sm:opacity-0 sm:scale-90 sm:group-hover:opacity-100 sm:group-hover:scale-100 transition-all duration-200">
              <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
            </div>
          </div>

          {(isOfflineSaved || video.isLocalImport) && (
            <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#5EEAD4] bg-[#0D0F17]/85 border border-[#5EEAD4]/40 backdrop-blur-sm px-2 py-0.5 rounded-md">
              <HardDrive className="w-3 h-3" aria-hidden="true" />
              <span>Offline</span>
            </span>
          )}

          <span className="absolute bottom-2.5 right-3 text-xs font-medium text-white bg-black/70 backdrop-blur-sm px-2 py-0.5 rounded-md tabular-nums">
            {video.duration}
          </span>
        </button>

        {/* Save bookmark button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(video.id);
          }}
          aria-label={isSaved ? `Remove ${video.title} from My List` : `Save ${video.title} to My List`}
          className={`absolute top-2.5 right-2.5 w-10 h-10 sm:w-9 sm:h-9 rounded-full flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4] ${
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

        <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between gap-2 text-xs text-[#8D95A5]">
          <div className="flex items-center gap-1.5 min-w-0 truncate">
            <span className="text-[#CBD2E0] font-medium truncate">{video.channel}</span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {video.isLocalImport && onRemoveOffline ? (
              <button
                type="button"
                onClick={() => onRemoveOffline(video.id)}
                aria-label={`Remove ${video.title} from local storage`}
                title="Delete local video"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-full text-[11px] font-medium border bg-[#191E2D] border-white/[0.08] text-[#9CA3B4] hover:border-rose-400/50 hover:text-rose-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Remove</span>
              </button>
            ) : canDownload && (onDownloadOffline || onRemoveOffline) ? (
              isDownloading ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-full text-[11px] font-semibold border bg-[#5EEAD4]/15 border-[#5EEAD4]/40 text-[#5EEAD4] tabular-nums">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>{downloadProgress}%</span>
                </span>
              ) : isOfflineSaved ? (
                <button
                  type="button"
                  onClick={() => onRemoveOffline?.(video.id)}
                  aria-label={`Remove offline copy of ${video.title}`}
                  title="Saved locally for offline playback (tap to remove)"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-full text-[11px] font-semibold border bg-[#C4B5FD]/18 border-[#C4B5FD]/45 text-[#C4B5FD] hover:bg-rose-500/15 hover:border-rose-400/45 hover:text-rose-200 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Saved</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onDownloadOffline?.(video)}
                  aria-label={`Download ${video.title} for offline playback (${video.offlineSizeLabel ?? ''})`}
                  title={`Download for offline playback (${video.offlineSizeLabel ?? ''})`}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-full text-[11px] font-medium border bg-[#191E2D] border-white/[0.08] text-[#CBD2E0] hover:border-[#5EEAD4]/45 hover:text-[#5EEAD4] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{video.offlineSizeLabel ?? 'Save'}</span>
                </button>
              )
            ) : null}

            <button
              type="button"
              onClick={() => onToggleAura(video.id)}
              aria-label={
                isAuraLiked
                  ? `Remove Aura Points from ${video.title}`
                  : `Give 10 Aura Points to ${video.title}`
              }
              className={`inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full text-[11px] font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                isAuraLiked
                  ? 'bg-[#5EEAD4]/18 border-[#5EEAD4]/55 text-[#5EEAD4]'
                  : 'bg-[#191E2D] border-white/[0.08] text-[#9CA3B4] hover:border-[#5EEAD4]/40 hover:text-[#5EEAD4]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isAuraLiked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isAuraLiked ? '+10 Aura' : 'Aura'}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
