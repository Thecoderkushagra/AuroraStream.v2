import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { channelService } from '@/services/channelService';
import { type ChannelProfile } from '@/types/channel';
import { Users, Video, Loader2, Sparkles, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { toastSuccess, toastInfo, toastError } from '@/utils/toast';

export const SubscriptionsPage: React.FC = () => {
  const navigate = useNavigate();

  const [subscriptions, setSubscriptions] = useState<ChannelProfile[]>([]);
  const [recommended, setRecommended] = useState<ChannelProfile[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [subsData, recData] = await Promise.all([
        channelService.getMySubscriptions().catch(() => []),
        channelService.getRecommendedChannels().catch(() => []),
      ]);
      setSubscriptions(subsData);
      setRecommended(recData);
    } catch (err) {
      console.error('Failed to load subscriptions:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleSubscribe = async (e: React.MouseEvent, channelId: string, channelName?: string) => {
    e.stopPropagation();
    try {
      const res = await channelService.toggleSubscription(channelId);
      if (res.subscribed) {
        toastSuccess(`Subscribed to ${channelName || 'creator'}`);
      } else {
        toastInfo(`Unsubscribed from ${channelName || 'creator'}`);
      }
      loadData();
    } catch (err) {
      console.error('Failed to toggle subscription:', err);
      toastError('Failed to update subscription');
    }
  };

  const formatCount = (count: number): string => {
    if (!count) return '0';
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`;
    if (count >= 1000) return `${(count / 1000).toFixed(0)}K`;
    return count.toString();
  };

  // Curated vibrant gradient palettes for creator banner covers
  const bannerGradients = [
    'from-indigo-600 via-purple-600 to-pink-500',
    'from-blue-600 via-teal-500 to-emerald-500',
    'from-amber-600 via-orange-600 to-red-600',
    'from-fuchsia-600 via-rose-600 to-orange-500',
    'from-cyan-600 via-blue-600 to-indigo-700',
  ];

  if (isLoading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#00d4ff]" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 pb-16">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Following</h1>
        <p className="text-sm text-[#a1a1aa]">Creators you follow and support.</p>
      </div>

      {/* Subscribed Creators Grid */}
      {subscriptions.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subscriptions.map((creator, idx) => {
            const gradient = bannerGradients[idx % bannerGradients.length];
            return (
              <div
                key={creator.id}
                onClick={() => navigate(`/channel/${creator.id}`)}
                className="bg-[#121215] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl hover:border-[#3f3f46] hover:shadow-2xl transition-all duration-300 cursor-pointer flex flex-col group"
              >
                {/* Banner */}
                <div className="relative h-28 w-full overflow-hidden bg-[#18181b]">
                  {creator.bannerUrl ? (
                    <img
                      src={creator.bannerUrl}
                      alt={creator.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className={`w-full h-full bg-gradient-to-r ${gradient} opacity-90`} />
                  )}
                </div>

                {/* Content */}
                <div className="p-5 pt-0 flex flex-col flex-1 relative">
                  {/* Overlapping Avatar */}
                  <div className="w-16 h-16 rounded-full border-4 border-[#121215] bg-[#1a1b24] -mt-8 mb-3 overflow-hidden shrink-0 shadow-lg flex items-center justify-center text-white text-lg font-bold">
                    {creator.avatarUrl ? (
                      <img
                        src={creator.avatarUrl}
                        alt={creator.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className={`w-full h-full bg-gradient-to-tr ${gradient} flex items-center justify-center`}>
                        {creator.name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Creator Info */}
                  <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-sky-400 transition-colors">
                    {creator.name}
                  </h3>
                  <span className="text-xs text-sky-400 font-mono -mt-0.5 mb-1.5">
                    @{creator.handle}
                  </span>

                  <p className="text-xs text-[#a1a1aa] line-clamp-2 leading-relaxed mb-4 flex-1">
                    {creator.description || 'Passionate creator sharing high quality videos on AuroraStream.'}
                  </p>

                  {/* Stats Row */}
                  <div className="flex items-center gap-5 pt-3 border-t border-[#27272a]/60 text-xs text-[#a1a1aa]">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-sky-400" />
                      <span className="font-bold text-white">{formatCount(creator.subscriberCount)}</span>
                      <span className="text-[#71717a]">followers</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Video className="w-4 h-4 text-indigo-400" />
                      <span className="font-bold text-white">Videos</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="flex flex-col gap-8">
          <div className="bg-[#121215] border border-[#27272a] rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-4 shadow-xl">
            <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Users className="w-8 h-8 text-sky-400" />
            </div>
            <h2 className="text-xl font-extrabold text-white tracking-tight">No Creators Followed Yet</h2>
            <p className="text-xs text-[#71717a] max-w-md">
              Follow your favorite creators to get instant updates on their latest uploads, streams, and community posts.
            </p>
          </div>

          {/* Recommended Creators to Follow */}
          {recommended.length > 0 && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h2 className="text-xl font-extrabold text-white tracking-tight">Recommended Creators</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommended.map((creator, idx) => {
                  const gradient = bannerGradients[idx % bannerGradients.length];
                  return (
                    <div
                      key={creator.id}
                      onClick={() => navigate(`/channel/${creator.id}`)}
                      className="bg-[#121215] border border-[#27272a] rounded-3xl overflow-hidden shadow-xl hover:border-[#3f3f46] hover:shadow-2xl transition-all duration-300 cursor-pointer flex flex-col group"
                    >
                      {/* Banner */}
                      <div className="relative h-28 w-full overflow-hidden bg-[#18181b]">
                        {creator.bannerUrl ? (
                          <img
                            src={creator.bannerUrl}
                            alt={creator.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className={`w-full h-full bg-gradient-to-r ${gradient} opacity-90`} />
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-5 pt-0 flex flex-col flex-1 relative">
                        <div className="flex items-start justify-between">
                          {/* Overlapping Avatar */}
                          <div className="w-16 h-16 rounded-full border-4 border-[#121215] bg-[#1a1b24] -mt-8 mb-3 overflow-hidden shrink-0 shadow-lg flex items-center justify-center text-white text-lg font-bold">
                            {creator.avatarUrl ? (
                              <img
                                src={creator.avatarUrl}
                                alt={creator.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className={`w-full h-full bg-gradient-to-tr ${gradient} flex items-center justify-center`}>
                                {creator.name.substring(0, 2).toUpperCase()}
                              </div>
                            )}
                          </div>

                          <Button
                            variant={creator.isSubscribed ? 'secondary' : 'brand'}
                            size="sm"
                            onClick={(e) => handleToggleSubscribe(e, creator.id, creator.name)}
                            className="mt-2 font-bold gap-1.5"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>{creator.isSubscribed ? 'Following' : 'Follow'}</span>
                          </Button>
                        </div>

                        {/* Creator Info */}
                        <h3 className="text-lg font-bold text-white tracking-tight group-hover:text-sky-400 transition-colors">
                          {creator.name}
                        </h3>
                        <span className="text-xs text-sky-400 font-mono -mt-0.5 mb-1.5">
                          @{creator.handle}
                        </span>

                        <p className="text-xs text-[#a1a1aa] line-clamp-2 leading-relaxed mb-4 flex-1">
                          {creator.description || 'Creator on AuroraStream.'}
                        </p>

                        {/* Stats Row */}
                        <div className="flex items-center gap-5 pt-3 border-t border-[#27272a]/60 text-xs text-[#a1a1aa]">
                          <div className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-sky-400" />
                            <span className="font-bold text-white">{formatCount(creator.subscriberCount)}</span>
                            <span className="text-[#71717a]">followers</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Video className="w-4 h-4 text-indigo-400" />
                            <span className="font-bold text-white">Streams</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
