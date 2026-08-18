import React, { useState, useEffect, useCallback } from 'react';
import { studioService } from '@/services/studioService';
import { channelService } from '@/services/channelService';
import { useAuth } from '@/hooks/useAuth';
import { type StudioVideoItem } from '@/types/studio';
import { UploadWizardModal } from './UploadWizardModal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import {
  Video,
  Plus,
  Eye,
  Users,
  Trash2,
  ExternalLink,
  Loader2,
  RefreshCw,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toastSuccess, toastError } from '@/utils/toast';

export const StudioDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [videos, setVideos] = useState<StudioVideoItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);

  const [subscriberCount, setSubscriberCount] = useState<number>(user?.channel?.subscriberCount || 0);

  const fetchChannelData = useCallback(async () => {
    if (user?.channel?.id) {
      try {
        const ch = await channelService.getChannelById(user.channel.id);
        if (ch) {
          setSubscriberCount(ch.subscriberCount);
        }
      } catch {
        // Fallback to user context subscriber count
      }
    }
  }, [user?.channel?.id]);

  const fetchVideos = useCallback(async (quiet = false) => {
    if (!quiet) setIsLoading(true);
    else setIsRefreshing(true);

    try {
      const page = await studioService.getChannelVideos(0, 50);
      setVideos(page.content || []);
      fetchChannelData();
    } catch (err) {
      console.error('Failed to load studio videos:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [fetchChannelData]);

  useEffect(() => {
    fetchVideos();
    fetchChannelData();
  }, [fetchVideos, fetchChannelData]);

  // Polling interval (10s) if any video is actively PROCESSING or UPLOADING
  useEffect(() => {
    const hasProcessingVideos = videos.some(
      (v) => v.status === 'PROCESSING' || v.status === 'UPLOADING'
    );

    if (!hasProcessingVideos) return;

    const intervalId = window.setInterval(() => {
      fetchVideos(true);
    }, 10000);

    return () => clearInterval(intervalId);
  }, [videos, fetchVideos]);

  const handleDeleteVideo = async (videoId: string, title: string) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      try {
        await studioService.deleteVideo(videoId);
        setVideos((prev) => prev.filter((v) => v.id !== videoId));
        toastSuccess('Video deleted successfully');
      } catch (err) {
        console.error('Failed to delete video:', err);
        toastError('Failed to delete video');
      }
    }
  };

  // Metrics
  const totalViews = videos.reduce((acc, v) => acc + (v.viewCount || 0), 0);
  const readyCount = videos.filter((v) => v.status === 'READY').length;

  const formatDuration = (seconds: number): string => {
    if (!seconds || seconds <= 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Upload Wizard Modal */}
      <UploadWizardModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={() => {
          fetchVideos(true);
        }}
      />

      {/* Header & Main Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center shadow-md">
            <Video className="w-6 h-6 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Creator Studio</h1>
            <p className="text-xs text-[#71717a]">Manage video uploads, ABR transcoding, and channel distribution</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => fetchVideos(true)}
            disabled={isRefreshing}
            className="gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-sky-400' : ''}`} />
            <span>Refresh</span>
          </Button>

          <Button
            variant="brand"
            size="md"
            onClick={() => setIsUploadModalOpen(true)}
            className="gap-2 font-bold shadow-lg shadow-blue-500/20"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Video</span>
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Total Uploads</span>
              <span className="text-2xl font-extrabold text-white mt-1">{videos.length}</span>
              <span className="text-[11px] text-emerald-400 mt-0.5">{readyCount} ready for stream</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Video className="w-6 h-6 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Total Views</span>
              <span className="text-2xl font-extrabold text-white mt-1">{totalViews.toLocaleString()}</span>
              <span className="text-[11px] text-sky-400 mt-0.5">Global consumer plays</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Eye className="w-6 h-6 text-cyan-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-6">
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-[#71717a] uppercase tracking-wider">Total Subscribers</span>
              <span className="text-2xl font-extrabold text-white mt-1">{subscriberCount.toLocaleString()}</span>
              <span className="text-[11px] text-purple-400 mt-0.5">Active channel audience</span>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Videos List Table */}
      <div className="bg-[#121215] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-[#27272a] flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">Channel Content Library</h3>
            <p className="text-xs text-[#71717a]">All uploaded video binaries and processing states</p>
          </div>
          <Badge variant="brand">{videos.length} videos</Badge>
        </div>

        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
          </div>
        ) : videos.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#27272a] text-[11px] font-bold text-[#71717a] uppercase tracking-wider bg-[#0d0d10]/40">
                  <th className="py-3.5 px-6">Video</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Duration</th>
                  <th className="py-3.5 px-4">Views</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#27272a] text-xs">
                {videos.map((item) => (
                  <tr key={item.id} className="hover:bg-[#18181b]/50 transition-colors">
                    {/* Thumbnail & Title */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3.5">
                        <div className="relative aspect-video w-24 rounded-xl overflow-hidden bg-[#18181b] border border-[#27272a] shrink-0">
                          {item.thumbnailUrl ? (
                            <img
                              src={item.thumbnailUrl}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Video className="w-4 h-4 text-[#71717a]" />
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col min-w-0 max-w-xs">
                          <span className="font-bold text-white truncate leading-snug">
                            {item.title}
                          </span>
                          <span className="text-[11px] text-[#71717a] mt-0.5">
                            {item.category} • {item.tags?.join(', ') || 'no tags'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Visibility */}
                    <td className="py-4 px-4">
                      <span className="text-[#d4d4d8] font-medium">{item.visibility}</span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-4">
                      {item.status === 'READY' && (
                        <Badge variant="active">READY</Badge>
                      )}
                      {item.status === 'PROCESSING' && (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border border-amber-500/30 text-amber-400 bg-amber-500/10 animate-pulse">
                          <Clock className="w-3 h-3 animate-spin" />
                          <span>PROCESSING</span>
                        </span>
                      )}
                      {item.status === 'UPLOADING' && (
                        <Badge variant="brand">UPLOADING</Badge>
                      )}
                      {item.status === 'FAILED' && (
                        <Badge variant="deactivated">FAILED</Badge>
                      )}
                      {item.status === 'DRAFT' && (
                        <Badge variant="default">DRAFT</Badge>
                      )}
                    </td>

                    {/* Duration */}
                    <td className="py-4 px-4 text-[#a1a1aa] font-mono">
                      {formatDuration(item.durationSeconds)}
                    </td>

                    {/* Views */}
                    <td className="py-4 px-4 text-[#a1a1aa]">
                      {item.viewCount.toLocaleString()}
                    </td>

                    {/* Date */}
                    <td className="py-4 px-4 text-[#71717a]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {item.status === 'READY' && (
                          <button
                            onClick={() => navigate(`/watch/${item.id}`)}
                            className="p-2 text-[#a1a1aa] hover:text-sky-400 hover:bg-[#18181b] rounded-xl transition-colors cursor-pointer"
                            title="Watch Stream"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDeleteVideo(item.id, item.title)}
                          className="p-2 text-[#a1a1aa] hover:text-red-400 hover:bg-red-950/40 rounded-xl transition-colors cursor-pointer"
                          title="Delete Video"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 flex flex-col items-center justify-center text-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-600/10 border border-blue-600/20 flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-sky-400" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white">Your Creator Studio is Empty</h4>
              <p className="text-xs text-[#71717a] mt-1 max-w-sm">
                Upload your first video to start encoding multi-bitrate HLS streams.
              </p>
            </div>
            <Button
              variant="brand"
              size="md"
              onClick={() => setIsUploadModalOpen(true)}
              className="gap-2 font-bold mt-2"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Video</span>
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
