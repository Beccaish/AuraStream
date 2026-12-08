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
    description: 'Science, Space & AI wonders',
    categories: ['dr-binocs', 'educational', 'space', 'ai-labs'],
    accentHex: '#5EEAD4',
  },
  {
    id: 'creative',
    label: 'Creative',
    description: 'Drawing, Crafts & Minecraft',
    categories: ['drawing', 'art-crafts', 'minecraft'],
    accentHex: '#F0ABFC',
  },
  {
    id: 'cozy',
    label: 'Calm & Cozy',
    description: 'Story Time & Meditation',
    categories: ['story-time', 'meditation'],
    accentHex: '#C4B5FD',
  },
  {
    id: 'energetic',
    label: 'Energetic',
    description: 'Dance, Yoga & Movement',
    categories: ['exercise', 'minecraft'],
    accentHex: '#93C5FD',
  },
  {
    id: 'nature',
    label: 'Earth Explorer',
    description: 'Ocean, Plants & Planet Care',
    categories: ['under-the-ocean', 'growing-plants', 'sustainability'],
    accentHex: '#6EE7B7',
  },
];

export interface InterestTag {
  id: string;
  label: string;
  categories: CategoryId[];
}

export const INTEREST_TAGS: InterestTag[] = [
  { id: 'science', label: 'Science & Dr. Binocs', categories: ['dr-binocs', 'educational'] },
  { id: 'stories', label: 'Story Time Books', categories: ['story-time'] },
  { id: 'drawing', label: 'Drawing & Origami', categories: ['drawing', 'art-crafts'] },
  { id: 'minecraft', label: 'Minecraft & Coding', categories: ['minecraft'] },
  { id: 'ai', label: 'AI & Google Labs', categories: ['ai-labs'] },
  { id: 'space', label: 'Space & Planets', categories: ['space'] },
  { id: 'ocean', label: 'Ocean Animals', categories: ['under-the-ocean'] },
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
      className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8 pb-4"
    >
      <div className="rounded-3xl bg-[#131723] border border-[#C4B5FD]/20 p-5 sm:p-7">
        {/* Top Row: Mood Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
              What is your vibe right now?
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-[#A3AAB8]">
              Pick a mood to tune AuraStream to how you feel, or tap your favorite topics below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenAuraLiked}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1B2032] hover:bg-[#252B42] border border-[#5EEAD4]/35 text-xs font-semibold text-[#5EEAD4] transition-colors cursor-pointer whitespace-nowrap tabular-nums"
            >
              <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
              <span>
                {totalAuraPoints} Aura ({auraLikedCount} liked)
              </span>
            </button>

            {selectedMood !== 'all' && (
              <button
                type="button"
                onClick={() => onSelectMood('all')}
                className="px-4 py-2 rounded-full bg-[#1B2030] hover:bg-[#252B40] border border-white/10 text-xs font-medium text-[#CBD2E0] transition-colors cursor-pointer whitespace-nowrap"
              >
                Reset Mood
              </button>
            )}
            <button
              type="button"
              onClick={() => onPlayMoodMix(selectedMood)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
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

        {/* 5 Interactive Mood Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {MOOD_OPTIONS.map((mood) => {
            const Icon = MOOD_ICONS[mood.id as Exclude<MoodId, 'all'>];
            const isActive = selectedMood === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => onSelectMood(isActive ? 'all' : mood.id)}
                className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex items-start gap-3 ${
                  isActive
                    ? 'bg-[#1D2336] border-[#5EEAD4] shadow-lg'
                    : 'bg-[#171B29] border-white/[0.07] hover:border-[#C4B5FD]/35 hover:bg-[#1A1F30]'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: isActive ? mood.accentHex : `${mood.accentHex}20`,
                    color: isActive ? '#0B1316' : mood.accentHex,
                  }}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-white leading-snug">
                    {mood.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[#9CA3B4] line-clamp-2 leading-snug">
                    {mood.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bottom Row: Personal Interest Sparks */}
        <div className="mt-5 pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <Sparkles className="w-4 h-4 text-[#C4B5FD]" aria-hidden="true" />
            <span className="text-xs font-semibold text-[#C4B5FD] whitespace-nowrap">
              Tell us what you love:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {INTEREST_TAGS.map((tag) => {
              const isSelected = selectedInterests.includes(tag.id);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => onToggleInterest(tag.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
