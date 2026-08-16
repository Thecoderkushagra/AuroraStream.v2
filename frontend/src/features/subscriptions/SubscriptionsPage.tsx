import React from 'react';
import { Tv, Users } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';

export const SubscriptionsPage: React.FC = () => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <Tv className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Subscriptions</h1>
            <p className="text-xs text-[#71717a]">Latest uploads from channels you follow</p>
          </div>
        </div>
        <Badge variant="default">Auth & User Service</Badge>
      </div>

      <div className="bg-[#121215] border border-[#27272a] rounded-2xl p-12 flex flex-col items-center justify-center text-center gap-3">
        <Users className="w-12 h-12 text-[#71717a]" />
        <h2 className="text-lg font-bold text-white">Channel Subscriptions Feed</h2>
        <p className="text-xs text-[#a1a1aa] max-w-md">
          Subscriptions view connects to <code className="text-sky-400">auth-user-service</code> channel subscriptions and feeds.
        </p>
      </div>
    </div>
  );
};
