import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { searchService } from '@/services/searchService';
import { channelService } from '@/services/channelService';
import { type SearchResponse } from '@/types/search';
import { type ChannelProfile } from '@/types/channel';
import { VideoCard } from '@/components/VideoCard';
import { Button } from '@/components/ui/Button';
import { analytics } from '@/services/analytics';
import {
  Search,
  X,
  Users,
  Video,
  Loader2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

type SearchTab = 'videos' | 'channels';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const urlQuery = searchParams.get('q') || '';
  const urlTab = (searchParams.get('type') as SearchTab) || 'videos';
  const urlCategory = searchParams.get('category') || '';

  const [searchInput, setSearchInput] = useState<string>(urlQuery);
  const [activeTab, setActiveTab] = useState<SearchTab>(urlTab === 'channels' ? 'channels' : 'videos');
  const [selectedCategory, setSelectedCategory] = useState<string>(urlCategory);

  const [videoResults, setVideoResults] = useState<SearchResponse | null>(null);
  const [channelResults, setChannelResults] = useState<ChannelProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Sync input if URL query changes externally
  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  // Sync activeTab if URL type changes
  useEffect(() => {
    if (urlTab === 'channels' || urlTab === 'videos') {
      setActiveTab(urlTab);
    }
  }, [urlTab]);

  // Update URL params
  const updateUrlParams = useCallback(
    (newQuery: string, newTab: SearchTab, newCategory?: string) => {
      const params = new URLSearchParams();
      if (newQuery.trim()) params.set('q', newQuery.trim());
      if (newTab !== 'videos') params.set('type', newTab);
      if (newCategory) params.set('category', newCategory);
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  // Perform search based on active tab and query
  useEffect(() => {
    let isMounted = true;

    if (!urlQuery.trim()) {
      setVideoResults(null);
      setChannelResults([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    if (activeTab === 'videos') {
      searchService
        .search(urlQuery.trim(), selectedCategory || undefined, undefined, 0, 24)
        .then((res) => {
          if (isMounted) {
            setVideoResults(res);
            analytics.trackSearch(urlQuery.trim(), res.totalHits);
          }
        })
        .catch((err) => {
          console.error('Video search failed:', err);
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });
    } else {
      channelService
        .searchChannels(urlQuery.trim())
        .then((res) => {
          if (isMounted) {
            setChannelResults(res);
            analytics.trackSearch(urlQuery.trim(), res.length);
          }
        })
        .catch((err) => {
          console.error('Channel search failed:', err);
        })
        .finally(() => {
          if (isMounted) setIsLoading(false);
        });
    }

    return () => {
      isMounted = false;
    };
  }, [urlQuery, activeTab, selectedCategory]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchInput(val);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrlParams(searchInput, activeTab, selectedCategory);
  };

  const handleClear = () => {
    setSearchInput('');
    updateUrlParams('', activeTab, undefined);
  };

  const handleTabChange = (tab: SearchTab) => {
    setActiveTab(tab);
    setSelectedCategory('');
    updateUrlParams(searchInput, tab, undefined);
  };

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    updateUrlParams(searchInput, activeTab, category || undefined);
  };

  const categories = videoResults?.categoryFacets
    ? Object.keys(videoResults.categoryFacets)
    : [];

  const formatSubscribers = (count: number): string => {
    if (!count) return '0';
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toLocaleString();
  };

  const bannerGradients = [
    'from-indigo-600 via-purple-600 to-pink-500',
    'from-blue-600 via-teal-500 to-emerald-500',
    'from-amber-600 via-orange-600 to-red-600',
    'from-fuchsia-600 via-rose-600 to-orange-500',
  ];

  return (
    <div className="flex flex-col gap-8 pb-20 max-w-7xl mx-auto w-full">
      {/* 1. Header & Context */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Search</h1>
        <p className="text-sm text-[#71717a]">
          Find your favorite videos or creator channels.
        </p>
      </div>

      {/* 2. Search Input Bar */}
      <form onSubmit={handleSearchSubmit} className="relative w-full">
        <div className="relative flex items-center">
          <Search className="w-5 h-5 text-[#71717a] absolute left-4 pointer-events-none" />
          <input
            type="text"
            value={searchInput}
            onChange={handleInputChange}
            placeholder={
              activeTab === 'videos'
                ? 'Search for videos...'
                : 'Search for channels or creators...'
            }
            className="w-full bg-[#0d0d10] border border-[#27272a] rounded-2xl pl-12 pr-12 py-3.5 text-sm text-white placeholder-[#71717a] focus:outline-none focus:border-[#2563eb] transition-all shadow-inner"
          />
          {searchInput && (
            <button
              type="button"
              onClick={handleClear}
              className="absolute right-4 p-1 rounded-full text-[#71717a] hover:text-white hover:bg-[#27272a] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* 3. Dual Filter Tabs (Exact 2 Filters) */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => handleTabChange('videos')}
          className={`px-5 py-2 rounded-full text-xs font-semibold select-none transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'videos'
              ? 'bg-[#2563eb] text-white shadow-md shadow-blue-500/20'
              : 'bg-[#18181b] border border-[#27272a] text-[#a1a1aa] hover:text-white hover:bg-[#27272a]'
          }`}
        >
          <Video className="w-3.5 h-3.5" />
          <span>Videos</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('channels')}
          className={`px-5 py-2 rounded-full text-xs font-semibold select-none transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'channels'
              ? 'bg-[#2563eb] text-white shadow-md shadow-blue-500/20'
              : 'bg-[#18181b] border border-[#27272a] text-[#a1a1aa] hover:text-white hover:bg-[#27272a]'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>Channels / Accounts</span>
        </button>
      </div>

      {/* 4. Category Facets Filter (When Videos tab is active and query exists) */}
      {activeTab === 'videos' && urlQuery && categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => handleCategorySelect('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              !selectedCategory
                ? 'bg-white text-black shadow-md'
                : 'bg-[#18181b] border border-[#27272a] text-[#d4d4d8] hover:text-white hover:bg-[#27272a]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-white text-black shadow-md'
                  : 'bg-[#18181b] border border-[#27272a] text-[#d4d4d8] hover:text-white hover:bg-[#27272a]'
              }`}
            >
              <span>{cat}</span>
              <span className="text-[10px] opacity-70">
                ({videoResults?.categoryFacets[cat]})
              </span>
            </button>
          ))}
        </div>
      )}

      {/* 5. Content / State Views */}
      {!urlQuery.trim() ? (
        /* Empty / Initial State */
        <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 flex flex-col items-center justify-center text-center shadow-xl">
          <div className="w-14 h-14 rounded-full bg-[#18181b] border border-[#27272a] flex items-center justify-center text-[#71717a] mx-auto mb-3 shadow-inner">
            <Search className="w-6 h-6" />
          </div>
          <h2 className="font-bold text-white text-lg">Start typing to search</h2>
          <p className="text-xs text-[#71717a] max-w-sm text-center mt-1 leading-relaxed">
            Enter a keyword above to discover videos and creator channels on AuroraStream.
          </p>
        </div>
      ) : isLoading ? (
        /* Loading State */
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
        </div>
      ) : activeTab === 'videos' ? (
        /* Videos Results Tab */
        videoResults && videoResults.videos.length > 0 ? (
          <div className="flex flex-col gap-4">
            <span className="text-xs text-[#71717a]">
              Found {videoResults.totalHits} videos matching "{urlQuery}"
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {videoResults.videos.map((video) => (
                <VideoCard
                  key={video.id}
                  id={video.id}
                  title={video.title}
                  thumbnailUrl={video.thumbnailUrl}
                  durationSeconds={video.durationSeconds}
                  viewCount={video.viewCount}
                  channelName={video.channelName || 'Creator'}
                  channelId={video.channelId}
                  createdAt={video.createdAt}
                />
              ))}
            </div>
          </div>
        ) : (
          /* No Video Results */
          <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-3 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center text-[#71717a]">
              <Video className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white">No Matching Videos Found</h2>
            <p className="text-xs text-[#71717a] max-w-md">
              No streams found matching "{urlQuery}". Try different keywords or switch to the Channels / Accounts tab.
            </p>
          </div>
        )
      ) : (
        /* Channels / Accounts Results Tab */
        channelResults.length > 0 ? (
          <div className="flex flex-col gap-4">
            <span className="text-xs text-[#71717a]">
              Found {channelResults.length} creators matching "{urlQuery}"
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {channelResults.map((channel, idx) => {
                const gradient = bannerGradients[idx % bannerGradients.length];
                return (
                  <div
                    key={channel.id}
                    onClick={() => navigate(`/channel/${channel.id}`)}
                    className="bg-[#121215] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl hover:border-[#3f3f46] hover:shadow-2xl transition-all duration-300 cursor-pointer flex flex-col group"
                  >
                    {/* Banner */}
                    <div className="relative h-24 w-full overflow-hidden bg-[#18181b]">
                      {channel.bannerUrl ? (
                        <img
                          src={channel.bannerUrl}
                          alt={channel.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-r ${gradient} opacity-90`} />
                      )}
                    </div>

                    {/* Content */}
                    <div className="p-5 pt-0 flex flex-col flex-1 relative">
                      <div className="flex items-start justify-between">
                        {/* Overlapping Avatar */}
                        <div className="w-16 h-16 rounded-full border-4 border-[#121215] bg-[#1a1b24] -mt-8 mb-3 overflow-hidden shrink-0 shadow-lg flex items-center justify-center text-white text-lg font-bold">
                          {channel.avatarUrl ? (
                            <img
                              src={channel.avatarUrl}
                              alt={channel.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className={`w-full h-full bg-gradient-to-tr ${gradient} flex items-center justify-center`}>
                              {channel.name.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                        </div>

                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/channel/${channel.id}`);
                          }}
                          className="mt-2 text-xs font-bold gap-1.5"
                        >
                          <span>View Channel</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Button>
                      </div>

                      {/* Info */}
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-base font-bold text-white tracking-tight group-hover:text-sky-400 transition-colors">
                          {channel.name}
                        </h3>
                        <CheckCircle2 className="w-4 h-4 text-sky-400 fill-sky-400/20 shrink-0" />
                      </div>
                      <span className="text-xs text-sky-400 font-mono -mt-0.5 mb-1.5">
                        @{channel.handle}
                      </span>

                      <p className="text-xs text-[#a1a1aa] line-clamp-2 leading-relaxed mb-4 flex-1">
                        {channel.description || 'Creator on AuroraStream.'}
                      </p>

                      <div className="flex items-center gap-4 pt-3 border-t border-[#27272a]/60 text-xs text-[#a1a1aa]">
                        <div className="flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-sky-400" />
                          <span className="font-bold text-white">
                            {formatSubscribers(channel.subscriberCount)}
                          </span>
                          <span className="text-[#71717a]">followers</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* No Channel Results */
          <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-3 shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center text-[#71717a]">
              <Users className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-white">No Matching Channels Found</h2>
            <p className="text-xs text-[#71717a] max-w-md">
              No creator channels found matching "{urlQuery}". Check the handle or spelling and try again.
            </p>
          </div>
        )
      )}
    </div>
  );
};
