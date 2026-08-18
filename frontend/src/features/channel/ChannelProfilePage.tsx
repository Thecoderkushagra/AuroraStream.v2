import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { channelService } from '@/services/channelService';
import { catalogService } from '@/services/catalogService';
import { useAuth } from '@/hooks/useAuth';
import { type ChannelProfile } from '@/types/channel';
import { type EnrichedVideoResponse } from '@/types/video';
import { VideoCard } from '@/components/VideoCard';
import { Button } from '@/components/ui/Button';
import { Users, Video, Eye, Loader2, Sparkles, UserPlus, Check } from 'lucide-react';
import { toastSuccess, toastInfo, toastError } from '@/utils/toast';

export const ChannelProfilePage: React.FC = () => {
  const { channelId } = useParams<{ channelId: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [channel, setChannel] = useState<ChannelProfile | null>(null);
  const [videos, setVideos] = useState<EnrichedVideoResponse[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [subscriberCount, setSubscriberCount] = useState<number>(0);
  const [isSubscribing, setIsSubscribing] = useState<boolean>(false);

  useEffect(() => {
    if (!channelId) return;

    let isMounted = true;
    setIsLoading(true);

    Promise.all([
      channelService.getChannelById(channelId),
      catalogService.getVideosByChannel(channelId, 0, 50).catch(() => null),
    ])
      .then(([channelData, videosData]) => {
        if (isMounted && channelData) {
          setChannel(channelData);
          setIsSubscribed(!!channelData.isSubscribed);
          setSubscriberCount(channelData.subscriberCount);
          setVideos(videosData?.content || []);
        }
      })
      .catch((err) => {
        console.error('Failed to load channel:', err);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [channelId]);

  const handleToggleSubscribe = async () => {
    if (!channelId) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    setIsSubscribing(true);
    try {
      const res = await channelService.toggleSubscription(channelId);
      setIsSubscribed(res.subscribed);
      setSubscriberCount(res.currentSubscriberCount);
      if (res.subscribed) {
        toastSuccess(`Subscribed to ${channel?.name || 'channel'}`);
      } else {
        toastInfo(`Unsubscribed from ${channel?.name || 'channel'}`);
      }
    } catch (err) {
      console.error('Failed to toggle subscription:', err);
      toastError('Failed to update subscription');
    } finally {
      setIsSubscribing(false);
    }
  };

  const formatCount = (count: number): string => {
    if (!count || count <= 0) return '0';
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
    return count.toLocaleString();
  };

  const totalViews = videos.reduce((acc, v) => acc + (v.viewCount || 0), 0);

  if (isLoading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-4 shadow-2xl">
        <h2 className="text-2xl font-extrabold text-white">Creator Channel Not Found</h2>
        <p className="text-xs text-[#71717a] max-w-sm">
          The requested creator profile does not exist or may have been removed.
        </p>
        <Button variant="brand" onClick={() => navigate('/explore')}>
          Explore Creators
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10 pb-20">
      {/* Top Banner Cover */}
      <div className="relative w-full h-52 sm:h-64 md:h-72 lg:h-80 rounded-3xl overflow-hidden border border-[#27272a] shadow-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600">
        {channel.bannerUrl ? (
          <img
            src={channel.bannerUrl}
            alt={channel.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 flex items-center justify-center">
            <Sparkles className="w-24 h-24 text-white/20" />
          </div>
        )}
      </div>

      {/* Creator Info & Action Section */}
      <div className="flex flex-col gap-6 px-2 md:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 -mt-16 sm:-mt-20 md:-mt-24 relative z-10">
          <div className="flex flex-col sm:flex-row sm:items-end gap-5">
            {/* Avatar */}
            <div className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36 rounded-full border-4 border-[#09090b] bg-zinc-900 shadow-2xl overflow-hidden shrink-0 flex items-center justify-center text-white text-3xl md:text-4xl font-extrabold">
              {channel.avatarUrl ? (
                <img
                  src={channel.avatarUrl}
                  alt={channel.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center">
                  {channel.name.substring(0, 2).toUpperCase()}
                </div>
              )}
            </div>

            {/* Name & Handle */}
            <div className="flex flex-col">
              <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                {channel.name}
              </h1>
              <span className="text-sm text-sky-400 font-mono mt-0.5">
                @{channel.handle}
              </span>
            </div>
          </div>

          {/* Follow / Subscribe Action Button */}
          <Button
            variant={isSubscribed ? 'secondary' : 'brand'}
            size="lg"
            onClick={handleToggleSubscribe}
            disabled={isSubscribing}
            className="gap-2 font-bold px-8 shadow-xl self-start md:self-auto min-w-[130px]"
          >
            {isSubscribed ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span>Following</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Follow</span>
              </>
            )}
          </Button>
        </div>

        {/* Bio / Description */}
        <p className="text-sm text-[#a1a1aa] max-w-3xl leading-relaxed whitespace-pre-line mt-2">
          {channel.description ||
            'Creator sharing videos, streams, and original content on AuroraStream.'}
        </p>

        {/* Stats Row */}
        <div className="flex items-center gap-8 py-5 border-y border-[#27272a]/70 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Users className="w-5 h-5 text-sky-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-extrabold text-white leading-none">
                {formatCount(subscriberCount)}
              </span>
              <span className="text-xs text-[#71717a] mt-1 font-medium">Followers</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
              <Video className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-extrabold text-white leading-none">
                {videos.length}
              </span>
              <span className="text-xs text-[#71717a] mt-1 font-medium">Videos</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <Eye className="w-5 h-5 text-cyan-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-extrabold text-white leading-none">
                {formatCount(totalViews)}
              </span>
              <span className="text-xs text-[#71717a] mt-1 font-medium">Total Views</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Uploads Section */}
      <div className="flex flex-col gap-6 px-2 md:px-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Recent Uploads</h2>
          <span className="text-xs text-[#71717a] font-medium">{videos.length} published streams</span>
        </div>

        {videos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                id={video.id}
                title={video.title}
                thumbnailUrl={video.thumbnailUrl}
                durationSeconds={video.durationSeconds}
                viewCount={video.viewCount}
                channelName={channel.name}
                channelAvatarUrl={channel.avatarUrl}
                channelId={channel.id}
                createdAt={video.createdAt}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-3 shadow-xl">
            <div className="w-14 h-14 rounded-2xl bg-zinc-800/80 border border-zinc-700 flex items-center justify-center">
              <Video className="w-7 h-7 text-[#71717a]" />
            </div>
            <h3 className="text-base font-bold text-white">No Public Streams Yet</h3>
            <p className="text-xs text-[#71717a] max-w-sm">
              This channel has not uploaded any public video streams. Check back soon!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
