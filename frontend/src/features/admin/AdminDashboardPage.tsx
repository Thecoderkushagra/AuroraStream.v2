import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { adminService } from '@/services/adminService';
import { type AdminUserListItem } from '@/types/admin';
import { type StudioVideoItem } from '@/types/studio';
import { type UserRole, type UserStatus } from '@/types/auth';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import {
  ShieldAlert,
  Users,
  Film,
  Trash2,
  CheckCircle2,
  Ban,
  Search,
  Loader2,
  RefreshCw,
  ExternalLink,
  Lock,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toastSuccess, toastError } from '@/utils/toast';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const isCurrentUserMasterAdmin = currentUser?.role === 'MASTER_ADMIN';

  const [activeTab, setActiveTab] = useState<'users' | 'videos'>('users');
  const [users, setUsers] = useState<AdminUserListItem[]>([]);
  const [videos, setVideos] = useState<StudioVideoItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const page = await adminService.getAllUsers(0, 50);
      setUsers(page.content || []);
    } catch (err) {
      console.error('Failed to load admin users:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchVideos = useCallback(async () => {
    setIsLoading(true);
    try {
      const page = await adminService.getAllVideos(0, 50);
      setVideos(page.content || []);
    } catch (err) {
      console.error('Failed to load admin videos:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      fetchUsers();
    } else {
      fetchVideos();
    }
  }, [activeTab, fetchUsers, fetchVideos]);

  const handleRoleChange = async (userId: string, newRole: UserRole, userEmail?: string) => {
    setIsUpdating(true);
    try {
      await adminService.updateUserRole(userId, newRole);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );
      toastSuccess(`Role updated to ${newRole} for ${userEmail || 'user'}`);
    } catch (err) {
      console.error('Failed to update role:', err);
      toastError('Failed to update user role');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleStatusToggle = async (userId: string, currentStatus: UserStatus, userEmail?: string) => {
    const nextStatus: UserStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setIsUpdating(true);
    try {
      await adminService.updateUserStatus(userId, nextStatus);
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: nextStatus } : u))
      );
      toastSuccess(`User ${userEmail || ''} is now ${nextStatus.toLowerCase()}`);
    } catch (err) {
      console.error('Failed to update status:', err);
      toastError('Failed to update user status');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleTakedownVideo = async (videoId: string, title: string) => {
    if (
      window.confirm(
        `EMERGENCY TAKEDOWN: Are you sure you want to permanently delete "${title}"? This cannot be reversed.`
      )
    ) {
      try {
        await adminService.takedownVideo(videoId);
        setVideos((prev) => prev.filter((v) => v.id !== videoId));
        toastSuccess('Video taken down and removed permanently');
      } catch (err) {
        console.error('Failed to takedown video:', err);
        toastError('Failed to takedown video');
      }
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.channel?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.channel?.handle?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredVideos = videos.filter(
    (v) =>
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-red-600/10 border border-red-600/20 flex items-center justify-center shadow-md">
            <ShieldAlert className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Admin Control Panel</h1>
            <p className="text-xs text-[#71717a]">Platform RBAC, User Management, and Global Content Moderation</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => (activeTab === 'users' ? fetchUsers() : fetchVideos())}
            disabled={isLoading}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
            <span>Refresh</span>
          </Button>
          <Badge variant="master_admin">RESTRICTED RBAC</Badge>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Total Users</span>
              <span className="text-2xl font-extrabold text-white mt-1">{users.length}</span>
              <span className="text-[11px] text-emerald-400 mt-0.5">Active platform accounts</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Indexed Videos</span>
              <span className="text-2xl font-extrabold text-white mt-1">{videos.length}</span>
              <span className="text-[11px] text-sky-400 mt-0.5">Catalog & Elasticsearch</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Film className="w-6 h-6 text-cyan-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Moderation Status</span>
              <span className="text-2xl font-extrabold text-white mt-1">Operational</span>
              <span className="text-[11px] text-purple-400 mt-0.5">Takedown queue normal</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <ShieldAlert className="w-6 h-6 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#27272a] pb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setActiveTab('users');
              setSearchQuery('');
            }}
            className={`pb-2 text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'text-white border-b-2 border-white'
                : 'text-[#71717a] hover:text-[#d4d4d8]'
            }`}
          >
            User Management ({users.length})
          </button>
          <button
            onClick={() => {
              setActiveTab('videos');
              setSearchQuery('');
            }}
            className={`pb-2 text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'videos'
                ? 'text-white border-b-2 border-white'
                : 'text-[#71717a] hover:text-[#d4d4d8]'
            }`}
          >
            Content Moderation ({videos.length})
          </button>
        </div>

        {/* Filter / Search Bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#71717a] absolute left-3.5 top-3 pointer-events-none" />
          <input
            type="text"
            placeholder={activeTab === 'users' ? 'Filter users by email/handle...' : 'Filter streams by title...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0d0d10] border border-[#27272a] rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder:text-[#52525b] focus:outline-none focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Tab 1: User Management Table */}
      {activeTab === 'users' && (
        <div className="bg-[#121215] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
            </div>
          ) : filteredUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#27272a] text-[11px] font-bold text-[#71717a] uppercase tracking-wider bg-[#0d0d10]/40">
                    <th className="py-3.5 px-6">User / Channel</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Joined</th>
                    <th className="py-3.5 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272a] text-xs">
                  {filteredUsers.map((u) => {
                    const isProtected = u.role === 'MASTER_ADMIN' || (u.role === 'ADMIN' && !isCurrentUserMasterAdmin);
                    const isSelf = u.id === currentUser?.id;

                    return (
                      <tr key={u.id} className="hover:bg-[#18181b]/50 transition-colors">
                        {/* Avatar & Channel */}
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-xs font-bold text-white shrink-0 overflow-hidden">
                              {u.channel?.avatarUrl ? (
                                <img src={u.channel.avatarUrl} alt={u.channel.name} className="w-full h-full object-cover" />
                              ) : (
                                (u.channel?.name || u.email).substring(0, 2).toUpperCase()
                              )}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <div className="flex items-center gap-1.5">
                                <span className="font-bold text-white truncate">{u.channel?.name || 'No Channel'}</span>
                                {isProtected && (
                                  <span title="Protected Account">
                                    <Lock className="w-3 h-3 text-[#71717a]" />
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] text-[#71717a]">@{u.channel?.handle || 'user'}</span>
                            </div>
                          </div>
                        </td>

                        {/* Email */}
                        <td className="py-4 px-4 text-[#d4d4d8] font-mono">
                          {u.email}
                        </td>

                        {/* Role Selector */}
                        <td className="py-4 px-4">
                          <select
                            value={u.role}
                            disabled={isUpdating || isProtected || isSelf}
                            title={isProtected ? 'Protected Account' : isSelf ? 'Cannot modify own role' : 'Select user role'}
                            onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole, u.email)}
                            className="bg-[#0d0d10] border border-[#27272a] rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <option value="USER">USER</option>
                            <option value="CREATOR">CREATOR</option>
                            {isCurrentUserMasterAdmin && <option value="ADMIN">ADMIN</option>}
                            {isCurrentUserMasterAdmin && <option value="MASTER_ADMIN">MASTER_ADMIN</option>}
                            {!isCurrentUserMasterAdmin && u.role === 'ADMIN' && <option value="ADMIN" disabled>ADMIN</option>}
                            {!isCurrentUserMasterAdmin && u.role === 'MASTER_ADMIN' && <option value="MASTER_ADMIN" disabled>MASTER_ADMIN</option>}
                          </select>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-4">
                          {u.status === 'ACTIVE' ? (
                            <Badge variant="active">ACTIVE</Badge>
                          ) : u.status === 'SUSPENDED' ? (
                            <Badge variant="deactivated">SUSPENDED</Badge>
                          ) : (
                            <Badge variant="default">{u.status}</Badge>
                          )}
                        </td>

                        {/* Date */}
                        <td className="py-4 px-4 text-[#71717a]">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Recent'}
                        </td>

                        {/* Status Toggle Action */}
                        <td className="py-4 px-6 text-right">
                          {isProtected || isSelf ? (
                            <span className="text-[11px] font-semibold text-[#71717a] flex items-center justify-end gap-1 select-none" title={isSelf ? 'Cannot suspend own account' : 'Protected Account'}>
                              <Lock className="w-3 h-3" />
                              <span>Protected</span>
                            </span>
                          ) : (
                            <Button
                              variant={u.status === 'ACTIVE' ? 'destructive' : 'secondary'}
                              size="sm"
                              onClick={() => handleStatusToggle(u.id, u.status, u.email)}
                              disabled={isUpdating}
                              className="text-[11px] h-7 px-2.5"
                            >
                              {u.status === 'ACTIVE' ? (
                                <>
                                  <Ban className="w-3 h-3 mr-1" />
                                  <span>Suspend</span>
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="w-3 h-3 mr-1" />
                                  <span>Activate</span>
                                </>
                              )}
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-16 text-center text-xs text-[#71717a]">
              No users matching search query.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Content Moderation Table */}
      {activeTab === 'videos' && (
        <div className="bg-[#121215] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl">
          {isLoading ? (
            <div className="flex h-64 items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
            </div>
          ) : filteredVideos.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#27272a] text-[11px] font-bold text-[#71717a] uppercase tracking-wider bg-[#0d0d10]/40">
                    <th className="py-3.5 px-6">Video Stream</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Views</th>
                    <th className="py-3.5 px-4">Uploaded</th>
                    <th className="py-3.5 px-6 text-right">Emergency Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#27272a] text-xs">
                  {filteredVideos.map((v) => (
                    <tr key={v.id} className="hover:bg-[#18181b]/50 transition-colors">
                      {/* Video Info */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
                          <div className="relative aspect-video w-20 rounded-xl overflow-hidden bg-[#18181b] border border-[#27272a] shrink-0">
                            {v.thumbnailUrl ? (
                              <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Film className="w-4 h-4 text-[#71717a]" />
                              </div>
                            )}
                          </div>
                          <div className="flex flex-col min-w-0 max-w-sm">
                            <span className="font-bold text-white truncate leading-snug">{v.title}</span>
                            <span className="text-[11px] text-[#71717a] font-mono truncate">ID: {v.id}</span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4 text-[#d4d4d8]">
                        {v.category}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        <Badge variant={v.status === 'READY' ? 'active' : 'default'}>
                          {v.status}
                        </Badge>
                      </td>

                      {/* Views */}
                      <td className="py-4 px-4 text-[#a1a1aa]">
                        {v.viewCount.toLocaleString()}
                      </td>

                      {/* Uploaded Date */}
                      <td className="py-4 px-4 text-[#71717a]">
                        {new Date(v.createdAt).toLocaleDateString()}
                      </td>

                      {/* Takedown Action */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {v.status === 'READY' && (
                            <button
                              onClick={() => navigate(`/watch/${v.id}`)}
                              className="p-1.5 text-[#a1a1aa] hover:text-sky-400 rounded-lg hover:bg-[#18181b] transition-colors cursor-pointer"
                              title="Inspect Stream"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </button>
                          )}
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleTakedownVideo(v.id, v.title)}
                            className="gap-1.5 text-[11px] h-7 px-2.5 font-bold"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Takedown</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-16 text-center text-xs text-[#71717a]">
              No videos matching search query.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
