import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Search,
  Compass,
  Tv,
  History,
  Bookmark,
  Video,
  Upload,
  User,
  Settings,
  ShieldAlert,
  LogIn,
  LogOut,
  ChevronUp,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { BrandLogo } from '@/components/common/BrandLogo';
import { toastInfo } from '@/utils/toast';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresAuth?: boolean;
}

const discoverNavItems: NavItem[] = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Search', path: '/search', icon: Search },
  { label: 'Explore', path: '/explore', icon: Compass },
  { label: 'Subscriptions', path: '/subscriptions', icon: Tv, requiresAuth: true },
];

const libraryNavItems: NavItem[] = [
  { label: 'Watch History', path: '/library/history', icon: History, requiresAuth: true },
  { label: 'My List', path: '/mylist', icon: Bookmark, requiresAuth: true },
];

export const Sidebar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'MASTER_ADMIN';

  // Close popover on route change
  useEffect(() => {
    setIsPopoverOpen(false);
  }, [location.pathname]);

  // Outside click listener
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node) &&
        profileButtonRef.current &&
        !profileButtonRef.current.contains(event.target as Node)
      ) {
        setIsPopoverOpen(false);
      }
    };

    if (isPopoverOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isPopoverOpen]);

  const handleSignOut = () => {
    setIsPopoverOpen(false);
    logout();
    toastInfo('You have been signed out.');
    navigate('/login');
  };

  const renderNavLinks = (items: NavItem[]) => {
    return items.map((item) => {
      if (item.requiresAuth && !isAuthenticated) {
        return null;
      }
      const Icon = item.icon;
      return (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3.5 px-3.5 py-2.5 my-0.5 rounded-xl text-sm transition-all select-none',
              isActive
                ? 'bg-white text-black font-bold shadow-md shadow-white/5'
                : 'text-[#9ca3af] hover:text-white hover:bg-[#18181b] font-medium'
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon className={cn('w-4 h-4 shrink-0', isActive ? 'text-black stroke-[2.5]' : 'text-[#71717a]')} />
              <span>{item.label}</span>
            </>
          )}
        </NavLink>
      );
    });
  };

  const displayName = user?.channel?.name || user?.email?.split('@')[0] || 'User';
  const handle = user?.channel?.handle ? `@${user.channel.handle}` : user?.email || '';
  const avatarUrl = user?.channel?.avatarUrl;
  const channelId = user?.channel?.id;

  return (
    <aside className="w-64 h-screen bg-[#09090b] border-r border-[#27272a] flex flex-col justify-between shrink-0 select-none relative z-40">
      {/* Top Navigation Sections */}
      <div className="flex flex-col p-4 overflow-y-auto">
        {/* Brand Logo */}
        <NavLink to="/" className="flex items-center px-3 py-2 mb-6 group">
          <BrandLogo size="md" subtitle="v2 Enterprise" />
        </NavLink>

        {/* Discover / Main Nav Section */}
        <div className="flex flex-col">
          <div className="text-[11px] font-bold text-[#71717a] uppercase tracking-widest px-3 mb-1.5">
            Discover
          </div>
          <nav className="flex flex-col">{renderNavLinks(discoverNavItems)}</nav>
        </div>

        {/* Library Section */}
        {isAuthenticated && (
          <div className="flex flex-col mt-6">
            <div className="text-[11px] font-bold text-[#71717a] uppercase tracking-widest px-3 mb-1.5">
              Library
            </div>
            <nav className="flex flex-col">{renderNavLinks(libraryNavItems)}</nav>
          </div>
        )}
      </div>

      {/* Floating Profile Popover (Upward) */}
      {isPopoverOpen && isAuthenticated && user && (
        <div
          ref={popoverRef}
          className="absolute bottom-20 left-3 right-3 bg-[#121215] border border-[#27272a] rounded-2xl shadow-2xl p-2 z-50 flex flex-col gap-1 backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-150"
        >
          {/* User Meta Card Header */}
          <div className="p-2.5 pb-2 border-b border-[#27272a] mb-1 flex flex-col">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-white truncate">{displayName}</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-500/10 text-sky-400 border border-blue-500/20">
                {user.role}
              </span>
            </div>
            <span className="text-[11px] text-sky-400 font-mono truncate mt-0.5">{handle}</span>
            <span className="text-[10px] text-[#71717a] truncate mt-0.5">{user.email}</span>
          </div>

          {/* Quick Actions */}
          <button
            onClick={() => {
              setIsPopoverOpen(false);
              navigate('/studio');
            }}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#d4d4d8] hover:text-white hover:bg-[#1f1f24] transition-colors text-left cursor-pointer"
          >
            <Video className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Creator Studio</span>
          </button>

          <button
            onClick={() => {
              setIsPopoverOpen(false);
              navigate('/studio');
            }}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#d4d4d8] hover:text-white hover:bg-[#1f1f24] transition-colors text-left cursor-pointer"
          >
            <Upload className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Upload Stream</span>
          </button>

          {channelId && (
            <button
              onClick={() => {
                setIsPopoverOpen(false);
                navigate(`/channel/${channelId}`);
              }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#d4d4d8] hover:text-white hover:bg-[#1f1f24] transition-colors text-left cursor-pointer"
            >
              <User className="w-4 h-4 text-purple-400 shrink-0" />
              <span>My Channel</span>
            </button>
          )}

          <button
            onClick={() => {
              setIsPopoverOpen(false);
              navigate('/settings');
            }}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-[#d4d4d8] hover:text-white hover:bg-[#1f1f24] transition-colors text-left cursor-pointer"
          >
            <Settings className="w-4 h-4 text-[#a1a1aa] shrink-0" />
            <span>Settings</span>
          </button>

          {isAdmin && (
            <button
              onClick={() => {
                setIsPopoverOpen(false);
                navigate('/admin');
              }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left cursor-pointer"
            >
              <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
              <span>Admin Panel</span>
            </button>
          )}

          <div className="border-t border-[#27272a] my-1" />

          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors text-left cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      )}

      {/* Bottom User Profile Section with Interactive Popover Trigger */}
      <div className="p-3 border-t border-[#27272a] bg-[#0d0d10]/80">
        {isAuthenticated ? (
          <button
            ref={profileButtonRef}
            onClick={() => setIsPopoverOpen((prev) => !prev)}
            className={cn(
              'w-full flex items-center justify-between p-2 rounded-2xl transition-all cursor-pointer text-left',
              isPopoverOpen ? 'bg-[#18181b] border border-[#3f3f46]' : 'hover:bg-[#18181b] border border-transparent'
            )}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white border border-[#27272a] shrink-0 overflow-hidden shadow-md">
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
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-bold text-white truncate">{displayName}</span>
                <span className="text-[11px] text-[#71717a] truncate font-mono">{handle}</span>
              </div>
            </div>
            <ChevronUp
              className={cn(
                'w-4 h-4 text-[#71717a] transition-transform duration-200 shrink-0 ml-1',
                isPopoverOpen ? 'rotate-180 text-white' : ''
              )}
            />
          </button>
        ) : (
          <div className="flex flex-col gap-2 p-1">
            <span className="text-[11px] text-[#71717a] leading-tight">
              Sign in to subscribe, search, and upload streams.
            </span>
            <Button
              variant="brand"
              size="sm"
              onClick={() => navigate('/login')}
              className="gap-2 w-full font-bold text-xs py-2 shadow-lg shadow-blue-500/10"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
};
