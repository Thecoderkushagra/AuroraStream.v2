import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { catalogService } from '@/services/catalogService';
import { engagementService } from '@/services/engagementService';
import { channelService } from '@/services/channelService';
import { useAuth } from '@/hooks/useAuth';
import { type EnrichedVideoResponse, type RecommendedVideoResponse } from '@/types/video';
import { HlsVideoPlayer } from './HlsVideoPlayer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/utils/cn';
import {ThumbsUp, Bookmark, Share2, Bell, Check, Play, Loader2,} from 'lucide-react';
import { toastSuccess, toastInfo, toastError } from '@/utils/toast';

export const WatchPage: React.FC = () => {
  const { videoId } = useParams<{ videoId: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [video, setVideo] = useState<EnrichedVideoResponse | null>(null);
  const [relatedVideos, setRelatedVideos] = useState<RecommendedVideoResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isLiked, setIsLiked] = useState<boolean>(false);
  const [inMyList, setInMyList] = useState<boolean>(false);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [subscriberCount, setSubscriberCount] = useState<number>(0);
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState<boolean>(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);

  useEffect(() => {
    if (!videoId) return;

    let isMounted = true;
    setIsLoading(true);

    const loadVideoData = async () => {
      try {
        const [videoData, relatedData] = await Promise.all([
          catalogService.getVideoById(videoId),
          catalogService.getRelatedVideos(videoId, 10).catch(() => []),
        ]);

        if (isMounted && videoData) {
          setVideo(videoData);
          setRelatedVideos(relatedData || []);
          setSubscriberCount(videoData.channel?.subscriberCount || 0);

          // Check if channel is subscribed
          if (videoData.channel?.id) {
            channelService
              .getChannelById(videoData.channel.id)
              .then((ch) => {
                if (isMounted && ch) {
                  setIsSubscribed(!!ch.isSubscribed);
                  setSubscriberCount(ch.subscriberCount);
                }
              })
              .catch(() => {});
          }

          // Record view count
          catalogService
            .recordView(videoId)
            .then((updatedViews) => {
              if (isMounted && typeof updatedViews === 'number') {
                setVideo((prev) => (prev ? { ...prev, viewCount: updatedViews } : null));
              }
            })
            .catch(() => {});

          // Fetch user like status
          if (isAuthenticated) {
            engagementService
              .getLikeStatus(videoId)
              .then((status) => {
                if (isMounted && status) {
                  setIsLiked(status.isLiked);
                }
              })
              .catch(() => {});
          }
        }
      } catch (err) {
        console.error('Failed to load video details:', err);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadVideoData();

    return () => {
      isMounted = false;
    };
  }, [videoId, isAuthenticated]);

  const handleToggleLike = async () => {
    if (!videoId) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const res = await engagementService.toggleLike(videoId);
      setIsLiked(res.isLiked);
      setVideo((prev) => (prev ? { ...prev, likeCount: res.likeCount } : null));
      if (res.isLiked) {
        toastSuccess('Added to Liked Videos');
      } else {
        toastInfo('Removed from Liked Videos');
      }
    } catch (err) {
      console.error('Failed to toggle like:', err);
      toastError('Failed to update like status');
    }
  };

  const handleToggleMyList = async () => {
    if (!videoId) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const res = await engagementService.toggleMyList(videoId);
      setInMyList(res.inList);
      if (res.inList) {
        toastSuccess('Added to My List');
      } else {
        toastInfo('Removed from My List');
      }
    } catch (err) {
      console.error('Failed to toggle My List:', err);
      toastError('Failed to update My List');
    }
  };

  const handleToggleSubscribe = async () => {
    if (!video?.channel?.id) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    try {
      const res = await channelService.toggleSubscription(video.channel.id);
      setIsSubscribed(res.subscribed);
      setSubscriberCount(res.currentSubscriberCount);
      if (res.subscribed) {
        toastSuccess(`Subscribed to ${video.channel.name}`);
      } else {
        toastInfo(`Unsubscribed from ${video.channel.name}`);
      }
    } catch (err) {
      console.error('Failed to toggle subscription:', err);
      toastError('Failed to update subscription');
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareCopied(true);
      toastSuccess('Link copied to clipboard!');
      setTimeout(() => setShareCopied(false), 3000);
    } catch {
      toastError('Failed to copy link to clipboard');
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
      </div>
    );
  }

  if (!video) {
    return (
      <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-bold text-white">Video Stream Not Found</h2>
        <p className="text-xs text-[#71717a]">
          The requested video stream could not be located or may still be processing in the transcoding pipeline.
        </p>
        <Button variant="brand" onClick={() => navigate('/')}>
          Return to Home Feed
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-16">
      {/* Left Column (70% - Player & Details) */}
      <div className="lg:col-span-2 flex flex-col gap-5">
        {/* Custom HLS Player */}
        <HlsVideoPlayer
          videoId={video.id}
          src={
            video.hlsMasterUrl && (video.hlsMasterUrl.startsWith('http://') || video.hlsMasterUrl.startsWith('https://'))
              ? video.hlsMasterUrl
              : video.hlsMasterUrl && video.hlsMasterUrl.trim().length > 0
                ? `http://localhost:9000/aurora-hls-streams/${video.hlsMasterUrl.replace(/^\/+/, '')}`
                : `http://localhost:9000/aurora-hls-streams/hls/${video.id}/master.m3u8`
          }
          poster={video.thumbnailUrl}
          title={video.title}
          autoPlay={true}
        />

        {/* Video Title & Tags */}
        <div className="flex flex-col gap-2 pt-1">
          <div className="flex items-center gap-2">
            <Badge variant="brand">{video.category || 'Streaming'}</Badge>
            {video.tags?.slice(0, 3).map((tag) => (
              <span key={tag} className="text-xs font-semibold text-sky-400">
                #{tag}
              </span>
            ))}
          </div>

          <h1 className="text-2xl font-extrabold text-white tracking-tight leading-snug">
            {video.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#27272a] pb-4">
            <div className="text-xs text-[#71717a]">
              <span>{video.viewCount.toLocaleString()} views</span>
              <span className="mx-2">•</span>
              <span>{new Date(video.createdAt).toLocaleDateString()}</span>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleToggleLike}
                className={cn('gap-2', isLiked && 'text-blue-400 border-blue-500/40 bg-blue-500/10')}
              >
                <ThumbsUp className="w-4 h-4" />
                <span>{video.likeCount.toLocaleString()}</span>
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleToggleMyList}
                className={cn('gap-2', inMyList && 'text-sky-400 border-sky-500/40 bg-sky-500/10')}
              >
                <Bookmark className="w-4 h-4" />
                <span>{inMyList ? 'Saved' : 'Save'}</span>
              </Button>

              <Button variant="ghost" size="sm" onClick={handleShare} className="gap-2">
                {shareCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4" />}
                <span>{shareCopied ? 'Copied' : 'Share'}</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Creator Channel Card & Subscribe */}
        <div className="flex items-center justify-between p-4 rounded-2xl bg-[#121215] border border-[#27272a]">
          <div
            onClick={() => video.channel?.id && navigate(`/channel/${video.channel.id}`)}
            className="flex items-center gap-3.5 cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-sm font-bold text-white border border-[#27272a] shrink-0 overflow-hidden shadow">
              {video.channel?.avatarUrl ? (
                <img
                  src={video.channel.avatarUrl}
                  alt={video.channel.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                (video.channel?.name || 'AS').substring(0, 2).toUpperCase()
              )}
            </div>

            <div className="flex flex-col">
              <span className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">
                {video.channel?.name || 'Creator Channel'}
              </span>
              <span className="text-xs text-[#71717a]">
                @{video.channel?.handle || 'creator'} • {subscriberCount.toLocaleString()} subscribers
              </span>
            </div>
          </div>

          <Button
            variant={isSubscribed ? 'secondary' : 'brand'}
            size="sm"
            onClick={handleToggleSubscribe}
            className="gap-2 font-bold"
          >
            {isSubscribed ? (
              <>
                <Bell className="w-3.5 h-3.5 text-[#71717a]" />
                <span>Subscribed</span>
              </>
            ) : (
              <span>Subscribe</span>
            )}
          </Button>
        </div>

        {/* Expandable Description Card */}
        <div
          onClick={() => setIsDescriptionExpanded(!isDescriptionExpanded)}
          className="p-4 rounded-2xl bg-[#121215] border border-[#27272a] text-xs text-[#d4d4d8] leading-relaxed cursor-pointer hover:border-[#3f3f46] transition-colors"
        >
          <p className={cn('whitespace-pre-line', !isDescriptionExpanded && 'line-clamp-3')}>
            {video.description || 'No description provided for this stream.'}
          </p>
          <span className="text-sky-400 font-semibold mt-2 inline-block">
            {isDescriptionExpanded ? 'Show less' : 'Show more'}
          </span>
        </div>
      </div>

      {/* Right Column (30% - Up Next Sidebar) */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white tracking-tight">Up Next</h3>
          <Badge variant="brand">Related Feeds</Badge>
        </div>

        <div className="flex flex-col gap-3.5">
          {relatedVideos.length > 0 ? (
            relatedVideos.map((item) => (
              <div
                key={item.id}
                onClick={() => navigate(`/watch/${item.id}`)}
                className="flex gap-3 p-2 rounded-2xl hover:bg-[#121215] border border-transparent hover:border-[#27272a] transition-all cursor-pointer group"
              >
                <div className="relative aspect-video w-36 rounded-xl overflow-hidden bg-[#18181b] shrink-0">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-[#121215] to-[#1e1e24]">
                      <Play className="w-5 h-5 text-[#71717a]" />
                    </div>
                  )}
                </div>

                <div className="flex flex-col min-w-0 justify-center">
                  <h4 className="text-xs font-bold text-white leading-snug line-clamp-2 group-hover:text-sky-400 transition-colors">
                    {item.title}
                  </h4>
                  <span className="text-[11px] text-[#a1a1aa] mt-1 truncate">
                    {item.channel?.name || 'Creator'}
                  </span>
                  <span className="text-[10px] text-[#71717a] mt-0.5">
                    {item.viewCount.toLocaleString()} views
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="p-8 rounded-2xl bg-[#121215] border border-[#27272a] text-center text-xs text-[#71717a]">
              No related recommendations found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
