import { Play } from "lucide-react";

interface MediaGridProps {
  images?: string[] | null;
  videos?: string[] | null;
}

export function MediaGrid({ images, videos }: MediaGridProps) {
  const allMedia = [
    ...(images || []).map(url => ({ url, type: 'image' as const })),
    ...(videos || []).map(url => ({ url, type: 'video' as const }))
  ];

  if (allMedia.length === 0) return null;

  const getGridClasses = () => {
    switch (allMedia.length) {
      case 1: return "grid-cols-1";
      case 2: return "grid-cols-2";
      case 3: return "grid-cols-2";
      case 4: return "grid-cols-2";
      default: return "grid-cols-2";
    }
  };

  const getItemClasses = (index: number, total: number) => {
    if (total === 1) return "aspect-video";
    if (total === 2) return "aspect-square";
    if (total === 3) {
      if (index === 0) return "row-span-2 aspect-[2/3]";
      return "aspect-square";
    }
    if (total >= 4) return "aspect-square";
    return "aspect-square";
  };

  return (
    <div className={`grid ${getGridClasses()} gap-0.5 rounded-xl overflow-hidden`}>
      {allMedia.slice(0, 4).map((media, idx) => {
        const isMoreThanFour = allMedia.length > 4 && idx === 3;

        return (
          <div
            key={idx}
            className={`relative ${getItemClasses(idx, allMedia.length)} overflow-hidden bg-muted`}
          >
            {media.type === 'video' ? (
              <div className="relative w-full h-full group">
                <video
                  src={media.url}
                  className="w-full h-full object-cover"
                  controls
                  playsInline
                  preload="metadata"
                />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                  <div className="h-12 w-12 rounded-full bg-white/90 flex items-center justify-center">
                    <Play className="h-6 w-6 text-black fill-black ml-0.5" />
                  </div>
                </div>
              </div>
            ) : (
              <img
                src={media.url}
                alt={`Media ${idx + 1}`}
                className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                loading="lazy"
              />
            )}
            {isMoreThanFour && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <span className="text-white text-xl font-semibold">+{allMedia.length - 4}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
