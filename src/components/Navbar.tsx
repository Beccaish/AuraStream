import { Bookmark, Home, LayoutGrid, ShieldCheck, Tv } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (target: 'home' | 'channels' | 'sections' | 'saved') => void;
  savedCount: number;
  timerRemainingSec: number | null;
  onOpenParentControls: () => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function Navbar({
  activeSection,
  onNavigate,
  savedCount,
  timerRemainingSec,
  onOpenParentControls,
}: NavbarProps) {
  const navItems: Array<{
    id: 'home' | 'channels' | 'sections' | 'saved';
    label: string;
    mobileLabel: string;
    icon: typeof Home;
  }> = [
    { id: 'home', label: 'Home', mobileLabel: 'Home', icon: Home },
    { id: 'sections', label: 'All Topics', mobileLabel: 'Topics', icon: LayoutGrid },
    { id: 'channels', label: 'Channels', mobileLabel: 'Channels', icon: Tv },
    {
      id: 'saved',
      label: savedCount > 0 ? `My List (${savedCount})` : 'My List',
      mobileLabel: savedCount > 0 ? `List (${savedCount})` : 'My List',
      icon: Bookmark,
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#0D0F17]/92 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-13 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single clean wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-[#5EEAD4] to-[#C4B5FD] bg-clip-text text-transparent hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5EEAD4]"
          >
            AuraStream
          </button>

          {/* Zone 2: 4 concise single-line links in dark pill capsule (desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 p-1 bg-[#151926] border border-white/[0.09] rounded-full"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`px-5 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4] ${
                    isActive
                      ? 'bg-[#C4B5FD] text-[#0B1316] font-semibold'
                      : 'text-[#A3AAB8] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={onOpenParentControls}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-1.5 md:px-4 md:py-2 rounded-full bg-[#171C2A] hover:bg-[#21273A] border border-[#C4B5FD]/25 text-xs md:text-sm font-medium text-[#F4F6FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]"
          >
            <ShieldCheck className="w-4 h-4 text-[#5EEAD4]" aria-hidden="true" />
            <span className={timerRemainingSec !== null ? 'tabular-nums' : ''}>
              {timerRemainingSec !== null
                ? `Timer ${formatTimer(timerRemainingSec)}`
                : 'Parent Controls'}
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Bottom Thumb-Zone Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0D0F17]/95 backdrop-blur-md border-t border-white/[0.1]"
      >
        <div className="grid grid-cols-4 h-14 max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={`mobile-${item.id}`}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] px-1 transition-colors cursor-pointer ${
                  isActive ? 'text-[#5EEAD4]' : 'text-[#9CA3B4] hover:text-white'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${isActive && item.id === 'saved' ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
