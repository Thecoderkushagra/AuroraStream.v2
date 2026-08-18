import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { catalogService } from '@/services/catalogService';
import { type RecommendedVideoResponse, type EnrichedVideoResponse } from '@/types/video';
import { Billboard } from '@/components/Billboard';
import { VideoCard } from '@/components/VideoCard';
import { Badge } from '@/components/ui/Badge';
import { Sparkles, Flame, Film } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const HomePage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [recommendedVideos, setRecommendedVideos] = useState<RecommendedVideoResponse[]>([]);
  const [publicVideos, setPublicVideos] = useState<EnrichedVideoResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    const loadFeed = async () => {
      setIsLoading(true);
      try {
        if (isAuthenticated) {
          const recs = await catalogService.getHomeFeed(12);
          if (isMounted) {
            setRecommendedVideos(recs || []);
          }
        } else {
          const publicPage = await catalogService.getPublicCatalog(0, 12);
          if (isMounted) {
            setPublicVideos(publicPage?.content || []);
          }
        }
      } catch (err) {
        console.warn('Could not load feed data from backend:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadFeed();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  // Featured billboard item selection
  const featuredItem = isAuthenticated
    ? recommendedVideos[0]
    : publicVideos[0];

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Hero Billboard */}
      <Billboard
        id={featuredItem?.id || 'demo-featured'}
        title={featuredItem?.title || 'Aurora Next-Gen Distributed Stream Engine'}
        description={
          featuredItem?.description ||
          'Experience ultra-low latency adaptive bitrate streaming backed by FFmpeg chunking, Kafka real-time analytics, and 2-stage Elasticsearch decay recommendations.'
        }
        category={featuredItem?.category || 'Technology'}
        thumbnailUrl={featuredItem?.thumbnailUrl}
        channelName={featuredItem?.channel?.name || 'Aurora Architecture'}
        onWatch={(id) => navigate(`/watch/${id}`)}
      />

      {/* Main Video Catalog Rows */}
      {isLoading ? (
        /* Skeleton Grid Loader */
        <div className="flex flex-col gap-4">
          <div className="h-6 w-48 bg-[#18181b] rounded-lg animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="flex flex-col gap-3">
                <div className="aspect-video w-full bg-[#18181b] rounded-2xl animate-pulse" />
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#18181b] shrink-0 animate-pulse" />
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="h-4 bg-[#18181b] rounded w-5/6 animate-pulse" />
                    <div className="h-3 bg-[#18181b] rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : isAuthenticated ? (
        /* Authenticated Personalized Feed */
        <section className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Recommended For You
                </h2>
                <p className="text-xs text-[#71717a]">
                  Personalized ranking based on your playback tag affinity
                </p>
              </div>
            </div>
            <Badge variant="brand">2-Stage Engine</Badge>
          </div>

          {recommendedVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {recommendedVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  id={video.id}
                  title={video.title}
                  thumbnailUrl={video.thumbnailUrl}
                  durationSeconds={video.durationSeconds}
                  viewCount={video.viewCount}
                  channelName={video.channel?.name || 'Creator'}
                  channelAvatarUrl={video.channel?.avatarUrl}
                  channelId={video.channel?.id}
                  createdAt={video.createdAt}
                />
              ))}
            </div>
          ) : (
            <div className="bg-[#121215] border border-[#27272a] rounded-2xl p-12 text-center text-xs text-[#71717a]">
              No recommendations yet. Start watching videos to build your personal affinity profile!
            </div>
          )}
        </section>
      ) : (
        /* Guest / Public Releases */
        <section className="flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
                <Flame className="w-4 h-4 text-orange-400" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white tracking-tight">
                  Trending & Public Streams
                </h2>
                <p className="text-xs text-[#71717a]">
                  Sign in or register to unlock personalized feeds and creator studios
                </p>
              </div>
            </div>
            <Badge variant="default">Public Catalog</Badge>
          </div>

          {publicVideos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {publicVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  id={video.id}
                  title={video.title}
                  thumbnailUrl={video.thumbnailUrl}
                  durationSeconds={video.durationSeconds}
                  viewCount={video.viewCount}
                  channelName={video.channel?.name || 'Creator'}
                  channelAvatarUrl={video.channel?.avatarUrl}
                  channelId={video.channel?.id}
                  createdAt={video.createdAt}
                />
              ))}
            </div>
          ) : (
            <div className="bg-[#121215] border border-[#27272a] rounded-2xl p-12 flex flex-col items-center justify-center gap-3 text-center">
              <Film className="w-10 h-10 text-[#71717a]" />
              <span className="text-sm font-bold text-white">Catalog Engine Online</span>
              <p className="text-xs text-[#71717a] max-w-sm">
                No public videos uploaded yet. Sign in and open Creator Studio to upload your first stream!
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
