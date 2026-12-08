import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Atom,
  Blocks,
  Bookmark,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  GraduationCap,
  Heart,
  Leaf,
  Moon,
  Palette,
  Pencil,
  Rocket,
  Search,
  ShieldCheck,
  Sprout,
  Waves,
  X,
} from 'lucide-react';
import {
  AgeBand,
  CATEGORIES,
  CategoryId,
  getCategoryMeta,
  VIDEOS,
  VideoItem,
} from './data/videos';
import { ChannelSpotlight } from './components/ChannelSpotlight';
import { CinemaPlayerModal } from './components/CinemaPlayerModal';
import { HeroShowcase } from './components/HeroShowcase';
import {
  INTEREST_TAGS,
  MOOD_OPTIONS,
  MoodAndTasteHub,
  MoodId,
} from './components/MoodAndTasteHub';
import { Navbar } from './components/Navbar';
import { ParentControlsModal } from './components/ParentControlsModal';
import { PickedForYouSpotlight } from './components/PickedForYouSpotlight';
import { VideoCard } from './components/VideoCard';
import { VideoShelf } from './components/VideoShelf';

const STORAGE_SAVED_KEY = 'aurastream_saved_ids_v1';
const STORAGE_HISTORY_KEY = 'aurastream_history_ids_v1';
const STORAGE_INTERESTS_KEY = 'aurastream_interests_v1';
const STORAGE_AURA_KEY = 'aurastream_aura_liked_v1';

const CATEGORY_ICONS: Record<CategoryId, typeof Atom> = {
  'dr-binocs': Atom,
  educational: GraduationCap,
  space: Rocket,
  'art-crafts': Palette,
  drawing: Pencil,
  minecraft: Blocks,
  'ai-labs': Cpu,
  'under-the-ocean': Waves,
  'growing-plants': Sprout,
  sustainability: Leaf,
  meditation: Moon,
  exercise: Activity,
  'story-time': BookOpen,
};

export default function App() {
  const [activeNav, setActiveNav] = useState<'home' | 'channels' | 'sections' | 'saved'>('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [ageFilter, setAgeFilter] = useState<AgeBand>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);

  const [selectedMood, setSelectedMood] = useState<MoodId>('all');
  const [showAllShelves, setShowAllShelves] = useState(false);

  const [selectedInterests, setSelectedInterests] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_INTERESTS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : ['science', 'drawing', 'minecraft'];
    } catch {
      return ['science', 'drawing', 'minecraft'];
    }
  });

  const [playingVideo, setPlayingVideo] = useState<VideoItem | null>(null);
  const [isParentModalOpen, setIsParentModalOpen] = useState(false);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [historyIds, setHistoryIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [auraLikedIds, setAuraLikedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_AURA_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [showAuraOnly, setShowAuraOnly] = useState(false);

  const [disabledChannels, setDisabledChannels] = useState<string[]>([]);
  const [timerRemainingSec, setTimerRemainingSec] = useState<number | null>(null);
  const [isScreenBreakActive, setIsScreenBreakActive] = useState(false);

  const totalAuraPoints = auraLikedIds.length * 10;

  const browseRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(historyIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [historyIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_INTERESTS_KEY, JSON.stringify(selectedInterests));
    } catch {
      // Ignore storage quota issues
    }
  }, [selectedInterests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_AURA_KEY, JSON.stringify(auraLikedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [auraLikedIds]);

  useEffect(() => {
    if (timerRemainingSec === null) return;
    if (timerRemainingSec <= 0) {
      setPlayingVideo(null);
      setIsScreenBreakActive(true);
      setTimerRemainingSec(null);
      return;
    }
    const id = window.setInterval(() => {
      setTimerRemainingSec((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRemainingSec]);

  const allChannels = useMemo(() => {
    return Array.from(new Set(VIDEOS.map((v) => v.channel))).sort();
  }, []);

  const visibleVideos = useMemo(() => {
    return VIDEOS.filter((video) => {
      if (disabledChannels.includes(video.channel)) return false;
      if (ageFilter !== 'all' && video.ageRange !== ageFilter) return false;
      if (selectedChannel && video.channel !== selectedChannel) return false;
      if (activeNav === 'saved' && !savedIds.includes(video.id)) return false;
      if (showAuraOnly && !auraLikedIds.includes(video.id)) return false;
      if (selectedCategory !== 'all' && video.category !== selectedCategory) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const catLabel = getCategoryMeta(video.category).label.toLowerCase();
        return (
          video.title.toLowerCase().includes(q) ||
          video.channel.toLowerCase().includes(q) ||
          video.takeaway.toLowerCase().includes(q) ||
          catLabel.includes(q)
        );
      }
      return true;
    });
  }, [disabledChannels, ageFilter, selectedChannel, activeNav, savedIds, showAuraOnly, auraLikedIds, selectedCategory, searchQuery]);

  // Taste & Mood Recommendation Engine
  const { personalizedPicks, recommendationReason, orderedCategories } = useMemo(() => {
    const moodCats =
      selectedMood === 'all'
        ? []
        : MOOD_OPTIONS.find((m) => m.id === selectedMood)?.categories ?? [];

    const interestCats = selectedInterests.flatMap(
      (id) => INTEREST_TAGS.find((t) => t.id === id)?.categories ?? []
    );

    const historyCats = historyIds
      .map((id) => VIDEOS.find((v) => v.id === id)?.category)
      .filter((c): c is CategoryId => Boolean(c));

    const savedCats = savedIds
      .map((id) => VIDEOS.find((v) => v.id === id)?.category)
      .filter((c): c is CategoryId => Boolean(c));

    const auraCats = auraLikedIds
      .map((id) => VIDEOS.find((v) => v.id === id)?.category)
      .filter((c): c is CategoryId => Boolean(c));

    const categoryScores: Record<CategoryId, number> = {
      'dr-binocs': 0,
      'story-time': 0,
      drawing: 0,
      'art-crafts': 0,
      minecraft: 0,
      'ai-labs': 0,
      educational: 0,
      space: 0,
      'under-the-ocean': 0,
      'growing-plants': 0,
      sustainability: 0,
      meditation: 0,
      exercise: 0,
    };

    moodCats.forEach((c) => {
      categoryScores[c] += 6;
    });
    interestCats.forEach((c) => {
      categoryScores[c] += 3;
    });
    auraCats.forEach((c) => {
      categoryScores[c] += 4;
    });
    savedCats.forEach((c) => {
      categoryScores[c] += 2;
    });
    historyCats.slice(0, 6).forEach((c, idx) => {
      categoryScores[c] += idx < 2 ? 2 : 1;
    });

    const eligiblePool = VIDEOS.filter(
      (v) =>
        !disabledChannels.includes(v.channel) &&
        (ageFilter === 'all' || v.ageRange === ageFilter)
    );

    const rankedVideos = [...eligiblePool].sort((a, b) => {
      const scoreA = categoryScores[a.category] + (a.featured ? 1 : 0);
      const scoreB = categoryScores[b.category] + (b.featured ? 1 : 0);
      if (scoreB !== scoreA) return scoreB - scoreA;
      // Slightly prefer unwatched videos at the top
      const watchedA = historyIds.includes(a.id) ? 1 : 0;
      const watchedB = historyIds.includes(b.id) ? 1 : 0;
      return watchedA - watchedB;
    });

    // Diversify top 4 picks across categories when possible
    const diversePicks: VideoItem[] = [];
    const seenCats = new Set<CategoryId>();
    for (const v of rankedVideos) {
      if (diversePicks.length >= 4) break;
      if (!seenCats.has(v.category) || selectedMood !== 'all') {
        diversePicks.push(v);
        seenCats.add(v.category);
      }
    }
    for (const v of rankedVideos) {
      if (diversePicks.length >= 4) break;
      if (!diversePicks.some((p) => p.id === v.id)) diversePicks.push(v);
    }

    const sortedCategories = [...CATEGORIES].sort(
      (a, b) => categoryScores[b.id] - categoryScores[a.id]
    );

    let reason = 'Curated from your favorite sparks and watch activity';
    if (selectedMood !== 'all') {
      const moodLabel = MOOD_OPTIONS.find((m) => m.id === selectedMood)?.label ?? '';
      reason = `Tuned to your ${moodLabel} mood`;
    } else if (auraLikedIds.length > 0 || savedIds.length > 0 || historyIds.length > 0) {
      const topCat = sortedCategories[0];
      reason = auraLikedIds.length > 0
        ? `Boosted by your ${totalAuraPoints} Aura points and love for ${topCat.shortLabel}`
        : `Inspired by your interest in ${topCat.shortLabel} and your sparks`;
    }

    return {
      personalizedPicks: diversePicks,
      recommendationReason: reason,
      orderedCategories: sortedCategories,
    };
  }, [selectedMood, selectedInterests, historyIds, savedIds, auraLikedIds, totalAuraPoints, disabledChannels, ageFilter]);

  const featuredVideos = useMemo(() => {
    if (selectedMood !== 'all') {
      const moodCats = MOOD_OPTIONS.find((m) => m.id === selectedMood)?.categories ?? [];
      const matching = VIDEOS.filter(
        (v) => moodCats.includes(v.category) && !disabledChannels.includes(v.channel)
      );
      if (matching.length >= 3) return matching.slice(0, 6);
    }
    const curated = VIDEOS.filter(
      (v) => v.featured && !disabledChannels.includes(v.channel)
    );
    return curated.length > 0 ? curated : VIDEOS.slice(0, 6);
  }, [selectedMood, disabledChannels]);

  const recentlyWatched = useMemo(() => {
    return historyIds
      .map((id) => VIDEOS.find((v) => v.id === id))
      .filter((v): v is VideoItem => Boolean(v && !disabledChannels.includes(v.channel)))
      .slice(0, 6);
  }, [historyIds, disabledChannels]);

  const upNextVideos = useMemo(() => {
    if (!playingVideo) return [];
    const moodCats =
      selectedMood === 'all'
        ? []
        : MOOD_OPTIONS.find((m) => m.id === selectedMood)?.categories ?? [];
    const sameCategory = VIDEOS.filter(
      (v) =>
        v.category === playingVideo.category &&
        v.id !== playingVideo.id &&
        !disabledChannels.includes(v.channel)
    );
    const sameMood = VIDEOS.filter(
      (v) =>
        moodCats.includes(v.category) &&
        v.category !== playingVideo.category &&
        v.id !== playingVideo.id &&
        !disabledChannels.includes(v.channel)
    );
    const others = VIDEOS.filter(
      (v) =>
        v.category !== playingVideo.category &&
        !moodCats.includes(v.category) &&
        v.id !== playingVideo.id &&
        !disabledChannels.includes(v.channel)
    );
    return [...sameCategory, ...sameMood, ...others].slice(0, 8);
  }, [playingVideo, selectedMood, disabledChannels]);

  const handlePlayVideo = (video: VideoItem) => {
    if (isScreenBreakActive) return;
    setPlayingVideo(video);
    setHistoryIds((prev) => [video.id, ...prev.filter((id) => id !== video.id)].slice(0, 12));
  };

  const handlePlayMoodMix = (mood: MoodId) => {
    if (mood === 'all' && personalizedPicks.length > 0) {
      handlePlayVideo(personalizedPicks[0]);
      return;
    }
    const moodCats = MOOD_OPTIONS.find((m) => m.id === mood)?.categories ?? [];
    const pool = VIDEOS.filter(
      (v) => moodCats.includes(v.category) && !disabledChannels.includes(v.channel)
    );
    if (pool.length > 0) {
      handlePlayVideo(pool[0]);
    } else if (personalizedPicks.length > 0) {
      handlePlayVideo(personalizedPicks[0]);
    }
  };

  const handleSurpriseMe = () => {
    const pool = visibleVideos.length > 0 ? visibleVideos : VIDEOS;
    const randomIndex = Math.floor(Math.random() * pool.length);
    handlePlayVideo(pool[randomIndex]);
  };

  const handleToggleSave = (videoId: string) => {
    setSavedIds((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [videoId, ...prev]
    );
  };

  const handleToggleAura = (videoId: string) => {
    setAuraLikedIds((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [videoId, ...prev]
    );
  };

  const handleToggleInterest = (interestId: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interestId) ? prev.filter((id) => id !== interestId) : [...prev, interestId]
    );
  };

  const handleGoHome = () => {
    setActiveNav('home');
    setShowAuraOnly(false);
    setSelectedCategory('all');
    setSelectedChannel(null);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (target: 'home' | 'channels' | 'sections' | 'saved') => {
    setActiveNav(target);
    setShowAuraOnly(false);
    if (target === 'home') {
      handleGoHome();
      return;
    }
    if (target === 'sections') {
      setSelectedChannel(null);
      setShowAllShelves(true);
      browseRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (target === 'channels') {
      setSelectedCategory('all');
      browseRef.current?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    if (target === 'saved') {
      setSelectedCategory('all');
      setSelectedChannel(null);
      browseRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSetTimerMinutes = (minutes: number | null) => {
    setIsScreenBreakActive(false);
    setTimerRemainingSec(minutes !== null ? minutes * 60 : null);
  };

  const handleToggleChannel = (channel: string) => {
    setDisabledChannels((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  const handleResetFilters = () => {
    setAgeFilter('all');
    setDisabledChannels([]);
    setSelectedCategory('all');
    setSelectedChannel(null);
    setSearchQuery('');
    setSelectedMood('all');
    setShowAuraOnly(false);
    setTimerRemainingSec(null);
    setIsScreenBreakActive(false);
    setActiveNav('home');
  };

  const isFilteredGridMode =
    selectedCategory !== 'all' ||
    searchQuery.trim() !== '' ||
    selectedChannel !== null ||
    activeNav === 'saved' ||
    showAuraOnly;

  const currentViewTitle =
    showAuraOnly
      ? `Aura Liked Videos (${totalAuraPoints} Aura)`
      : activeNav === 'saved'
      ? 'My Saved List'
      : selectedChannel
      ? selectedChannel
      : selectedCategory !== 'all'
      ? getCategoryMeta(selectedCategory).label
      : searchQuery.trim()
      ? `Search: "${searchQuery}"`
      : 'All Topics';

  const shelvesToRender =
    showAllShelves || activeNav === 'sections'
      ? orderedCategories
      : orderedCategories.slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0F17] text-[#F4F6FB]">
      <Navbar
        activeSection={activeNav}
        onNavigate={handleNavigate}
        savedCount={savedIds.length}
        timerRemainingSec={timerRemainingSec}
        onOpenParentControls={() => setIsParentModalOpen(true)}
      />

      <main className="flex-1">
        {activeNav === 'home' && !isFilteredGridMode && (
          <>
            <HeroShowcase
              featuredVideos={featuredVideos}
              activeIndex={heroIndex}
              onChangeIndex={setHeroIndex}
              onPlayVideo={handlePlayVideo}
              onSurpriseMe={handleSurpriseMe}
            />

            <MoodAndTasteHub
              selectedMood={selectedMood}
              onSelectMood={(mood) => {
                setSelectedMood(mood);
                setHeroIndex(0);
              }}
              onPlayMoodMix={handlePlayMoodMix}
              selectedInterests={selectedInterests}
              onToggleInterest={handleToggleInterest}
              totalAuraPoints={totalAuraPoints}
              auraLikedCount={auraLikedIds.length}
              onOpenAuraLiked={() => {
                setShowAuraOnly(true);
                setActiveNav('home');
                setSelectedCategory('all');
                setSelectedChannel(null);
                browseRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
            />
          </>
        )}

        {/* Search, Age Filter & Visual Topic Explorer */}
        <div ref={browseRef} className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-6 pb-4">
          {(isFilteredGridMode || activeNav !== 'home') && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#151825] border border-[#C4B5FD]/25">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={handleGoHome}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back to Home</span>
                </button>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#A3AAB8] truncate">
                  <button
                    type="button"
                    onClick={handleGoHome}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    Home
                  </button>
                  <span aria-hidden="true">/</span>
                  <span className="font-semibold text-[#C4B5FD] truncate">
                    {activeNav === 'channels' && !selectedChannel
                      ? 'Channels'
                      : currentViewTitle}
                  </span>
                </div>
              </div>

              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setActiveNav('sections');
                    setShowAllShelves(true);
                  }}
                  className="px-4 py-2 rounded-full bg-[#1C2133] hover:bg-[#262C42] border border-white/10 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  See All Topics
                </button>
              )}
            </div>
          )}

          {/* Search & Age / Saved Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/[0.07]">
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#5EEAD4] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Story Time, Dr. Binocs, Drawing, Minecraft, Google AI..."
                aria-label="Search kids videos"
                className="w-full pl-11 pr-10 py-2.5 rounded-full bg-[#151823] border border-white/[0.1] text-sm text-white placeholder-[#7C8496] focus:outline-none focus:border-[#5EEAD4] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8D95A5] hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[#9CA3B4] mr-1">Age:</span>
              {(['all', '4-6', '7-9', '10+'] as AgeBand[]).map((band) => {
                const isSelected = ageFilter === band;
                return (
                  <button
                    key={band}
                    type="button"
                    onClick={() => setAgeFilter(band)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-[#5EEAD4] text-[#0B1316] font-semibold'
                        : 'bg-[#151823] text-[#A3AAB8] hover:text-white border border-white/[0.08]'
                    }`}
                  >
                    {band === 'all' ? 'All Ages' : `Ages ${band}`}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  setShowAuraOnly(false);
                  setActiveNav(activeNav === 'saved' ? 'home' : 'saved');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeNav === 'saved' && !showAuraOnly
                    ? 'bg-[#C4B5FD] text-[#0B1316] font-semibold'
                    : 'bg-[#151823] text-[#C4B5FD] hover:text-white border border-[#C4B5FD]/30'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Saved ({savedIds.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveNav('home');
                  setShowAuraOnly((prev) => !prev);
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  showAuraOnly
                    ? 'bg-[#5EEAD4] text-[#0B1316] font-semibold'
                    : 'bg-[#151823] text-[#5EEAD4] hover:text-white border border-[#5EEAD4]/30'
                }`}
              >
                <Heart
                  className={`w-3.5 h-3.5 ${showAuraOnly ? 'fill-[#0B1316]' : 'fill-[#5EEAD4]/30'}`}
                  aria-hidden="true"
                />
                <span>Aura ({totalAuraPoints})</span>
              </button>
            </div>
          </div>

          {/* Visual Kid-Friendly "Explore by Topic" Selector Grid */}
          <div className="pt-5 pb-2">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-sm font-semibold text-[#C4B5FD]">
                Explore by Topic
              </h2>
              {selectedCategory !== 'all' && (
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className="text-xs font-medium text-[#5EEAD4] hover:underline cursor-pointer"
                >
                  Show All Topics
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setShowAuraOnly(false);
                  if (activeNav === 'saved') setActiveNav('sections');
                }}
                className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'all' && activeNav !== 'saved' && !showAuraOnly
                    ? 'bg-[#5EEAD4] border-[#5EEAD4] text-[#0B1316]'
                    : 'bg-[#151823] border-white/[0.08] text-[#CBD2E0] hover:border-[#C4B5FD]/40 hover:text-white'
                }`}
              >
                <span>All ({VIDEOS.length})</span>
              </button>

              {CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id];
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setShowAuraOnly(false);
                      if (activeNav === 'saved') setActiveNav('sections');
                    }}
                    className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-2xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#C4B5FD] border-[#C4B5FD] text-[#0B1316]'
                        : 'bg-[#151823] border-white/[0.08] text-[#CBD2E0] hover:border-[#5EEAD4]/45 hover:text-white'
                    }`}
                  >
                    <Icon
                      className="w-3.5 h-3.5 shrink-0"
                      style={!isActive ? { color: cat.accentHex } : undefined}
                      aria-hidden="true"
                    />
                    <span className="truncate">{cat.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content Container */}
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 pb-16">
          {activeNav === 'channels' && (
            <ChannelSpotlight
              videos={VIDEOS.filter((v) => !disabledChannels.includes(v.channel))}
              selectedChannel={selectedChannel}
              onSelectChannel={(ch) => setSelectedChannel(ch)}
              onBackHome={handleGoHome}
            />
          )}

          {isFilteredGridMode ? (
            <section className="pt-4">
              <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                    {currentViewTitle}
                  </h2>
                  <p className="mt-1 text-sm text-[#9CA3B4]">
                    {visibleVideos.length}{' '}
                    {visibleVideos.length === 1 ? 'video' : 'videos'} ready to watch
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoHome}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#181C2B] hover:bg-[#5EEAD4] text-[#5EEAD4] hover:text-[#0B1316] border border-[#5EEAD4]/35 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back to All Sections</span>
                </button>
              </div>

              {visibleVideos.length === 0 ? (
                <div className="py-16 px-6 rounded-3xl bg-[#151823] border border-white/[0.08] text-center max-w-xl mx-auto">
                  {showAuraOnly ? (
                    <Heart className="w-8 h-8 text-[#5EEAD4] mx-auto mb-3" aria-hidden="true" />
                  ) : (
                    <Bookmark className="w-8 h-8 text-[#C4B5FD] mx-auto mb-3" aria-hidden="true" />
                  )}
                  <h3 className="font-display text-lg font-semibold text-white">
                    {showAuraOnly
                      ? 'No Aura-liked videos yet'
                      : activeNav === 'saved'
                      ? 'Your Saved List is empty'
                      : 'No matching videos found'}
                  </h3>
                  <p className="mt-2 text-sm text-[#9CA3B4]">
                    {showAuraOnly
                      ? 'Tap the Aura heart button on any video to give it +10 Aura points!'
                      : activeNav === 'saved'
                      ? 'Tap the bookmark button on any video card to save favorites here.'
                      : 'Try clearing your search or picking All Ages.'}
                  </p>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="mt-5 px-6 py-2.5 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Back to Home
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {visibleVideos.map((video) => (
                    <VideoCard
                      key={video.id}
                      video={video}
                      isSaved={savedIds.includes(video.id)}
                      isAuraLiked={auraLikedIds.includes(video.id)}
                      onPlay={handlePlayVideo}
                      onToggleSave={handleToggleSave}
                      onToggleAura={handleToggleAura}
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <div className="space-y-4">
              {/* Personalized "Picked Just For You" Asymmetric Bento */}
              <PickedForYouSpotlight
                videos={personalizedPicks}
                reasonLabel={recommendationReason}
                savedIds={savedIds}
                auraLikedIds={auraLikedIds}
                onPlayVideo={handlePlayVideo}
                onToggleSave={handleToggleSave}
                onToggleAura={handleToggleAura}
              />

              {/* Recently Watched Shelf */}
              {recentlyWatched.length > 0 && (
                <section className="py-4">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-[#5EEAD4]" aria-hidden="true" />
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                      Watch Again
                    </h2>
                  </div>
                  <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                    {recentlyWatched.map((video) => (
                      <div key={`recent-${video.id}`} className="w-[270px] sm:w-[295px] shrink-0">
                        <VideoCard
                          video={video}
                          isSaved={savedIds.includes(video.id)}
                          isAuraLiked={auraLikedIds.includes(video.id)}
                          onPlay={handlePlayVideo}
                          onToggleSave={handleToggleSave}
                          onToggleAura={handleToggleAura}
                        />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Prioritized Category Shelves based on Mood & Interests */}
              {shelvesToRender.map((category) => {
                const shelfVideos = visibleVideos.filter((v) => v.category === category.id);
                return (
                  <VideoShelf
                    key={category.id}
                    category={category}
                    videos={shelfVideos}
                    savedIds={savedIds}
                    auraLikedIds={auraLikedIds}
                    onPlayVideo={handlePlayVideo}
                    onToggleSave={handleToggleSave}
                    onToggleAura={handleToggleAura}
                    onSelectCategory={(catId) => {
                      setSelectedCategory(catId);
                      browseRef.current?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  />
                );
              })}

              {/* Clean Toggle to Expand / Collapse All 13 Topics */}
              {orderedCategories.length > 5 && activeNav !== 'sections' && (
                <div className="pt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAllShelves((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#151823] hover:bg-[#1E2334] border border-[#C4B5FD]/30 text-sm font-semibold text-[#C4B5FD] hover:text-white transition-colors cursor-pointer"
                  >
                    {showAllShelves ? (
                      <>
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                        <span>Show Fewer Topics</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                        <span>Explore All {orderedCategories.length} Topics</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-white/[0.07] bg-[#0B0D14] py-8">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8D95A5]">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-sm bg-gradient-to-r from-[#5EEAD4] to-[#C4B5FD] bg-clip-text text-transparent">
              AuraStream
            </span>
            <span aria-hidden="true">·</span>
            <span>Curated, ad-safe kids learning &amp; discovery</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleGoHome}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('channels')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Channels
            </button>
            <button
              type="button"
              onClick={() => setIsParentModalOpen(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Parent Controls
            </button>
          </div>
        </div>
      </footer>

      {/* Cinema Video Player Modal */}
      <CinemaPlayerModal
        video={playingVideo}
        upNextVideos={upNextVideos}
        isSaved={playingVideo ? savedIds.includes(playingVideo.id) : false}
        isAuraLiked={playingVideo ? auraLikedIds.includes(playingVideo.id) : false}
        onClose={() => setPlayingVideo(null)}
        onSelectVideo={handlePlayVideo}
        onToggleSave={handleToggleSave}
        onToggleAura={handleToggleAura}
      />

      {/* Parent Controls Modal */}
      <ParentControlsModal
        isOpen={isParentModalOpen}
        onClose={() => setIsParentModalOpen(false)}
        ageFilter={ageFilter}
        onChangeAgeFilter={setAgeFilter}
        timerRemainingSec={timerRemainingSec}
        onSetTimerMinutes={handleSetTimerMinutes}
        allChannels={allChannels}
        disabledChannels={disabledChannels}
        onToggleChannel={handleToggleChannel}
        onResetAll={handleResetFilters}
      />

      {/* Friendly Screen-Time Break Overlay */}
      {isScreenBreakActive && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Screen break time"
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#0A0C12]/95 backdrop-blur-lg"
        >
          <div className="max-w-md w-full bg-[#151823] border border-[#C4B5FD]/25 rounded-3xl p-8 text-center">
            <ShieldCheck className="w-10 h-10 text-[#5EEAD4] mx-auto mb-4" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold text-white">
              Time for a Screen Break
            </h2>
            <p className="mt-3 text-sm text-[#A3AAB8] leading-relaxed">
              Your viewing timer finished! Stretch your arms, drink some water, or check on a plant
              outside.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsScreenBreakActive(false);
                  setIsParentModalOpen(true);
                }}
                className="px-6 py-2.5 rounded-full bg-[#5EEAD4] hover:bg-[#7CF2E0] text-[#0B1316] text-sm font-semibold transition-colors cursor-pointer"
              >
                Open Parent Controls
              </button>
              <button
                type="button"
                onClick={() => setIsScreenBreakActive(false)}
                className="px-5 py-2.5 rounded-full bg-[#1B1F2E] hover:bg-[#252B3E] border border-white/10 text-sm font-medium text-white transition-colors cursor-pointer"
              >
                Resume Watching
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
