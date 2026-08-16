import posthog from 'posthog-js';

export const initAnalytics = (): void => {
  const apiKey = import.meta.env.VITE_POSTHOG_KEY;
  const apiHost = import.meta.env.VITE_POSTHOG_HOST || 'https://app.posthog.com';

  if (apiKey) {
    posthog.init(apiKey, {
      api_host: apiHost,
      autocapture: false,
      capture_pageview: true,
      persistence: 'localStorage',
    });
  }
};

export const analytics = {
  identify: (userId: string, traits?: Record<string, unknown>): void => {
    try {
      posthog.identify(userId, traits);
    } catch {
      // Non-blocking telemetry fallback
    }
  },

  reset: (): void => {
    try {
      posthog.reset();
    } catch {
      // Non-blocking telemetry fallback
    }
  },

  trackVideoStart: (videoId: string, title: string, durationSeconds: number): void => {
    try {
      posthog.capture('video_playback_started', {
        videoId,
        title,
        durationSeconds,
      });
    } catch {
      // Non-blocking telemetry fallback
    }
  },

  trackVideoMilestone: (
    videoId: string,
    milestonePercent: number,
    positionSeconds: number
  ): void => {
    try {
      posthog.capture('video_playback_milestone', {
        videoId,
        milestonePercent,
        positionSeconds,
      });
    } catch {
      // Non-blocking telemetry fallback
    }
  },

  trackVideoQualitySwitch: (
    videoId: string,
    fromLevel: string,
    toLevel: string
  ): void => {
    try {
      posthog.capture('video_quality_switched', {
        videoId,
        fromLevel,
        toLevel,
      });
    } catch {
      // Non-blocking telemetry fallback
    }
  },

  trackVideoComplete: (videoId: string, durationSeconds: number): void => {
    try {
      posthog.capture('video_playback_completed', {
        videoId,
        durationSeconds,
      });
    } catch {
      // Non-blocking telemetry fallback
    }
  },

  trackSearch: (query: string, resultCount: number): void => {
    try {
      posthog.capture('search_performed', {
        query,
        resultCount,
      });
    } catch {
      // Non-blocking telemetry fallback
    }
  },
};
