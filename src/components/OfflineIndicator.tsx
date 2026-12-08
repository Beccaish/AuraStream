import { HardDrive, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

interface OfflineIndicatorProps {
  offlineCount: number;
  onOpenOfflineLibrary: () => void;
}

export function OfflineIndicator({
  offlineCount,
  onOpenOfflineLibrary,
}: OfflineIndicatorProps) {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="bg-[#1C2134] border-b border-[#5EEAD4]/35 px-4 py-2 text-xs text-[#F4F6FB]"
    >
      <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <WifiOff className="w-4 h-4 text-[#5EEAD4] shrink-0" aria-hidden="true" />
          <span>
            You are offline. Play your{' '}
            <strong className="text-[#5EEAD4] tabular-nums">{offlineCount}</strong> saved local{' '}
            {offlineCount === 1 ? 'video' : 'videos'} inside the app with no internet needed.
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenOfflineLibrary}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#5EEAD4] text-[#0B1316] font-bold hover:bg-[#7CF2E0] transition-colors cursor-pointer whitespace-nowrap"
        >
          <HardDrive className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Open Offline Videos</span>
        </button>
      </div>
    </div>
  );
}
