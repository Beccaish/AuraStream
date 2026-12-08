import { Compass, Flame, Heart, Moon, Palette, Play, Sparkles, Trees } from 'lucide-react';
import { CategoryId } from '../data/videos';

export type MoodId = 'all' | 'curious' | 'creative' | 'energetic' | 'cozy' | 'nature';

export interface MoodOption {
  id: MoodId;
  label: string;
  description: string;
  categories: CategoryId[];
  accentHex: string;
}

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'curious',
    label: 'Curious',
    description: 'Science, Space, History & Dinosaurs',
    categories: ['dr-binocs', 'educational', 'space', 'ai-labs', 'dinosaurs', 'history', 'geography', 'biology', 'titanic'],
    accentHex: '#5EEAD4',
  },
  {
    id: 'creative',
    label: 'Creative',
    description: 'Drawing, Music, Crafts & Movies',
    categories: ['drawing', 'art-crafts', 'minecraft', 'music', 'short-movies'],
    accentHex: '#F0ABFC',
  },
  {
    id: 'cozy',
    label: 'Calm & Kind',
    description: 'Stories, Kindness, Chores & Calm',
    categories: ['story-time', 'meditation', 'kindness', 'chores-helping', 'short-movies'],
    accentHex: '#C4B5FD',
  },
  {
    id: 'energetic',
    label: 'Energetic',
    description: 'Dance, Music, Yoga & Cyber Smarts',
    categories: ['exercise', 'minecraft', 'music', 'cyber-safety'],
    accentHex: '#93C5FD',
  },
  {
    id: 'nature',
    label: 'Earth & Ocean',
    description: 'Animals, Down Deep, Nature & Plants',
    categories: ['under-the-ocean', 'whats-down-deep', 'animals', 'nature', 'growing-plants', 'sustainability'],
    accentHex: '#6EE7B7',
  },
];

export interface InterestTag {
  id: string;
  label: string;
  categories: CategoryId[];
}

export const INTEREST_TAGS: InterestTag[] = [
  { id: 'science', label: 'Science & Biology', categories: ['dr-binocs', 'educational', 'biology'] },
  { id: 'animals', label: 'Animals & Nature', categories: ['animals', 'nature'] },
  { id: 'ocean', label: 'Ocean & Down Deep', categories: ['under-the-ocean', 'whats-down-deep'] },
  { id: 'dinosaurs', label: 'Dinosaurs & History', categories: ['dinosaurs', 'history', 'titanic'] },
  { id: 'geography', label: 'Geography & Space', categories: ['geography', 'space'] },
  { id: 'music', label: 'Music & Short Movies', categories: ['music', 'short-movies'] },
  { id: 'drawing', label: 'Drawing & Crafts', categories: ['drawing', 'art-crafts'] },
  { id: 'minecraft', label: 'Minecraft, AI & Cyber Safety', categories: ['minecraft', 'ai-labs', 'cyber-safety'] },
  { id: 'kindness', label: 'Kindness, Chores & Stories', categories: ['kindness', 'chores-helping', 'story-time'] },
  { id: 'plants', label: 'Plants & Earth', categories: ['growing-plants', 'sustainability'] },
  { id: 'calm', label: 'Yoga & Mindfulness', categories: ['meditation', 'exercise'] },
];

const MOOD_ICONS: Record<Exclude<MoodId, 'all'>, typeof Sparkles> = {
  curious: Compass,
  creative: Palette,
  cozy: Moon,
  energetic: Flame,
  nature: Trees,
};

interface MoodAndTasteHubProps {
  selectedMood: MoodId;
  onSelectMood: (mood: MoodId) => void;
  onPlayMoodMix: (mood: MoodId) => void;
  selectedInterests: string[];
  onToggleInterest: (interestId: string) => void;
  totalAuraPoints: number;
  auraLikedCount: number;
  onOpenAuraLiked: () => void;
}

export function MoodAndTasteHub({
  selectedMood,
  onSelectMood,
  onPlayMoodMix,
  selectedInterests,
  onToggleInterest,
  totalAuraPoints,
  auraLikedCount,
  onOpenAuraLiked,
}: MoodAndTasteHubProps) {
  return (
    <section
      aria-label="Mood and Interests Personalizer"
      className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-5 pb-2 sm:pt-8 sm:pb-4"
    >
      <div className="rounded-2xl sm:rounded-3xl bg-[#131723] border border-[#C4B5FD]/20 p-4 sm:p-7">
        {/* Top Row: Mood Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 sm:gap-4 mb-4 sm:mb-5">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-white tracking-tight">
              What is your vibe right now?
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#A3AAB8]">
              Pick a mood to tune AuraStream, or tap your favorite topics below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenAuraLiked}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-full bg-[#1B2032] hover:bg-[#252B42] border border-[#5EEAD4]/35 text-xs font-semibold text-[#5EEAD4] transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>
                {totalAuraPoints} Aura ({auraLikedCount})
              </span>
            </button>

            {selectedMood !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectMood('all')}
                className="px-3.5 py-2 min-h-[40px] rounded-full bg-[#1B2030] hover:bg-[#252B40] border border-white/10 text-xs font-medium text-[#CBD2E0] transition-colors cursor-pointer whitespace-nowrap"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={() => onPlayMoodMix(selectedMood)}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>
                {selectedMood === 'all'
                  ? 'Play Top Mix'
                  : `Play ${MOOD_OPTIONS.find((m) => m.id === selectedMood)?.label} Mix`}
              </span>
            </button>
          </div>
        </div>

        {/* 5 Interactive Mood Cards: Horizontal swipe strip on mobile, grid on sm+ */}
        <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-2.5 pb-1 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-5 sm:gap-3 sm:overflow-visible">
          {MOOD_OPTIONS.map((mood) => {
            const Icon = MOOD_ICONS[mood.id as Exclude<MoodId, 'all'>];
            const isActive = selectedMood === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => onSelectMood(isActive ? 'all' : mood.id)}
                className={`w-[186px] shrink-0 snap-start sm:w-auto p-3 sm:p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex items-center sm:items-start gap-3 ${
                  isActive
                    ? 'bg-[#1D2336] border-[#5EEAD4] shadow-lg'
                    : 'bg-[#171B29] border-white/[0.07] hover:border-[#C4B5FD]/35 hover:bg-[#1A1F30]'
                }`}
              >
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isActive ? mood.accentHex : `${mood.accentHex}20`,
                    color: isActive ? '#0B1316' : mood.accentHex,
                  }}
                >
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-white leading-snug">
                    {mood.label}
                  </p>
                  <p className="mt-0.5 text-[11px] sm:text-xs text-[#9CA3B4] line-clamp-1 sm:line-clamp-2 leading-snug">
                    {mood.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Row: Personal Interest Sparks (swipeable single row on mobile) */}
        <div className="mt-4 pt-4 sm:mt-5 sm:pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <Sparkles className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#C4B5FD] whitespace-nowrap">
              Tell us what you love:
            </span>
          </div>

          <div className="flex overflow-x-auto no-scrollbar gap-2 pb-0.5 sm:pb-0 sm:flex-wrap sm:overflow-visible items-center">
            {INTEREST_TAGS.map((tag) => {
              const isSelected = selectedInterests.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onToggleInterest(tag.id)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316] font-semibold'
                      : 'bg-[#181C2A] border-white/[0.09] text-[#B8C0D0] hover:border-[#5EEAD4]/40 hover:text-white'
                  }`}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
