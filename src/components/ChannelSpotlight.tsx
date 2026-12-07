import { ArrowLeft, Tv } from 'lucide-react';
import { VideoItem } from '../data/videos';

interface ChannelSpotlightProps {
  videos: VideoItem[];
  selectedChannel: string | null;
  onSelectChannel: (channel: string | null) => void;
  onBackHome: () => void;
}

const CHANNEL_DESCRIPTIONS: Record<string, string> = {
  'Peekaboo Kidz': 'Home of Dr. Binocs — animated science, space, earth mysteries, and curiosity.',
  'SciShow Kids': 'Backyard experiments, astronauts, plant growth, and everyday wonders.',
  'Nat Geo Kids': 'Ocean exploration, wild animals, and National Geographic adventures.',
  'Cosmic Kids Yoga': 'Story-based yoga, Zen Den mindfulness, and calming movement.',
  'Danny Go!': 'High-energy brain breaks, animal dances, and active indoor play.',
  'PE Bowman': 'Interactive video-game fitness quests and coordination challenges.',
  'Crash Course Kids': 'STEM engineering, space science, and problem solving.',
  'Art for Kids Hub': 'Easy step-by-step drawing lessons for young artists.',
  Google: 'Google Labs & Teachable Machine AI experiments made approachable for kids.',
  'Google for Developers': 'Quick, Draw! and creative AI demonstrations from Google.',
  CodeAI: 'Code.org interactive series explaining machine learning, vision, and neural nets.',
  '123 Easy Paper Crafts DIY': 'Simple origami animals and paper builds anyone can fold.',
  'KIDS crafts': 'Jumping paper frogs, boats, and flapping origami toys for kids.',
  'Origami 4ik': '3D paper flowers and creative folded craft projects.',
  'Art of Fold': 'Playful folded paper puppets and geometric craft tutorials.',
  'Cute Easy Drawings': 'Beginner-friendly step-by-step cute animal drawings.',
  'How To Draw Simple': 'Easy dinosaur and creature sketching lessons for kids.',
  'Gimo Draws': 'Relaxed kawaii character drawing tutorials step by step.',
  'Cartooning Club How to Draw': 'Classic cartoon sketching and shading classes.',
  'Minecraft Education': 'Official creative, STEM, and coding worlds in Minecraft.',
  stampylonghead: 'Wholesome, joyful family-friendly Minecraft world adventures.',
  'Coders Studio': 'Minecraft Voyage Aquatic Hour of Code ocean puzzles.',
  Rizzial: 'Cozy, peaceful Minecraft house and village building tutorials.',
  'NextGen STEM Learners': 'Beginner block-coding and game design lessons for kids.',
  StorylineOnline: 'Beloved picture books read aloud by actors with rich illustrations.',
  'Vooks - Stories and Read Alouds for Kids': 'Gentle animated storybooks that build reading joy and calm.',
};

export function ChannelSpotlight({
  videos,
  selectedChannel,
  onSelectChannel,
  onBackHome,
}: ChannelSpotlightProps) {
  const channelCounts = videos.reduce<Record<string, number>>((acc, video) => {
    acc[video.channel] = (acc[video.channel] || 0) + 1;
    return acc;
  }, {});

  const channels = Object.keys(channelCounts).sort(
    (a, b) => channelCounts[b] - channelCounts[a]
  );

  return (
    <section className="py-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#181C2B] hover:bg-[#5EEAD4] text-[#5EEAD4] hover:text-[#0B1316] border border-[#5EEAD4]/35 text-xs font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Trusted Kids Channels
            </h2>
            <p className="mt-0.5 text-sm text-[#9CA3B4]">
              Tap any channel below to watch only their videos.
            </p>
          </div>
        </div>

        {selectedChannel && (
          <button
            type="button"
            onClick={() => onSelectChannel(null)}
            className="px-4 py-2 rounded-full bg-[#C4B5FD] text-[#0B1316] text-xs font-semibold transition-colors cursor-pointer"
          >
            Show All Channels
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {channels.map((channel) => {
          const isSelected = selectedChannel === channel;
          const desc =
            CHANNEL_DESCRIPTIONS[channel] ??
            'Curated family-friendly learning and discovery videos.';
          return (
            <button
              key={channel}
              type="button"
              onClick={() => onSelectChannel(isSelected ? null : channel)}
              className={`p-5 rounded-2xl border text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'bg-[#1D2234] border-[#5EEAD4]'
                  : 'bg-[#151823] border-white/[0.08] hover:border-[#C4B5FD]/40'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <Tv
                    className={`w-4 h-4 ${isSelected ? 'text-[#5EEAD4]' : 'text-[#C4B5FD]'}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-[#9CA3B4] tabular-nums">
                    {channelCounts[channel]} videos
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-white">{channel}</h3>
                <p className="mt-1.5 text-xs text-[#9CA3B4] leading-relaxed line-clamp-2">
                  {desc}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#5EEAD4]">
                {isSelected ? 'Selected — Showing Below' : 'See Videos →'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
