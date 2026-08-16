import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Home,
  Compass,
  Tv,
  History,
  Bookmark,
  Video,
  Settings,
  Sparkles,
  LogIn,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresAuth?: boolean;
}

const mainNavItems: NavItem[] = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Explore', path: '/explore', icon: Compass },
  { label: 'Subscriptions', path: '/subscriptions', icon: Tv, requiresAuth: true },
];

const libraryNavItems: NavItem[] = [
  { label: 'Watch History', path: '/library/history', icon: History, requiresAuth: true },
  { label: 'My List', path: '/mylist', icon: Bookmark, requiresAuth: true },
];

const studioNavItems: NavItem[] = [
  { label: 'Creator Studio', path: '/studio', icon: Video, requiresAuth: true },
  { label: 'Settings', path: '/settings', icon: Settings, requiresAuth: true },
];

const adminNavItems: NavItem[] = [
  { label: 'Admin Panel', path: '/admin', icon: ShieldAlert, requiresAuth: true },
];

export const Sidebar: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'ADMIN' || user?.role === 'MASTER_ADMIN';

  const renderNavLinks = (items: NavItem[]) => {
    return items.map((item) => {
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

  return (
    <aside className="w-64 h-screen bg-[#09090b] border-r border-[#27272a] flex flex-col justify-between shrink-0 select-none">
      {/* Top Section */}
      <div className="flex flex-col p-4 overflow-y-auto">
        {/* Brand Logo Header */}
        <NavLink to="/" className="flex items-center gap-2.5 px-3 py-2 mb-6 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#2563eb] to-[#00d4ff] flex items-center justify-center shadow-lg shadow-cyan-500/20 group-hover:scale-105 transition-transform">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-base tracking-tight text-white leading-none">
              AURORA<span className="text-[#00d4ff]">STREAM</span>
            </span>
            <span className="text-[10px] text-[#71717a] font-semibold tracking-wider uppercase mt-1">
              v2 Enterprise
            </span>
          </div>
        </NavLink>

        {/* Main Feed Section */}
        <div className="flex flex-col">
          <div className="text-[11px] font-bold text-[#71717a] uppercase tracking-widest px-3 mb-1.5">
            Discover
          </div>
          <nav className="flex flex-col">{renderNavLinks(mainNavItems)}</nav>
        </div>

        {/* Library Section */}
        <div className="flex flex-col mt-6">
          <div className="text-[11px] font-bold text-[#71717a] uppercase tracking-widest px-3 mb-1.5">
            Library
          </div>
          <nav className="flex flex-col">{renderNavLinks(libraryNavItems)}</nav>
        </div>

        {/* Studio Section */}
        <div className="flex flex-col mt-6">
          <div className="text-[11px] font-bold text-[#71717a] uppercase tracking-widest px-3 mb-1.5">
            Manage
          </div>
          <nav className="flex flex-col">{renderNavLinks(studioNavItems)}</nav>
        </div>

        {/* Admin Section (Restricted RBAC) */}
        {isAdmin && (
          <div className="flex flex-col mt-6">
            <div className="text-[11px] font-bold text-red-400 uppercase tracking-widest px-3 mb-1.5 flex items-center gap-1.5">
              <ShieldAlert className="w-3 h-3 text-red-400" />
              <span>Administration</span>
            </div>
            <nav className="flex flex-col">{renderNavLinks(adminNavItems)}</nav>
          </div>
        )}
      </div>

      {/* Bottom User Profile / Auth Action Section */}
      <div className="p-4 border-t border-[#27272a] bg-[#0d0d10]/60">
        {isAuthenticated ? (
          <div
            onClick={() => navigate('/settings')}
            className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#18181b] transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white border border-[#27272a] shrink-0 overflow-hidden">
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
              <span className="text-[11px] text-[#71717a] truncate">{handle}</span>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2 p-1">
            <span className="text-[11px] text-[#71717a] leading-tight">
              Sign in to subscribe, save videos, and upload streams.
            </span>
            <Button
              variant="brand"
              size="sm"
              onClick={() => navigate('/login')}
              className="gap-2 w-full font-bold text-xs py-2"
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
