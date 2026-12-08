import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Compass,
  Download,
  Flame,
  HardDrive,
  Heart,
  Lightbulb,
  Loader2,
  Moon,
  Play,
  Shuffle,
  SkipForward,
  Sparkles,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import { CategoryId, getCategoryMeta, VideoItem } from '../data/videos';
import { getOfflineBlobUrl } from '../utils/offlineStorage';
import { VideoThumbnail } from './VideoThumbnail';

interface CinemaPlayerModalProps {
  video: VideoItem | null;
  upNextVideos: VideoItem[];
  isSaved: boolean;
  isAuraLiked: boolean;
  isOfflineSaved?: boolean;
  downloadProgress?: number;
  isOnline?: boolean;
  onClose: () => void;
  onSelectVideo: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
  onToggleAura: (videoId: string) => void;
  onDownloadOffline?: (video: VideoItem) => void;
  onRemoveOffline?: (videoId: string) => void;
}

type ReactionId = 'mind-blown' | 'super-fun' | 'so-calm' | 'want-more';

const REACTIONS: Array<{ id: ReactionId; label: string; icon: typeof Sparkles }> = [
  { id: 'mind-blown', label: 'Mind Blown', icon: Sparkles },
  { id: 'super-fun', label: 'Super Fun', icon: Flame },
  { id: 'so-calm', label: 'So Calm', icon: Moon },
  { id: 'want-more', label: 'Love This!', icon: Heart },
];

const CATEGORY_PROMPTS: Record<CategoryId, string> = {
  'dr-binocs': 'Pause after the video and share 1 cool fact you learned with someone at home!',
  'story-time': 'Listen closely to the voices and imagine what happens right after the last page.',
  drawing: 'Grab paper and markers—hit pause anytime so you can draw each shape at your own pace!',
  'art-crafts': 'Gather simple paper or household supplies and try folding or mixing along.',
  minecraft: 'Notice the block shapes and coding steps so you can test the idea in your own world.',
  'ai-labs': 'Think like an inventor: what kind of smart helper would you teach an AI to build?',
  educational: 'Look around your room or backyard after watching—can you spot this science in real life?',
  space: 'Look up at the night sky later and imagine how far light travels from those stars!',
  'under-the-ocean': 'Spot how each ocean creature uses colors, fins, or senses to stay safe underwater.',
  'whats-down-deep': 'Imagine exploring miles below the surface—what hidden glow or giant pressure would you face?',
  animals: 'Notice your favorite animal superpower in this video and share it with a friend!',
  nature: 'Look closely at how plants, rain, and wild creatures depend on one another in nature.',
  'growing-plants': 'Check a window plant or garden leaf today to see sunlight and water at work.',
  sustainability: 'Pick one small earth-friendly habit from this video to try this week.',
  'cyber-safety': 'Remember to pause, think, keep private info safe, and ask a trusted grown-up online.',
  music: 'Tap out the rhythm on your knees or hum the melody along with the instruments!',
  titanic: 'Notice how engineers designed the ship and how explorers still study history underwater.',
  history: 'Picture stepping back in time—what would daily life feel like in this ancient world?',
  geography: 'Point toward where this place or landform sits on a map or globe of Earth!',
  biology: 'Place a hand over your heart or take a deep breath—your body works like an amazing team!',
  dinosaurs: 'Compare this dinosaur’s size and teeth with animals alive on Earth today!',
  'chores-helping': 'Pick one fun helper job you can surprise someone with at home today!',
  kindness: 'Spot one small way to share a smile or kind word with someone near you today.',
  'short-movies': 'Watch the characters’ faces and music—notice how the story speaks without many words!',
  meditation: 'Drop your shoulders, take 3 slow belly breaths, and let your mind settle.',
  exercise: 'Clear a little space to jump, stretch, and move right along with the screen!',
};

const STORAGE_REACTIONS_KEY = 'aurastream_reactions_v1';

export function CinemaPlayerModal({
  video,
  upNextVideos,
  isSaved,
  isAuraLiked,
  isOfflineSaved = false,
  downloadProgress,
  isOnline = true,
  onClose,
  onSelectVideo,
  onToggleSave,
  onToggleAura,
  onDownloadOffline,
  onRemoveOffline,
}: CinemaPlayerModalProps) {
  const [lightsOff, setLightsOff] = useState(false);
  const [offlineBlobUrl, setOfflineBlobUrl] = useState<string | null>(null);
  const [preferOfflinePlayback, setPreferOfflinePlayback] = useState(true);
  const [reactionsMap, setReactionsMap] = useState<Record<string, ReactionId>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_REACTIONS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, ReactionId>) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [video, onClose]);

  useEffect(() => {
    let activeUrl: string | null = null;
    let cancelled = false;

    if (!video || (!isOfflineSaved && !video.isLocalImport)) {
      setOfflineBlobUrl(null);
      return;
    }

    setPreferOfflinePlayback(true);
    getOfflineBlobUrl(video.id)
      .then((url) => {
        if (cancelled) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        activeUrl = url;
        setOfflineBlobUrl(url);
      })
      .catch(() => {
        if (!cancelled) setOfflineBlobUrl(null);
      });

    return () => {
      cancelled = true;
      if (activeUrl) {
        URL.revokeObjectURL(activeUrl);
      }
    };
  }, [video, isOfflineSaved]);

  if (!video) return null;

  const category = getCategoryMeta(video.category);
  const hasYoutube = Boolean(video.youtubeId && video.youtubeId.trim() !== '');
  const hasDirectStream = Boolean(video.offlineVideoUrl && video.offlineVideoUrl !== 'local-indexeddb');
  const embedUrl = hasYoutube
    ? `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1&iv_load_policy=3`
    : '';
  const currentReaction = reactionsMap[video.id] ?? null;
  const nextUp = upNextVideos[0] ?? null;
  const isDownloading = typeof downloadProgress === 'number';
  const canDownload = Boolean(video.offlineVideoUrl) && !video.isLocalImport;
  const shouldUseOfflinePlayer = Boolean(
    offlineBlobUrl && (preferOfflinePlayback || !isOnline || video.isLocalImport || !hasYoutube)
  );

  const handleSetReaction = (reaction: ReactionId) => {
    const updated = { ...reactionsMap };
    if (updated[video.id] === reaction) {
      delete updated[video.id];
    } else {
      updated[video.id] = reaction;
    }
    setReactionsMap(updated);
    try {
      localStorage.setItem(STORAGE_REACTIONS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota issues
    }
  };

  const handleShuffleNext = () => {
    if (upNextVideos.length === 0) return;
    const randomIndex = Math.floor(Math.random() * upNextVideos.length);
    onSelectVideo(upNextVideos[randomIndex]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Playing ${video.title}`}
      className={`fixed inset-0 z-50 flex items-start sm:items-center justify-center p-2.5 sm:p-6 overflow-y-auto transition-colors duration-300 ${
        lightsOff ? 'bg-black/98' : 'bg-[#070910]/92 backdrop-blur-xl'
      }`}
    >
      {/* Ambient Category-Tinted Aura Halo */}
      {!lightsOff && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 opacity-35"
          style={{
            background: `radial-gradient(circle at 38% 35%, ${category.accentHex}26 0%, transparent 52%), radial-gradient(circle at 72% 28%, rgba(196, 181, 253, 0.18) 0%, transparent 48%)`,
          }}
        />
      )}

      <div className="relative w-full max-w-[1280px] bg-[#10131E] border border-[#C4B5FD]/25 rounded-[28px] overflow-hidden shadow-2xl my-auto">
        {/* Top Studio Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-6 py-3.5 bg-[#131725]/95 border-b border-white/[0.08]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Videos</span>
            </button>

            <div className="hidden md:flex items-center gap-2.5 min-w-0 text-xs sm:text-sm text-[#A3AAB8]">
              <span
                className="font-semibold whitespace-nowrap shrink-0"
                style={{ color: category.accentHex }}
              >
                {category.label}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate text-white/85">{video.channel}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap shrink-0 tabular-nums">{video.duration}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {nextUp && (
              <button
                type="button"
                onClick={() => onSelectVideo(nextUp)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B2032] hover:bg-[#252B42] border border-white/10 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <SkipForward className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                <span>Next Episode</span>
              </button>
            )}

            {canDownload && (onDownloadOffline || onRemoveOffline) && (
              isDownloading ? (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#5EEAD4]/18 border border-[#5EEAD4]/40 text-xs font-semibold text-[#5EEAD4] tabular-nums">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  <span>Saving {downloadProgress}%</span>
                </span>
              ) : isOfflineSaved ? (
                <button
                  type="button"
                  onClick={() => onRemoveOffline?.(video.id)}
                  title="Saved locally — tap to remove offline copy"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C4B5FD]/18 border border-[#C4B5FD]/45 text-xs font-semibold text-[#C4B5FD] hover:bg-rose-500/15 hover:border-rose-400/45 hover:text-rose-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Offline Ready</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onDownloadOffline?.(video)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B2032] hover:bg-[#252B42] border border-white/10 hover:border-[#5EEAD4]/45 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-[#5EEAD4]" aria-hidden="true" />
                  <span>Download ({video.offlineSizeLabel ?? 'Offline'})</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => setLightsOff((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B2032] hover:bg-[#252B42] border border-white/10 text-xs font-medium text-white/90 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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
              onClick={() => onToggleAura(video.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                isAuraLiked
                  ? 'bg-[#5EEAD4] border-[#5EEAD4] text-[#0B1316]'
                  : 'bg-[#1B2032] border-white/10 text-white hover:border-[#5EEAD4]/50 hover:text-[#5EEAD4]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isAuraLiked ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isAuraLiked ? '+10 Aura Given' : 'Give +10 Aura'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(video.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isSaved
                  ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316] font-semibold'
                  : 'bg-[#1B2032] border-white/10 text-white hover:bg-[#252B42]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="w-9 h-9 rounded-full bg-[#1B2032] hover:bg-[#283049] border border-white/10 flex items-center justify-center text-white/85 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main Studio Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Cinema Screen + Gen-Alpha Discovery Cards */}
          <div className="lg:col-span-8 p-4 sm:p-6 flex flex-col gap-5">
            {/* Framed Theater Screen with Soft Glow Border */}
            <div
              className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black border"
              style={{
                borderColor: lightsOff ? 'rgba(255,255,255,0.08)' : `${category.accentHex}44`,
                boxShadow: lightsOff ? 'none' : `0 18px 50px -15px ${category.accentHex}33`,
              }}
            >
              {shouldUseOfflinePlayer && offlineBlobUrl ? (
                <video
                  key={offlineBlobUrl}
                  src={offlineBlobUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : !isOnline && !video.isLocalImport ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#0D101B]">
                  <WifiOff className="w-10 h-10 text-[#5EEAD4] mb-3" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-white">
                    Internet needed for this stream
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#A3AAB8] max-w-md leading-relaxed">
                    You&apos;re offline right now. Save videos ahead of time or pick an Offline video from your queue to watch inside AuraStream with no Wi-Fi!
                  </p>
                </div>
              ) : !hasYoutube && hasDirectStream ? (
                <video
                  key={video.offlineVideoUrl}
                  src={video.offlineVideoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <iframe
                  key={video.youtubeId}
                  src={embedUrl}
                  title={video.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
            </div>

            {offlineBlobUrl && !video.isLocalImport && isOnline && (
              <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#161B2B] border border-[#5EEAD4]/25 text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#5EEAD4] font-medium">
                  <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {shouldUseOfflinePlayer
                      ? 'Playing your locally saved offline copy (zero data used)'
                      : 'Streaming online YouTube lesson'}
                  </span>
                </span>
                {hasYoutube && (
                  <button
                    type="button"
                    onClick={() => setPreferOfflinePlayback((prev) => !prev)}
                    className="font-semibold text-[#C4B5FD] hover:text-white underline cursor-pointer"
                  >
                    {shouldUseOfflinePlayer ? 'Switch to Full YouTube Episode' : 'Switch to Offline Copy'}
                  </button>
                )}
              </div>
            )}

            {/* Title & Quick Vibe Reaction Strip */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug [text-wrap:balance]">
                  {video.title}
                </h2>
                <p className="mt-1 text-xs text-[#9CA3B4]">
                  By <span className="text-[#CBD2E0] font-medium">{video.channel}</span> ·{' '}
                  <span>{category.label}</span>
                </p>
              </div>

              {/* Interactive Vibe Check */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {REACTIONS.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentReaction === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSetReaction(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[#5EEAD4] border-[#5EEAD4] text-[#0B1316] font-semibold scale-[1.03]'
                          : 'bg-[#171B2B] border-white/[0.08] text-[#B8C0D0] hover:border-[#C4B5FD]/40 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Creative Dual Discovery Bento: What You Will Discover + Try This Next */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#161B2B] border border-[#5EEAD4]/25 flex flex-col justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#5EEAD4]">
                  <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>What You Will Discover</span>
                </div>
                <p className="text-sm text-[#E2E7F2] leading-relaxed">{video.takeaway}</p>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#161B2B] border border-[#C4B5FD]/25 flex flex-col justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#C4B5FD]">
                  <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Try This Together</span>
                </div>
                <p className="text-sm text-[#CBD2E0] leading-relaxed">
                  {CATEGORY_PROMPTS[video.category]}
                </p>
              </div>
            </div>
          </div>

          {/* Right: Curated Up Next Studio Queue */}
          <aside className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/[0.08] bg-[#0D101A] p-4 sm:p-5 flex flex-col">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="font-display text-sm font-bold text-white">
                  Up Next in {category.shortLabel}
                </h3>
                <p className="text-[11px] text-[#8D95A5]">Safe autoplay-free queue</p>
              </div>
              <button
                type="button"
                onClick={handleShuffleNext}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#171C2D] hover:bg-[#C4B5FD] text-[#C4B5FD] hover:text-[#0B1316] border border-[#C4B5FD]/30 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Shuffle className="w-3 h-3" aria-hidden="true" />
                <span>Shuffle</span>
              </button>
            </div>

            <div className="space-y-2.5 overflow-y-auto max-h-[420px] lg:max-h-[560px] pr-1">
              {upNextVideos.map((nextVid, idx) => {
                const nextCat = getCategoryMeta(nextVid.category);
                return (
                  <button
                    key={nextVid.id}
                    type="button"
                    onClick={() => onSelectVideo(nextVid)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-2xl bg-[#141826]/75 hover:bg-[#1A2033] border border-white/[0.05] hover:border-[#5EEAD4]/40 text-left transition-all group cursor-pointer"
                  >
                    <span className="text-xs font-bold text-[#6F788C] group-hover:text-[#5EEAD4] tabular-nums w-5 text-center shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>

                    <div className="relative w-26 aspect-video rounded-xl overflow-hidden bg-[#0B0D14] shrink-0">
                      <VideoThumbnail
                        youtubeId={nextVid.youtubeId}
                        title={nextVid.title}
                        accentHex={nextCat.accentHex}
                        customThumbnailUrl={nextVid.customThumbnailUrl}
                        className="group-hover:scale-105 transition-transform duration-200"
                      />
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="w-4 h-4 text-[#5EEAD4] fill-current" aria-hidden="true" />
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold truncate" style={{ color: nextCat.accentHex }}>
                        {nextCat.shortLabel}
                      </p>
                      <p className="text-xs sm:text-[13px] font-semibold text-white group-hover:text-[#5EEAD4] transition-colors line-clamp-2 leading-snug mt-0.5">
                        {nextVid.title}
                      </p>
                      <p className="mt-1 text-[11px] text-[#8D95A5] truncate tabular-nums">
                        {nextVid.duration} · {nextVid.channel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
