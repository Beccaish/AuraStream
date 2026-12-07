import { ShieldCheck } from 'lucide-react';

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
  const navItems: Array<{ id: 'home' | 'channels' | 'sections' | 'saved'; label: string }> = [
    { id: 'home', label: 'Home' },
    { id: 'sections', label: 'All Topics' },
    { id: 'channels', label: 'Channels' },
    { id: 'saved', label: savedCount > 0 ? `My List (${savedCount})` : 'My List' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0D0F17]/90 backdrop-blur-md border-b border-white/[0.08]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single clean wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-xl sm:text-2xl font-extrabold tracking-tight bg-gradient-to-r from-[#5EEAD4] to-[#C4B5FD] bg-clip-text text-transparent hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5EEAD4]"
        >
          AuraStream
        </button>

        {/* Zone 2: 4 concise single-line links in dark pill capsule */}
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
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#171C2A] hover:bg-[#21273A] border border-[#C4B5FD]/25 text-sm font-medium text-[#F4F6FB] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5EEAD4]"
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
  );
}
