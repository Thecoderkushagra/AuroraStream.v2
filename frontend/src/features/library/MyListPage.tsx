import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { engagementService } from '@/services/engagementService';
import { type EnrichedMyListResponse } from '@/types/engagement';
import { Badge } from '@/components/ui/Badge';
import { Bookmark, Play, Trash2, Loader2 } from 'lucide-react';
import { toastSuccess, toastError } from '@/utils/toast';

export const MyListPage: React.FC = () => {
  const navigate = useNavigate();
  const [listItems, setListItems] = useState<EnrichedMyListResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    engagementService
      .getMyList(0, 50)
      .then((page) => {
        if (isMounted && page?.content) {
          setListItems(page.content);
        }
      })
      .catch((err) => {
        console.error('Failed to load My List:', err);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRemove = async (e: React.MouseEvent, videoId: string) => {
    e.stopPropagation();
    try {
      await engagementService.toggleMyList(videoId);
      setListItems((prev) => prev.filter((item) => item.videoId !== videoId));
      toastSuccess('Removed from My List');
    } catch (err) {
      console.error('Failed to remove from list:', err);
      toastError('Failed to remove from My List');
    }
  };

  const formatDuration = (seconds: number): string => {
    if (!seconds || seconds <= 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">My Saved List</h1>
            <p className="text-xs text-[#71717a]">
              {listItems.length} bookmarked stream{listItems.length === 1 ? '' : 's'} saved for later
            </p>
          </div>
        </div>
        <Badge variant="brand">Engagement Service :8083</Badge>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
        </div>
      ) : listItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {listItems.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/watch/${item.videoId}`)}
              className="flex flex-col gap-3 group cursor-pointer select-none relative"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-[#121215] border border-[#27272a] group-hover:border-[#3f3f46] transition-all">
                {item.video?.thumbnailUrl ? (
                  <img
                    src={item.video.thumbnailUrl}
                    alt={item.video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-[#121215] to-[#1e1e24]">
                    <Play className="w-8 h-8 text-[#71717a]" />
                  </div>
                )}

                {/* Duration Badge */}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm text-[11px] font-bold text-white">
                  {formatDuration(item.video?.durationSeconds || 0)}
                </div>

                {/* Remove Quick Button */}
                <button
                  onClick={(e) => handleRemove(e, item.videoId)}
                  className="absolute top-2 right-2 p-1.5 rounded-xl bg-black/80 hover:bg-red-950/90 text-[#a1a1aa] hover:text-red-400 border border-[#27272a] opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                  title="Remove from saved list"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Details */}
              <div className="flex flex-col min-w-0 px-0.5">
                <h4 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-sky-400 transition-colors">
                  {item.video?.title || 'Untitled Stream'}
                </h4>
                <span className="text-xs text-[#a1a1aa] mt-1 truncate">
                  {item.video?.channelName || 'Creator'}
                </span>
                <span className="text-[11px] text-[#71717a] mt-0.5">
                  Saved on {new Date(item.addedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-3">
          <Bookmark className="w-10 h-10 text-[#71717a]" />
          <h2 className="text-lg font-bold text-white">Your Saved List is Empty</h2>
          <p className="text-xs text-[#a1a1aa] max-w-md">
            Click &quot;Add to My List&quot; on any stream to bookmark it here for later viewing.
          </p>
        </div>
      )}
    </div>
  );
};
