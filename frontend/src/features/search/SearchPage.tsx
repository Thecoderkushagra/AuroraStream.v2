import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchService } from '@/services/searchService';
import { type SearchResponse } from '@/types/search';
import { VideoCard } from '@/components/VideoCard';
import { Badge } from '@/components/ui/Badge';
import { analytics } from '@/services/analytics';
import { Search, Filter, Loader2 } from 'lucide-react';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const selectedCategory = searchParams.get('category') || '';

  const [searchResult, setSearchResult] = useState<SearchResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);

    const performSearch = async () => {
      try {
        const res = await searchService.search(
          query || undefined,
          selectedCategory || undefined,
          undefined,
          0,
          24
        );
        if (isMounted) {
          setSearchResult(res);
          if (query) {
            analytics.trackSearch(query, res.totalHits);
          }
        }
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    performSearch();

    return () => {
      isMounted = false;
    };
  }, [query, selectedCategory]);

  const handleCategorySelect = (category: string) => {
    const params = new URLSearchParams(searchParams);
    if (category) {
      params.set('category', category);
    } else {
      params.delete('category');
    }
    setSearchParams(params);
  };

  const categories = searchResult?.categoryFacets
    ? Object.keys(searchResult.categoryFacets)
    : [];

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Search className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {query ? `Results for "${query}"` : 'Search Stream Catalog'}
            </h1>
            <p className="text-xs text-[#71717a]">
              {searchResult ? `${searchResult.totalHits} streams indexed in Elasticsearch` : 'Searching...'}
            </p>
          </div>
        </div>
        <Badge variant="brand">Edge N-gram Powered</Badge>
      </div>

      {/* Category Facet Filter Pills */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto py-1 no-scrollbar">
          <button
            onClick={() => handleCategorySelect('')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold select-none transition-all cursor-pointer ${
              !selectedCategory
                ? 'bg-white text-black shadow-md'
                : 'bg-[#18181b] border border-[#27272a] text-[#d4d4d8] hover:text-white hover:bg-[#27272a]'
            }`}
          >
            All Streams
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategorySelect(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold select-none transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-white text-black shadow-md'
                  : 'bg-[#18181b] border border-[#27272a] text-[#d4d4d8] hover:text-white hover:bg-[#27272a]'
              }`}
            >
              <span>{cat}</span>
              <span className="text-[10px] opacity-70">
                ({searchResult?.categoryFacets[cat]})
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Video Results Grid */}
      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
        </div>
      ) : searchResult && searchResult.videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {searchResult.videos.map((video) => (
            <VideoCard
              key={video.id}
              id={video.id}
              title={video.title}
              thumbnailUrl={video.thumbnailUrl}
              durationSeconds={video.durationSeconds}
              viewCount={video.viewCount}
              channelName={video.channelName || 'Creator'}
              createdAt={video.createdAt}
            />
          ))}
        </div>
      ) : (
        <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 flex flex-col items-center justify-center text-center gap-3">
          <Filter className="w-10 h-10 text-[#71717a]" />
          <h2 className="text-lg font-bold text-white">No Matching Videos Found</h2>
          <p className="text-xs text-[#a1a1aa] max-w-md">
            Try adjusting your search query, clearing category filters, or explore trending streams on the homepage.
          </p>
        </div>
      )}
    </div>
  );
};
