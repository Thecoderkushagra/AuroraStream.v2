import React from 'react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Play, Bookmark, Info, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface BillboardProps {
  id?: string;
  title?: string;
  description?: string;
  category?: string;
  thumbnailUrl?: string;
  channelName?: string;
  onWatch?: (id: string) => void;
  onAddToList?: (id: string) => void;
}

export const Billboard: React.FC<BillboardProps> = ({
  id = 'hero-featured',
  title = 'Aurora Next-Gen Distributed Stream Engine',
  description = 'Experience ultra-low latency adaptive bitrate streaming backed by FFmpeg chunking, Kafka real-time event analytics, and 2-stage Elasticsearch decay recommendations.',
  category = 'Technology',
  thumbnailUrl,
  channelName = 'Aurora Core Architecture',
  onWatch,
  onAddToList,
}) => {
  const navigate = useNavigate();

  const handleWatchClick = () => {
    if (onWatch && id) {
      onWatch(id);
    } else {
      navigate(`/watch/${id}`);
    }
  };

  return (
    <div className="relative w-full h-[460px] md:h-[500px] rounded-3xl overflow-hidden border border-[#27272a]/60 shadow-2xl flex flex-col justify-end p-8 md:p-12 mb-8 select-none group">
      {/* Background Image / Ambient Backdrop */}
      {thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt={title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 pointer-events-none"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-tr from-[#09090b] via-[#121215] to-[#1c1d24]">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none animate-pulse" />
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none" />
        </div>
      )}

      {/* Multi-Stop Cinematic Vignette Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/80 to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#09090b] via-[#09090b]/60 to-transparent pointer-events-none" />

      {/* Content Container */}
      <div className="relative z-10 max-w-3xl flex flex-col gap-4">
        <div className="flex items-center gap-2.5">
          <Badge variant="brand" className="gap-1.5 py-1 px-3">
            <Sparkles className="w-3.5 h-3.5 text-[#00d4ff]" />
            <span>Featured Stream</span>
          </Badge>
          {category && <Badge variant="default">{category}</Badge>}
          {channelName && <span className="text-xs text-[#a1a1aa] font-medium">• {channelName}</span>}
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight line-clamp-2">
          {title}
        </h1>

        <p className="text-sm md:text-base text-[#d4d4d8] leading-relaxed line-clamp-2 max-w-2xl font-normal">
          {description}
        </p>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            variant="primary"
            size="lg"
            onClick={handleWatchClick}
            className="gap-2.5 px-6 shadow-xl shadow-white/10"
          >
            <Play className="w-4 h-4 fill-black text-black" />
            <span>Watch Now</span>
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={() => onAddToList && onAddToList(id)}
            className="gap-2 bg-[#18181b]/70 backdrop-blur-sm hover:bg-[#27272a]"
          >
            <Bookmark className="w-4 h-4 text-[#d4d4d8]" />
            <span>Add to My List</span>
          </Button>

          <Button
            variant="ghost"
            size="lg"
            onClick={() => navigate('/explore')}
            className="gap-2 bg-[#18181b]/70 backdrop-blur-sm hover:bg-[#27272a]"
          >
            <Info className="w-4 h-4 text-[#71717a]" />
            <span>More Info</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
