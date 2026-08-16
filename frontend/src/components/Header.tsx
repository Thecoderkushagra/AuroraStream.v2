import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Video,
  LogOut,
  Settings,
  Sparkles,
  TrendingUp,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { searchService } from '@/services/searchService';
import { useNavigate, Link } from 'react-router-dom';

export const Header: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceTimerRef = useRef<number | null>(null);

  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // Debounced Autocomplete Search Query (300ms)
  useEffect(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceTimerRef.current = window.setTimeout(async () => {
      try {
        const res = await searchService.suggest(trimmed, 6);
        if (res?.suggestions && res.suggestions.length > 0) {
          setSuggestions(res.suggestions);
          setShowSuggestions(true);
          setSelectedIndex(-1);
        } else {
          setSuggestions([]);
          setShowSuggestions(false);
        }
      } catch {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    }, 300);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [searchQuery]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
      }
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setSearchQuery(suggestion);
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && selectedIndex >= 0 && selectedIndex < suggestions.length) {
      e.preventDefault();
      const chosen = suggestions[selectedIndex];
      if (chosen) {
        handleSelectSuggestion(chosen);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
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
      {/* Global Search Input with Debounced Autocomplete */}
      <div className="flex-1 max-w-xl relative" ref={searchContainerRef}>
        <form onSubmit={handleSearchSubmit} className="relative flex items-center">
          <Search className="w-4 h-4 text-[#71717a] absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search videos, creators, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            className="w-full bg-[#0d0d10] border border-[#27272a] rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-[#52525b] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </form>

        {/* Live Autocomplete Suggestions Dropdown */}
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute top-12 left-0 right-0 rounded-2xl bg-[#121215] border border-[#27272a] p-2 shadow-2xl z-50 flex flex-col gap-1 backdrop-blur-xl">
            <div className="text-[10px] font-bold text-[#71717a] uppercase tracking-wider px-3 py-1">
              Suggestions
            </div>
            {suggestions.map((suggestion, idx) => (
              <div
                key={idx}
                onClick={() => handleSelectSuggestion(suggestion)}
                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs cursor-pointer transition-colors ${
                  selectedIndex === idx
                    ? 'bg-[#2563eb] text-white font-semibold'
                    : 'text-[#d4d4d8] hover:bg-[#18181b] hover:text-white'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5 text-[#71717a] shrink-0" />
                <span className="truncate">{suggestion}</span>
              </div>
            ))}
          </div>
        )}
      </div>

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

                  {(user?.role === 'ADMIN' || user?.role === 'MASTER_ADMIN') && (
                    <Link
                      to="/admin"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-950/30 transition-colors"
                    >
                      <ShieldAlert className="w-4 h-4" />
                      <span>Admin Control Panel</span>
                    </Link>
                  )}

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
