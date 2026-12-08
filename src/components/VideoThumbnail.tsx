import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { getThumbnailUrl } from '../data/videos';

interface VideoThumbnailProps {
  youtubeId: string;
  title: string;
  accentHex?: string;
  customThumbnailUrl?: string;
  className?: string;
}

export function VideoThumbnail({
  youtubeId,
  title,
  accentHex = '#F5D56B',
  customThumbnailUrl,
  className = '',
}: VideoThumbnailProps) {
  const [hasError, setHasError] = useState(false);

  const srcUrl = customThumbnailUrl || getThumbnailUrl(youtubeId);

  useEffect(() => {
    setHasError(false);
  }, [srcUrl]);

  if (hasError || !srcUrl) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center p-4 text-center ${className}`}
        style={{
          background: `radial-gradient(circle at 30% 25%, ${accentHex}33, #151821 70%)`,
        }}
      >
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center mb-2 border border-white/15"
          style={{ backgroundColor: `${accentHex}22` }}
        >
          <Play className="w-5 h-5 fill-current" style={{ color: accentHex }} aria-hidden="true" />
        </div>
        <span className="text-xs font-medium text-white/85 line-clamp-2 max-w-[180px]">
          {title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={srcUrl}
      alt={title}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
