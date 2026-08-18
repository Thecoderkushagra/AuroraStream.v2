import React from 'react';
import { Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export interface VideoCardProps {
  id: string;
  title: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  viewCount: number;
  channelName: string;
  channelAvatarUrl?: string;
  channelId?: string;
  createdAt?: string;
  onSelect?: (id: string) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  id,
  title,
  thumbnailUrl,
  durationSeconds,
  viewCount,
  channelName,
  channelAvatarUrl,
  channelId,
  createdAt,
  onSelect,
}) => {
  const navigate = useNavigate();

  const formatDuration = (seconds: number): string => {
    if (!seconds || seconds <= 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views: number): string => {
    if (!views) return '0 views';
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K views`;
    return `${views} views`;
  };

  const handleClick = () => {
    if (onSelect) {
      onSelect(id);
    } else {
      navigate(`/watch/${id}`);
    }
  };

  const handleChannelClick = (e: React.MouseEvent) => {
    if (channelId) {
      e.stopPropagation();
      navigate(`/channel/${channelId}`);
    }
  };

  return (
    <div
      onClick={handleClick}
      className="flex flex-col gap-3 group cursor-pointer select-none"
    >
      {/* Thumbnail Aspect Box */}
      <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#121215] border border-[#27272a] group-hover:border-[#3f3f46] transition-all">
        {thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-[#121215] to-[#1e1e24]">
            <Play className="w-8 h-8 text-[#71717a] group-hover:text-white group-hover:scale-110 transition-all" />
          </div>
        )}

        {/* Play overlay hover indicator */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="w-11 h-11 rounded-full bg-white/90 text-black flex items-center justify-center shadow-lg">
            <Play className="w-5 h-5 fill-black ml-0.5" />
          </div>
        </div>

        {/* Duration Badge */}
        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm text-[11px] font-bold text-white tracking-wider">
          {formatDuration(durationSeconds)}
        </div>
      </div>

      {/* Video Details */}
      <div className="flex gap-3 px-0.5">
        {/* Channel Avatar */}
        <div
          onClick={handleChannelClick}
          className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-[11px] font-bold text-white shrink-0 border border-[#27272a] overflow-hidden hover:ring-2 hover:ring-sky-400 transition-all"
        >
          {channelAvatarUrl ? (
            <img
              src={channelAvatarUrl}
              alt={channelName}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : (
            channelName.substring(0, 2).toUpperCase()
          )}
        </div>

        <div className="flex flex-col min-w-0">
          <h4 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-sky-400 transition-colors">
            {title}
          </h4>
          <span
            onClick={handleChannelClick}
            className="text-xs text-[#a1a1aa] mt-1 truncate hover:text-white hover:underline transition-colors"
          >
            {channelName}
          </span>
          <div className="flex items-center gap-1.5 text-[11px] text-[#71717a] mt-0.5">
            <span>{formatViews(viewCount)}</span>
            {createdAt && (
              <>
                <span>•</span>
                <span>{new Date(createdAt).toLocaleDateString()}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
