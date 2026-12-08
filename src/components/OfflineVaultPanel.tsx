import { useMemo, useRef, useState } from 'react';
import { ChevronDown, FolderPlus, HardDrive, Loader2, Sparkles, WifiOff } from 'lucide-react';
import { CATEGORIES, CategoryId, VideoItem } from '../data/videos';
import { formatBytes } from '../utils/offlineStorage';
import { PWAInstallButton } from './PWAInstallButton';
import { VideoCard } from './VideoCard';

interface OfflineVaultPanelProps {
  offlineReadyVideos: VideoItem[];
  savedOfflineVideos: VideoItem[];
  offlineSavedIds: string[];
  offlineSizesById: Record<string, number>;
  downloadingProgress: Record<string, number>;
  savedIds: string[];
  auraLikedIds: string[];
  offlineError: string | null;
  onDismissError: () => void;
  onPlayVideo: (video: VideoItem) => void;
  onToggleSave: (videoId: string) => void;
  onToggleAura: (videoId: string) => void;
  onDownloadOffline: (video: VideoItem) => void;
  onRemoveOffline: (videoId: string) => void;
  onImportLocalVideo: (file: File, title: string, category: CategoryId) => Promise<void>;
}

export function OfflineVaultPanel({
  offlineReadyVideos,
  savedOfflineVideos,
  offlineSavedIds,
  offlineSizesById,
  downloadingProgress,
  savedIds,
  auraLikedIds,
  offlineError,
  onDismissError,
  onPlayVideo,
  onToggleSave,
  onToggleAura,
  onDownloadOffline,
  onRemoveOffline,
  onImportLocalVideo,
}: OfflineVaultPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importTitle, setImportTitle] = useState('');
  const [importCategory, setImportCategory] = useState<CategoryId>('short-movies');
  const [isImporting, setIsImporting] = useState(false);
  const [filterCat, setFilterCat] = useState<CategoryId | 'all'>('all');
  const [visibleLimit, setVisibleLimit] = useState(24);

  const totalStoredBytes = Object.values(offlineSizesById).reduce((sum, b) => sum + b, 0);
  const downloadableCatalogOnly = useMemo(() => {
    return offlineReadyVideos.filter(
      (v) =>
        !v.isLocalImport &&
        !offlineSavedIds.includes(v.id) &&
        (filterCat === 'all' || v.category === filterCat)
    );
  }, [offlineReadyVideos, offlineSavedIds, filterCat]);

  const visibleDownloadable = downloadableCatalogOnly.slice(0, visibleLimit);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);
    try {
      await onImportLocalVideo(file, importTitle, importCategory);
      setImportTitle('');
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Summary + Device Video Importer */}
      <div className="rounded-3xl bg-[#131723] border border-[#5EEAD4]/25 p-5 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5EEAD4] mb-1">
              <HardDrive className="w-4 h-4" aria-hidden="true" />
              <span>Local Device Vault</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Offline &amp; Local Videos
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#A3AAB8] max-w-2xl">
              Download curated videos from every topic to your device, or add your own MP4/WebM videos to watch inside AuraStream without Wi-Fi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#191E2D] border border-white/[0.08] text-xs font-semibold text-white tabular-nums">
              <WifiOff className="w-3.5 h-3.5 text-[#C4B5FD]" aria-hidden="true" />
              <span>
                {savedOfflineVideos.length} Saved ({formatBytes(totalStoredBytes)})
              </span>
            </span>
            <PWAInstallButton />
          </div>
        </div>

        {offlineError && (
          <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
            <span>{offlineError}</span>
            <button
              type="button"
              onClick={onDismissError}
              className="font-semibold underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Import Local Video File from Device */}
        <div className="p-4 rounded-2xl bg-[#181C2B] border border-white/[0.08] flex flex-col md:flex-row md:items-end gap-3">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="local-video-title"
              className="block text-[11px] font-semibold text-[#C4B5FD] mb-1.5"
            >
              Add a video file from your device (optional title)
            </label>
            <input
              id="local-video-title"
              type="text"
              value={importTitle}
              onChange={(e) => setImportTitle(e.target.value)}
              placeholder="e.g. Road Trip Cartoon or Science Clip"
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0F121D] border border-white/10 text-xs sm:text-sm text-white placeholder-[#7C8496] focus:outline-none focus:border-[#5EEAD4]"
            />
          </div>

          <div className="w-full md:w-52 shrink-0">
            <label
              htmlFor="local-video-category"
              className="block text-[11px] font-semibold text-[#C4B5FD] mb-1.5"
            >
              Topic shelf
            </label>
            <select
              id="local-video-category"
              value={importCategory}
              onChange={(e) => setImportCategory(e.target.value as CategoryId)}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#0F121D] border border-white/10 text-xs sm:text-sm text-white focus:outline-none focus:border-[#5EEAD4]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.shortLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={handleFileChange}
              className="hidden"
              id="device-video-upload"
            />
            <button
              type="button"
              disabled={isImporting}
              onClick={() => fileInputRef.current?.click()}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[40px] rounded-xl bg-[#5EEAD4] hover:bg-[#7CF2E0] disabled:opacity-60 text-[#0B1316] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {isImporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FolderPlus className="w-4 h-4" aria-hidden="true" />
                  <span>Choose Video File</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Saved Offline Videos Section */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-4">
          <h3 className="font-display text-xl font-bold text-white">
            Saved on This Device ({savedOfflineVideos.length})
          </h3>
        </div>

        {savedOfflineVideos.length === 0 ? (
          <div className="py-10 px-6 rounded-2xl bg-[#151823] border border-white/[0.08] text-center">
            <HardDrive className="w-7 h-7 text-[#5EEAD4] mx-auto mb-2.5" aria-hidden="true" />
            <p className="font-display text-base font-semibold text-white">
              No videos saved offline yet
            </p>
            <p className="mt-1 text-xs sm:text-sm text-[#9CA3B4]">
              Tap a Download button below or import any MP4/WebM file from your device to play offline inside the app.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {savedOfflineVideos.map((video) => (
              <VideoCard
                key={video.id}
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
            ))}
          </div>
        )}
      </section>

      {/* Downloadable Catalog Videos with Topic Filter */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold text-white">
              Ready to Download for Offline ({downloadableCatalogOnly.length})
            </h3>
          </div>
        </div>

        <div className="flex overflow-x-auto no-scrollbar gap-2 pb-3 mb-3">
          <button
            type="button"
            onClick={() => {
              setFilterCat('all');
              setVisibleLimit(24);
            }}
            className={`px-3.5 py-2 min-h-[38px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              filterCat === 'all'
                ? 'bg-[#5EEAD4] border-[#5EEAD4] text-[#0B1316]'
                : 'bg-[#151823] border-white/[0.08] text-[#CBD2E0] hover:border-[#C4B5FD]/40'
            }`}
          >
            All Topics
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={`off-cat-${cat.id}`}
              type="button"
              onClick={() => {
                setFilterCat(cat.id);
                setVisibleLimit(24);
              }}
              className={`px-3.5 py-2 min-h-[38px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filterCat === cat.id
                  ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316]'
                  : 'bg-[#151823] border-white/[0.08] text-[#CBD2E0] hover:border-[#5EEAD4]/40'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {visibleDownloadable.map((video) => (
            <VideoCard
              key={`dl-${video.id}`}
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
          ))}
        </div>

        {downloadableCatalogOnly.length > visibleLimit && (
          <div className="mt-6 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleLimit((prev) => prev + 24)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#151823] hover:bg-[#1E2334] border border-[#C4B5FD]/30 text-xs font-semibold text-[#C4B5FD] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
              <span>
                Show More ({downloadableCatalogOnly.length - visibleLimit} remaining)
              </span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
