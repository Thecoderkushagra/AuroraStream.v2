import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { catalogService } from '@/services/catalogService';
import { channelService } from '@/services/channelService';
import { type EnrichedVideoResponse } from '@/types/video';
import { type ChannelProfile } from '@/types/channel';
import { VideoCard } from '@/components/VideoCard';
import { Compass, Flame, Sparkles, Users, Loader2, Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const CATEGORIES = [
  'All',
  'Gaming',
  'Music',
  'Technology',
  'Education',
  'Entertainment',
  'Science',
  'Sports',
];

export const ExplorePage: React.FC = () => {
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [videos, setVideos] = useState<EnrichedVideoResponse[]>([]);
  const [creators, setCreators] = useState<ChannelProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    Promise.all([
      catalogService.getPublicCatalog(0, 40, selectedCategory),
      channelService.getRecommendedChannels().catch(() => []),
    ])
      .then(([catalogPage, creatorsData]) => {
        if (isMounted) {
          setVideos(catalogPage.content || []);
          setCreators(creatorsData || []);
        }
      })
      .catch((err) => {
        console.error('Failed to load explore data:', err);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedCategory]);

  const featuredVideo = videos.length > 0 ? videos[0] : null;

  return (
    <div className="flex flex-col gap-10 pb-20">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center shadow-lg">
            <Flame className="w-6 h-6 text-orange-400" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Explore & Trending</h1>
            <p className="text-xs text-[#a1a1aa] mt-0.5">
              Discover top videos, viral creators, and curated categories
            </p>
          </div>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((category) => {
          const isSelected = selectedCategory.toLowerCase() === category.toLowerCase();
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all duration-200 cursor-pointer shrink-0 ${
                isSelected
                  ? 'bg-white text-black shadow-lg shadow-white/10 scale-105'
                  : 'bg-[#121215] text-[#a1a1aa] border border-[#27272a] hover:text-white hover:border-[#3f3f46]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Featured Video Spotlight (if available) */}
      {featuredVideo && !isLoading && (
        <div
          onClick={() => navigate(`/watch/${featuredVideo.id}`)}
          className="relative w-full h-72 sm:h-80 md:h-96 rounded-3xl overflow-hidden border border-[#27272a] shadow-2xl group cursor-pointer"
        >
          {featuredVideo.thumbnailUrl ? (
            <img
              src={featuredVideo.thumbnailUrl}
              alt={featuredVideo.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-900 via-indigo-900 to-purple-950 flex items-center justify-center">
              <Sparkles className="w-20 h-20 text-white/20" />
            </div>
          )}

          {/* Dark Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent p-6 sm:p-8 flex flex-col justify-end">
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full bg-orange-500 text-black text-[11px] font-black uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 fill-black" />
                Featured Stream
              </span>
              <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] font-bold">
                {featuredVideo.category}
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight line-clamp-2 max-w-2xl group-hover:text-sky-300 transition-colors">
              {featuredVideo.title}
            </h2>

            <div className="flex items-center gap-4 mt-3">
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/channel/${featuredVideo.channel.id}`);
                }}
                className="flex items-center gap-2.5 group/author hover:underline"
              >
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold overflow-hidden border border-white/20">
                  {featuredVideo.channel.avatarUrl ? (
                    <img
                      src={featuredVideo.channel.avatarUrl}
                      alt={featuredVideo.channel.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    featuredVideo.channel.name.substring(0, 2).toUpperCase()
                  )}
                </div>
                <span className="text-xs font-bold text-white">
                  {featuredVideo.channel.name}
                </span>
              </div>

              <span className="text-xs text-[#a1a1aa]">
                {(featuredVideo.viewCount || 0).toLocaleString()} views
              </span>

              <Button
                variant="brand"
                size="sm"
                className="ml-auto gap-2 font-bold px-5 shadow-lg"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Watch Now</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Featured Creators Section */}
      {creators.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-sky-400" />
              <h2 className="text-xl font-extrabold text-white tracking-tight">Popular Creators</h2>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/subscriptions')}
              className="text-xs text-sky-400 hover:text-sky-300"
            >
              View Following
            </Button>
          </div>

          <div className="flex items-center gap-4 overflow-x-auto pb-3 scrollbar-none">
            {creators.map((creator) => (
              <div
                key={creator.id}
                onClick={() => navigate(`/channel/${creator.id}`)}
                className="flex flex-col items-center gap-2.5 p-4 rounded-3xl bg-[#121215] border border-[#27272a] hover:border-[#3f3f46] hover:bg-[#18181e] transition-all cursor-pointer shrink-0 w-36 text-center group shadow-md"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 border-2 border-[#27272a] group-hover:border-sky-400 flex items-center justify-center text-white text-lg font-bold overflow-hidden shadow-lg transition-all">
                  {creator.avatarUrl ? (
                    <img
                      src={creator.avatarUrl}
                      alt={creator.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    creator.name.substring(0, 2).toUpperCase()
                  )}
                </div>
                <div className="flex flex-col w-full min-w-0">
                  <span className="text-xs font-bold text-white truncate group-hover:text-sky-400 transition-colors">
                    {creator.name}
                  </span>
                  <span className="text-[11px] text-[#71717a] font-medium">
                    {creator.subscriberCount.toLocaleString()} followers
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Videos Catalog Grid */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">
            {selectedCategory === 'All' ? 'Trending Streams' : `${selectedCategory} Streams`}
          </h2>
          <span className="text-xs text-[#71717a] font-medium">{videos.length} videos</span>
        </div>

        {isLoading ? (
          <div className="flex h-64 w-full items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
          </div>
        ) : videos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                id={video.id}
                title={video.title}
                thumbnailUrl={video.thumbnailUrl}
                durationSeconds={video.durationSeconds}
                viewCount={video.viewCount}
                channelName={video.channel.name}
                channelAvatarUrl={video.channel.avatarUrl}
                channelId={video.channel.id}
                createdAt={video.createdAt}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-3 shadow-xl">
            <Compass className="w-12 h-12 text-[#71717a]" />
            <h3 className="text-base font-bold text-white">No Streams in {selectedCategory}</h3>
            <p className="text-xs text-[#71717a] max-w-sm">
              There are no videos uploaded under this category yet. Select another category or check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
