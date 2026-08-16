import React, { useState } from 'react';
import { Search, Bell, Video, User } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useNavigate } from 'react-router-dom';

export const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="h-16 border-b border-[#27272a] bg-[#09090b]/80 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-30">
      {/* Global Search Input */}
      <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#71717a] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search videos, creators, or topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0d0d10] border border-[#27272a] rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-[#52525b] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
      </form>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <Button
          variant="brand"
          size="sm"
          onClick={() => navigate('/studio')}
          className="gap-2 font-bold"
        >
          <Video className="w-4 h-4" />
          <span>Upload</span>
        </Button>

        <button
          className="p-2 text-[#a1a1aa] hover:text-white hover:bg-[#18181b] rounded-xl transition-colors cursor-pointer border border-transparent hover:border-[#27272a]"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
        </button>

        <button
          className="w-8 h-8 rounded-full bg-[#18181b] border border-[#27272a] flex items-center justify-center text-[#d4d4d8] hover:border-white transition-colors cursor-pointer"
          aria-label="User profile"
        >
          <User className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
