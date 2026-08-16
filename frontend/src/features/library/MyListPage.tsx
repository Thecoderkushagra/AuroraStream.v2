import React from 'react';
import { Bookmark } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const MyListPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">My Saved List</h1>
            <p className="text-xs text-[#71717a]">Saved videos bookmarked for later viewing</p>
          </div>
        </div>
        <Badge variant="brand">Engagement Service :8083</Badge>
      </div>

      <div className="bg-[#121215] border border-[#27272a] rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-3">
        <Bookmark className="w-12 h-12 text-[#71717a]" />
        <h2 className="text-lg font-bold text-white">My List Bookmarks Ready</h2>
        <p className="text-xs text-[#a1a1aa] max-w-md">
          Consumes <code className="text-sky-400">GET /api/v1/engagement/mylist</code> and <code className="text-sky-400">POST /api/v1/engagement/mylist/&#123;videoId&#125;</code>.
        </p>
      </div>
    </div>
  );
};
