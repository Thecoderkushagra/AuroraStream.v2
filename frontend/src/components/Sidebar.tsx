import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  Compass,
  Tv,
  History,
  Bookmark,
  Video,
  Settings,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

const mainNavItems: NavItem[] = [
  { label: 'Home', path: '/', icon: Home },
  { label: 'Explore', path: '/explore', icon: Compass },
  { label: 'Subscriptions', path: '/subscriptions', icon: Tv },
];

const libraryNavItems: NavItem[] = [
  { label: 'Watch History', path: '/library/history', icon: History },
  { label: 'My List', path: '/mylist', icon: Bookmark },
];

const studioNavItems: NavItem[] = [
  { label: 'Creator Studio', path: '/studio', icon: Video },
  { label: 'Settings', path: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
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

        {/* Studio & System Section */}
        <div className="flex flex-col mt-6">
          <div className="text-[11px] font-bold text-[#71717a] uppercase tracking-widest px-3 mb-1.5">
            Manage
          </div>
          <nav className="flex flex-col">{renderNavLinks(studioNavItems)}</nav>
        </div>
      </div>

      {/* Bottom User Profile Section */}
      <div className="p-4 border-t border-[#27272a] bg-[#0d0d10]/60">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#18181b] transition-colors cursor-pointer">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-bold text-xs text-white border border-[#27272a]">
            AS
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-bold text-white truncate">Alex Developer</span>
            <span className="text-[11px] text-[#71717a] truncate">alex@aurora.stream</span>
          </div>
        </div>
      </div>
    </aside>
  );
};
