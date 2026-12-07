import { useEffect, useState } from 'react';
import { Clock, RotateCcw, ShieldCheck, Users, X } from 'lucide-react';
import { AgeBand } from '../data/videos';

interface ParentControlsModalProps {
  isOpen: boolean;
  onClose: () => void;
  ageFilter: AgeBand;
  onChangeAgeFilter: (band: AgeBand) => void;
  timerRemainingSec: number | null;
  onSetTimerMinutes: (minutes: number | null) => void;
  allChannels: string[];
  disabledChannels: string[];
  onToggleChannel: (channel: string) => void;
  onResetAll: () => void;
}

export function ParentControlsModal({
  isOpen,
  onClose,
  ageFilter,
  onChangeAgeFilter,
  timerRemainingSec,
  onSetTimerMinutes,
  allChannels,
  disabledChannels,
  onToggleChannel,
  onResetAll,
}: ParentControlsModalProps) {
  const [activeTimerMinutes, setActiveTimerMinutes] = useState<number | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const timerOptions: Array<{ label: string; minutes: number | null }> = [
    { label: 'Off', minutes: null },
    { label: '15 min', minutes: 15 },
    { label: '30 min', minutes: 30 },
    { label: '45 min', minutes: 45 },
    { label: '60 min', minutes: 60 },
  ];

  const ageOptions: Array<{ id: AgeBand; label: string }> = [
    { id: 'all', label: 'All Ages (4–12)' },
    { id: '4-6', label: 'Ages 4–6' },
    { id: '7-9', label: 'Ages 7–9' },
    { id: '10+', label: 'Ages 10+' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Parent Controls"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[#131622] border border-[#C4B5FD]/25 rounded-3xl overflow-hidden shadow-2xl my-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#5EEAD4]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-white">Parent Controls</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close parent controls"
            className="w-9 h-9 rounded-full bg-[#1B1F2E] hover:bg-[#252B3E] border border-white/10 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Screen-Time Timer */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-white">Screen-Time Timer</h3>
              </div>
              {timerRemainingSec !== null && (
                <span className="text-xs font-medium text-[#5EEAD4] tabular-nums">
                  {Math.ceil(timerRemainingSec / 60)} min remaining
                </span>
              )}
            </div>
            <p className="text-xs text-[#9CA3B4] mb-3">
              Automatically pauses playback with a friendly stretch reminder when time is up.
            </p>
            <div className="grid grid-cols-5 gap-2">
              {timerOptions.map((opt) => {
                const isSelected =
                  opt.minutes === null
                    ? timerRemainingSec === null
                    : activeTimerMinutes === opt.minutes && timerRemainingSec !== null;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setActiveTimerMinutes(opt.minutes);
                      onSetTimerMinutes(opt.minutes);
                    }}
                    className={`py-2 px-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#5EEAD4] border-[#5EEAD4] text-[#0B1316] font-semibold'
                        : 'bg-[#191D2C] border-white/[0.08] text-[#CBD2E0] hover:border-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Age Group Filter */}
          <div className="pt-5 border-t border-white/[0.07]">
            <div className="flex items-center gap-2 mb-2.5">
              <Users className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-white">Default Age Filter</h3>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ageOptions.map((opt) => {
                const isSelected = ageFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeAgeFilter(opt.id)}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316] font-semibold'
                        : 'bg-[#191D2C] border-white/[0.08] text-[#CBD2E0] hover:border-white/20'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Channel Whitelist */}
          <div className="pt-5 border-t border-white/[0.07]">
            <h3 className="text-sm font-semibold text-white mb-1">Approved Creators</h3>
            <p className="text-xs text-[#9CA3B4] mb-3">
              Toggle specific channels on or off for this viewing session.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
              {allChannels.map((channel) => {
                const isEnabled = !disabledChannels.includes(channel);
                return (
                  <button
                    key={channel}
                    type="button"
                    onClick={() => onToggleChannel(channel)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition-colors cursor-pointer ${
                      isEnabled
                        ? 'bg-[#191D2C] border-white/15 text-white'
                        : 'bg-[#11141E] border-white/[0.05] text-[#6B7280]'
                    }`}
                  >
                    <span className="truncate pr-2">{channel}</span>
                    <span
                      className={`shrink-0 text-[11px] font-semibold ${
                        isEnabled ? 'text-[#5EEAD4]' : 'text-[#6B7280]'
                      }`}
                    >
                      {isEnabled ? 'Visible' : 'Hidden'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#0F121B] border-t border-white/[0.07] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9CA3B4] hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Filters
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-semibold transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
