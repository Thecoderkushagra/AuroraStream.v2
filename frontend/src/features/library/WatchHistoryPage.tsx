import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { engagementService } from '@/services/engagementService';
import { type EnrichedWatchHistoryResponse } from '@/types/engagement';
import { Badge } from '@/components/ui/Badge';
import { History, Play, CheckCircle2, Loader2, Film } from 'lucide-react';

export const WatchHistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [historyItems, setHistoryItems] = useState<EnrichedWatchHistoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    engagementService
      .getWatchHistory(0, 50)
      .then((page) => {
        if (isMounted && page?.content) {
          setHistoryItems(page.content);
        }
      })
      .catch((err) => {
        console.error('Failed to load watch history:', err);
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
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
            <History className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Watch History</h1>
            <p className="text-xs text-[#71717a]">Your past streams and resume progress markers</p>
          </div>
        </div>
        <Badge variant="brand">Engagement Service :8083</Badge>
      </div>

      {/* History Grid */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
        </div>
      ) : historyItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {historyItems.map((item) => {
            const progress = item.durationSeconds > 0
              ? Math.min(100, (item.lastPositionSeconds / item.durationSeconds) * 100)
              : 0;

            return (
              <div
                key={item.id}
                onClick={() => navigate(`/watch/${item.videoId}`)}
                className="flex flex-col gap-3 group cursor-pointer select-none"
              >
                {/* Thumbnail with Resume Bar */}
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
                  <div className="absolute bottom-3 right-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-sm text-[11px] font-bold text-white">
                    {formatDuration(item.durationSeconds)}
                  </div>

                  {/* Completed Badge */}
                  {item.completed && (
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-emerald-950/80 border border-emerald-800 text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Watched</span>
                    </div>
                  )}

                  {/* Resume Progress Bar Overlay */}
                  <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-neutral-800">
                    <div
                      className="h-full bg-red-600 transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-col min-w-0 px-0.5">
                  <h4 className="text-sm font-bold text-white leading-snug line-clamp-2 group-hover:text-sky-400 transition-colors">
                    {item.video?.title || 'Untitled Stream'}
                  </h4>
                  <span className="text-xs text-[#a1a1aa] mt-1 truncate">
                    {item.video?.channelName || 'Creator'}
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px] text-[#71717a] mt-0.5">
                    <span>{formatDuration(item.lastPositionSeconds)} watched</span>
                    <span>•</span>
                    <span>{new Date(item.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-3">
          <Film className="w-10 h-10 text-[#71717a]" />
          <h2 className="text-lg font-bold text-white">No Watch History Yet</h2>
          <p className="text-xs text-[#a1a1aa] max-w-md">
            Videos you watch on AuroraStream will automatically track resume markers and appear here.
          </p>
        </div>
      )}
    </div>
  );
};
