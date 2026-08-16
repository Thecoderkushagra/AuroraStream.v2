import React, { useState, useRef, useEffect } from 'react';
import { Search, Bell, Video, LogOut, Settings, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';

export const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    setIsDropdownOpen(false);
    await logout();
    navigate('/');
  };

  const displayName = user?.channel?.name || user?.email?.split('@')[0] || 'User';
  const avatarUrl = user?.channel?.avatarUrl;

  return (
    <header className="h-16 border-b border-[#27272a] bg-[#09090b]/85 backdrop-blur-md px-6 flex items-center justify-between shrink-0 sticky top-0 z-40">
      {/* Global Search Input */}
      <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xl">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-[#71717a] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search videos, creators, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0d0d10] border border-[#27272a] rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-[#52525b] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>
      </form>

      {/* Action Buttons & Auth Controls */}
      <div className="flex items-center gap-3 ml-4">
        {isAuthenticated ? (
          <>
            <Button
              variant="brand"
              size="sm"
              onClick={() => navigate('/studio')}
              className="gap-2 font-bold"
            >
              <Video className="w-4 h-4" />
              <span className="hidden sm:inline">Upload</span>
            </Button>

            <button
              className="p-2 text-[#a1a1aa] hover:text-white hover:bg-[#18181b] rounded-xl transition-colors cursor-pointer border border-transparent hover:border-[#27272a]"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
            </button>

            {/* Profile Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white border border-[#27272a] hover:border-white transition-all cursor-pointer overflow-hidden"
                aria-label="User profile menu"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  displayName.substring(0, 2).toUpperCase()
                )}
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#121215] border border-[#27272a] p-2 shadow-2xl z-50 flex flex-col gap-1">
                  <div className="px-3 py-2.5 border-b border-[#27272a] flex flex-col gap-1">
                    <span className="text-xs font-bold text-white truncate">{displayName}</span>
                    <span className="text-[11px] text-[#71717a] truncate">{user?.email}</span>
                    <div className="mt-1">
                      <Badge variant={user?.role === 'MASTER_ADMIN' ? 'master_admin' : 'active'}>
                        {user?.role || 'USER'}
                      </Badge>
                    </div>
                  </div>

                  <Link
                    to="/settings"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#d4d4d8] hover:text-white hover:bg-[#18181b] transition-colors"
                  >
                    <Settings className="w-4 h-4 text-[#71717a]" />
                    <span>Account Settings</span>
                  </Link>

                  <Link
                    to="/studio"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#d4d4d8] hover:text-white hover:bg-[#18181b] transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-sky-400" />
                    <span>Creator Studio</span>
                  </Link>

                  <div className="border-t border-[#27272a] my-1" />

                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-950/40 hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/login')}
              className="font-medium text-xs px-3 py-1.5"
            >
              Sign In
            </Button>
            <Button
              variant="brand"
              size="sm"
              onClick={() => navigate('/register')}
              className="font-bold text-xs px-3.5 py-1.5"
            >
              Register
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};
