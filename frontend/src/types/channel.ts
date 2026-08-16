export interface ChannelProfile {
  id: string;
  userId: string;
  handle: string;
  name: string;
  description?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  subscriberCount: number;
  isSubscribed?: boolean;
  createdAt: string;
}

export interface SubscribeResponse {
  channelId: string;
  subscribed: boolean;
  currentSubscriberCount: number;
}
