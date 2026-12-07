import { useEffect, useState } from 'react';
import { ArrowLeft, Bookmark, Lightbulb, Moon, Play, Sun, X } from 'lucide-react';
import { getCategoryMeta, VideoItem } from '../data/videos';
import { VideoThumbnail } from './VideoThumbnail';

interface CinemaPlayerModalProps {
  video: VideoItem | null;
  upNextVideos: VideoItem[];
  isSaved: boolean;
  onClose: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
}

export function CinemaPlayerModal({
  video,
  upNextVideos,
  isSaved,
  onClose,
  onSelectVideo,
  onToggleSave,
}: CinemaPlayerModalProps) {
  const [lightsOff, setLightsOff] = useState(false);

  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [video, onClose]);

  if (!video) return null;

  const category = getCategoryMeta(video.category);
  const embedUrl = `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${video.title}`}
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto transition-colors duration-300 ${
        lightsOff ? 'bg-black/98' : 'bg-[#08090F]/90 backdrop-blur-md'
      }`}
    >
      <div className="w-full max-w-[1220px] bg-[#121520] border border-[#C4B5FD]/20 rounded-3xl overflow-hidden shadow-2xl my-auto">
        {/* Player Top Utility Strip with Kid-Friendly Back Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/[0.08]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Videos</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 min-w-0 text-xs sm:text-sm text-[#9CA3B4]">
              <span className="font-medium text-[#C4B5FD] whitespace-nowrap shrink-0">
                {category.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{video.channel}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap shrink-0">Ages {video.ageRange}</span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLightsOff((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#1A1E2D] hover:bg-[#242A3D] border border-white/10 text-xs font-medium text-white/90 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {lightsOff ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                  <span>Lights On</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
                  <span>Cinema Dim</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(video.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316] font-semibold'
                  : 'bg-[#1A1E2D] border-white/10 text-white hover:bg-[#242A3D]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="w-9 h-9 rounded-full bg-[#1A1E2D] hover:bg-[#2A3045] border border-white/10 flex items-center justify-center text-white/85 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Theater Stage + Up Next Safe Queue */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: YouTube Embed Stage & Takeaway */}
          <div className="lg:col-span-8 flex flex-col">
            <div className="relative w-full aspect-video bg-black">
              <iframe
                key={video.youtubeId}
                src={embedUrl}
                title={video.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>

            <div className="p-5 sm:p-6">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
                {video.title}
              </h2>
              <div className="mt-3 p-4 rounded-2xl bg-[#181C29] border border-white/[0.06] flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-[#5EEAD4] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[#5EEAD4] mb-1">
                    What You Will Discover
                  </p>
                  <p className="text-sm text-[#CBD2E0] leading-relaxed">{video.takeaway}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Curated Up Next Queue */}
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/[0.07] bg-[#0F121B] p-5 flex flex-col">
            <h3 className="font-display text-sm font-semibold text-white mb-3.5">
              Up Next in {category.label}
            </h3>

            <div className="space-y-3 overflow-y-auto max-h-[380px] lg:max-h-[470px] pr-1">
              {upNextVideos.map((nextVid) => (
                <button
                  key={nextVid.id}
                  type="button"
                  onClick={() => onSelectVideo(nextVid)}
                  className="w-full flex items-start gap-3 p-2 rounded-xl hover:bg-[#181C29] border border-transparent hover:border-[#C4B5FD]/25 text-left transition-colors group cursor-pointer"
                >
                  <div className="relative w-28 aspect-video rounded-lg overflow-hidden bg-[#151823] shrink-0">
                    <VideoThumbnail
                      youtubeId={nextVid.youtubeId}
                      title={nextVid.title}
                      accentHex={category.accentHex}
                    />
                    <div className="absolute inset-0 bg-black/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Play className="w-4 h-4 text-[#5EEAD4] fill-current" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white group-hover:text-[#5EEAD4] transition-colors line-clamp-2 leading-snug">
                      {nextVid.title}
                    </p>
                    <p className="mt-1 text-xs text-[#8D95A5] truncate">
                      {nextVid.channel} · <span className="tabular-nums">{nextVid.duration}</span>
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
