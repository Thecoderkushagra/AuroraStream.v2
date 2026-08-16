import React from 'react';
import { Compass, Flame } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const ExplorePage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center">
            <Flame className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Explore & Trending</h1>
            <p className="text-xs text-[#71717a]">Discover top videos and trending categories across AuroraStream</p>
          </div>
        </div>
        <Badge variant="brand">Elasticsearch Powered</Badge>
      </div>

      <div className="bg-[#121215] border border-[#27272a] rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-3">
        <Compass className="w-12 h-12 text-[#71717a] animate-pulse" />
        <h2 className="text-lg font-bold text-white">Trending Feed Pipeline Ready</h2>
        <p className="text-xs text-[#a1a1aa] max-w-md">
          Explore view connects to Elasticsearch 8 (<code className="text-sky-400">GET /api/v1/search</code>) and Recommendation Trending (<code className="text-sky-400">GET /api/v1/feed/home</code>).
        </p>
      </div>
    </div>
  );
};
