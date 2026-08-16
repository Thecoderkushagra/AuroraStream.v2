import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { channelService } from '@/services/channelService';
import { catalogService } from '@/services/catalogService';
import { useAuth } from '@/hooks/useAuth';
import { type ChannelProfile } from '@/types/channel';
import { type EnrichedVideoResponse } from '@/types/video';
import { VideoCard } from '@/components/VideoCard';
import { Button } from '@/components/ui/Button';
import { Tv, Bell, Calendar, Info, Loader2, Sparkles } from 'lucide-react';

export const ChannelProfilePage: React.FC = () => {
  const { channelId } = useParams<{ channelId: string }>();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [channel, setChannel] = useState<ChannelProfile | null>(null);
  const [videos, setVideos] = useState<EnrichedVideoResponse[]>([]);
  const [activeTab, setActiveTab] = useState<'videos' | 'about'>('videos');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [subscriberCount, setSubscriberCount] = useState<number>(0);

  useEffect(() => {
    if (!channelId) return;

    let isMounted = true;
    setIsLoading(true);

    Promise.all([
      channelService.getChannelById(channelId),
      catalogService.getVideosByChannel(channelId, 0, 30).catch(() => null),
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

    try {
      const res = await channelService.toggleSubscription(channelId);
      setIsSubscribed(res.subscribed);
      setSubscriberCount(res.currentSubscriberCount);
    } catch (err) {
      console.error('Failed to toggle subscription:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
      </div>
    );
  }

  if (!channel) {
    return (
      <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-4">
        <h2 className="text-xl font-bold text-white">Channel Not Found</h2>
        <p className="text-xs text-[#71717a]">
          The requested creator channel does not exist or may have been deactivated.
        </p>
        <Button variant="brand" onClick={() => navigate('/')}>
          Explore Streams
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Channel Header Banner */}
      <div className="relative w-full h-48 md:h-64 rounded-3xl overflow-hidden bg-gradient-to-r from-[#121215] via-[#1a1b24] to-[#09090b] border border-[#27272a]">
        {channel.bannerUrl ? (
          <img
            src={channel.bannerUrl}
            alt={channel.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center opacity-30">
            <Sparkles className="w-20 h-20 text-[#00d4ff]" />
          </div>
        )}
      </div>

      {/* Creator Info & Action Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-4 -mt-14 relative z-10">
        <div className="flex items-end gap-5">
          <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-3xl font-extrabold text-white border-4 border-[#09090b] shrink-0 overflow-hidden shadow-2xl">
            {channel.avatarUrl ? (
              <img
                src={channel.avatarUrl}
                alt={channel.name}
                className="w-full h-full object-cover"
              />
            ) : (
              channel.name.substring(0, 2).toUpperCase()
            )}
          </div>

          <div className="flex flex-col">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              {channel.name}
            </h1>
            <div className="flex items-center gap-2 text-xs text-[#a1a1aa] mt-1">
              <span className="text-sky-400 font-mono">@{channel.handle}</span>
              <span>•</span>
              <span>{subscriberCount.toLocaleString()} subscribers</span>
              <span>•</span>
              <span>{videos.length} videos</span>
            </div>
          </div>
        </div>

        <Button
          variant={isSubscribed ? 'secondary' : 'brand'}
          size="lg"
          onClick={handleToggleSubscribe}
          className="gap-2 font-bold self-start md:self-auto"
        >
          {isSubscribed ? (
            <>
              <Bell className="w-4 h-4 text-[#71717a]" />
              <span>Subscribed</span>
            </>
          ) : (
            <span>Subscribe</span>
          )}
        </Button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-4 border-b border-[#27272a] px-4">
        <button
          onClick={() => setActiveTab('videos')}
          className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'videos'
              ? 'text-white border-b-2 border-white'
              : 'text-[#71717a] hover:text-[#d4d4d8]'
          }`}
        >
          Videos ({videos.length})
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`pb-3 text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'about'
              ? 'text-white border-b-2 border-white'
              : 'text-[#71717a] hover:text-[#d4d4d8]'
          }`}
        >
          About Channel
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'videos' ? (
        videos.length > 0 ? (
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
                createdAt={video.createdAt}
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-16 text-center flex flex-col items-center justify-center gap-3">
            <Tv className="w-10 h-10 text-[#71717a]" />
            <h3 className="text-base font-bold text-white">No Public Streams Yet</h3>
            <p className="text-xs text-[#71717a] max-w-sm">
              This channel has not uploaded any public video streams.
            </p>
          </div>
        )
      ) : (
        <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-8 max-w-3xl flex flex-col gap-6">
          <div>
            <h3 className="text-base font-bold text-white tracking-tight mb-2">Description</h3>
            <p className="text-xs text-[#d4d4d8] leading-relaxed whitespace-pre-line">
              {channel.description || 'No description provided by this channel.'}
            </p>
          </div>

          <div className="border-t border-[#27272a] pt-4 flex flex-col gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#a1a1aa]">
              <Calendar className="w-4 h-4 text-[#71717a]" />
              <span>Joined AuroraStream on {new Date(channel.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center gap-2 text-[#a1a1aa]">
              <Info className="w-4 h-4 text-[#71717a]" />
              <span>Channel ID: <code className="text-sky-400 font-mono">{channel.id}</code></span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
