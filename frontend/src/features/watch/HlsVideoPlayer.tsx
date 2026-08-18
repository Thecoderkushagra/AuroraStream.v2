import React, {useState, useRef, useEffect, useCallback} from 'react';
import Hls from 'hls.js';
import {useAuth} from '@/hooks/useAuth';
import {engagementService} from '@/services/engagementService';
import {analytics} from '@/services/analytics';
import {Play, Pause, Volume2, VolumeX, Maximize, Minimize, Settings, RotateCcw, Check, Sparkles,} from 'lucide-react';
import {cn} from '@/utils/cn';

export interface QualityLevel {
  index: number;
  height: number;
  label: string;
}

export interface HlsVideoPlayerProps {
  videoId: string;
  src: string;
  poster?: string;
  title?: string;
  autoPlay?: boolean;
  onEnded?: () => void;
}

export const HlsVideoPlayer: React.FC<HlsVideoPlayerProps> = ({videoId, src, poster, title, autoPlay = false, onEnded,}) => {
  const {isAuthenticated} = useAuth();

  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const heartbeatTimerRef = useRef<number | null>(null);
  const controlsTimeoutRef = useRef<number | null>(null);
  const hasStartedPlaybackRef = useRef<boolean>(false);
  const trackedMilestonesRef = useRef<Set<number>>(new Set());

  // Player States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [bufferedEnd, setBufferedEnd] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showControls, setShowControls] = useState<boolean>(true);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [qualityLevels, setQualityLevels] = useState<QualityLevel[]>([]);
  const [currentQuality, setCurrentQuality] = useState<number>(-1); // -1 = Auto
  const [showSettingsMenu, setShowSettingsMenu] = useState<boolean>(false);
  const [resumeToast, setResumeToast] = useState<string | null>(null);
  const [isHoveringSeek, setIsHoveringSeek] = useState<boolean>(false);
  const [hoverSeekTime, setHoverSeekTime] = useState<number>(0);
  const [hoverSeekPos, setHoverSeekPos] = useState<number>(0);

  // Format seconds to MM:SS or HH:MM:SS
  const formatTime = (timeInSeconds: number): string => {
    if (isNaN(timeInSeconds) || timeInSeconds < 0) return '00:00';
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = Math.floor(timeInSeconds % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Heartbeat Loop (every 5 seconds when playing)
  const startHeartbeatLoop = useCallback(() => {
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
    }

    heartbeatTimerRef.current = window.setInterval(async () => {
      const video = videoRef.current;
      if (video && !video.paused && !video.ended && isAuthenticated && video.duration > 0) {
        try {
          await engagementService.recordProgress({
            videoId,
            positionSeconds: Math.floor(video.currentTime),
            durationSeconds: Math.floor(video.duration),
          });
        } catch {
          // Ignore transient network errors
        }
      }
    }, 5000);
  }, [videoId, isAuthenticated]);

  const stopHeartbeatLoop = useCallback(() => {
    if (heartbeatTimerRef.current) {
      clearInterval(heartbeatTimerRef.current);
      heartbeatTimerRef.current = null;
    }
  }, []);

  // Controls auto-hide on inactivity
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }
    if (isPlaying) {
      controlsTimeoutRef.current = window.setTimeout(() => {
        if (!showSettingsMenu) {
          setShowControls(false);
        }
      }, 2500);
    }
  };

  // HLS Engine Lifecycle
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    const streamUrl = src.startsWith('http://') || src.startsWith('https://')
      ? src
      : `http://localhost:9000/aurora-hls-streams/${src.replace(/^\/+/, '')}`;

    // Clean up prior instance
    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90,
      });
      hlsRef.current = hls;

      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_, data) => {
        const levels: QualityLevel[] = data.levels.map((lvl, index) => ({
          index,
          height: lvl.height,
          label: `${lvl.height}p`,
        }));
        setQualityLevels(levels);

        if (autoPlay) {
          video.play().catch(() => setIsPlaying(false));
        }
      });

      hls.on(Hls.Events.LEVEL_SWITCHED, (_, data) => {
        setCurrentQuality(hls.autoLevelEnabled ? -1 : data.level);
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              hls.destroy();
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      // Native Apple Safari HLS fallback
      video.src = streamUrl;
      if (autoPlay) {
        video.play().catch(() => setIsPlaying(false));
      }
    }

    // Check for Resume Point Continuity
    if (isAuthenticated) {
      engagementService
        .getResumePoint(videoId)
        .then((resume) => {
          if (resume && resume.positionSeconds > 5 && !resume.completed && video) {
            video.currentTime = resume.positionSeconds;
            setResumeToast(`Resumed from ${formatTime(resume.positionSeconds)}`);
            setTimeout(() => setResumeToast(null), 4000);
          }
        })
        .catch(() => {
          // No prior resume point
        });
    }

    // Reset tracking flags on source change
    hasStartedPlaybackRef.current = false;
    trackedMilestonesRef.current.clear();

    // Cleanup on unmount or src/videoId change
    return () => {
      stopHeartbeatLoop();
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current);
      }
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [src, videoId, autoPlay, isAuthenticated, stopHeartbeatLoop]);

  // Video Event Listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => {
      setIsPlaying(true);
      startHeartbeatLoop();
      if (!hasStartedPlaybackRef.current) {
        hasStartedPlaybackRef.current = true;
        analytics.trackVideoStart(
          videoId,
          title || 'Video',
          Math.floor(video.duration || 0)
        );
      }
    };

    const onPause = () => {
      setIsPlaying(false);
      stopHeartbeatLoop();
      // Record progress immediately on pause
      if (isAuthenticated && video.duration > 0) {
        engagementService.recordProgress({
          videoId,
          positionSeconds: Math.floor(video.currentTime),
          durationSeconds: Math.floor(video.duration),
        }).catch(() => {
        });
      }
    };

    const onTimeUpdate = () => {
      setCurrentTime(video.currentTime);

      // Track retention milestones (25%, 50%, 75%, 100%)
      if (video.duration > 0) {
        const pct = (video.currentTime / video.duration) * 100;
        const milestones = [25, 50, 75, 100];
        for (const m of milestones) {
          if (pct >= m && !trackedMilestonesRef.current.has(m)) {
            trackedMilestonesRef.current.add(m);
            analytics.trackVideoMilestone(videoId, m, Math.floor(video.currentTime));
          }
        }
      }

      // Compute buffered end
      if (video.buffered.length > 0) {
        for (let i = 0; i < video.buffered.length; i++) {
          if (
            video.buffered.start(i) <= video.currentTime &&
            video.currentTime <= video.buffered.end(i)
          ) {
            setBufferedEnd(video.buffered.end(i));
            break;
          }
        }
      }
    };

    const onDurationChange = () => {
      setDuration(video.duration);
    };

    const onVideoEnd = () => {
      setIsPlaying(false);
      stopHeartbeatLoop();
      analytics.trackVideoComplete(videoId, Math.floor(video.duration || 0));
      if (onEnded) onEnded();
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('durationchange', onDurationChange);
    video.addEventListener('ended', onVideoEnd);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('durationchange', onDurationChange);
      video.removeEventListener('ended', onVideoEnd);
    };
  }, [videoId, isAuthenticated, startHeartbeatLoop, stopHeartbeatLoop, onEnded]);

  // Keyboard Shortcuts (Space, F, M, Arrow keys)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) {
        return;
      }

      const video = videoRef.current;
      if (!video) return;

      if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'f') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'm') {
        e.preventDefault();
        toggleMute();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        video.currentTime = Math.min(video.duration, video.currentTime + 5);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        video.currentTime = Math.max(0, video.currentTime - 5);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {
      });
    } else {
      video.pause();
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    if (isMuted) {
      video.muted = false;
      setIsMuted(false);
      video.volume = volume || 1;
    } else {
      video.muted = true;
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    const video = videoRef.current;
    if (!video) return;
    video.volume = newVol;
    setVolume(newVol);
    if (newVol === 0) {
      video.muted = true;
      setIsMuted(true);
    } else if (isMuted) {
      video.muted = false;
      setIsMuted(false);
    }
  };

  const toggleFullscreen = () => {
    const container = containerRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {
      });
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {
      });
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const seekPercentage = Math.max(0, Math.min(1, clickX / rect.width));
    video.currentTime = seekPercentage * duration;
  };

  const handleSeekMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const hoverX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, hoverX / rect.width));
    setHoverSeekTime(percentage * duration);
    setHoverSeekPos(hoverX);
    setIsHoveringSeek(true);
  };

  const changeQuality = (levelIndex: number) => {
    const fromLabel = currentQuality === -1 ? 'Auto' : (qualityLevels.find(q => q.index === currentQuality)?.label || `${currentQuality}p`);
    const toLabel = levelIndex === -1 ? 'Auto' : (qualityLevels.find(q => q.index === levelIndex)?.label || `${levelIndex}p`);
    analytics.trackVideoQualitySwitch(videoId, fromLabel, toLabel);

    if (hlsRef.current) {
      hlsRef.current.currentLevel = levelIndex;
      setCurrentQuality(levelIndex);
    }
    setShowSettingsMenu(false);
  };

  const changePlaybackRate = (rate: number) => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = rate;
      setPlaybackRate(rate);
    }
    setShowSettingsMenu(false);
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;
  const bufferedPercent = duration ? (bufferedEnd / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && !showSettingsMenu && setShowControls(false)}
      className="relative w-full aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl group select-none flex items-center justify-center border border-[#27272a]/60"
    >
      {/* HTML5 Video Element */}
      <video
        ref={videoRef}
        poster={poster}
        onClick={togglePlay}
        playsInline
        className="w-full h-full object-contain cursor-pointer"
      />

      {/* Resume Continuity Toast */}
      {resumeToast && (
        <div
          className="absolute top-6 left-6 z-30 px-4 py-2 rounded-xl bg-[#121215]/90 border border-blue-500/40 text-xs font-semibold text-white flex items-center gap-2 shadow-2xl backdrop-blur-md animate-fade-in">
          <Sparkles className="w-4 h-4 text-sky-400"/>
          <span>{resumeToast}</span>
        </div>
      )}

      {/* Big Play Overlay on Pause */}
      {!isPlaying && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 cursor-pointer backdrop-blur-[2px] transition-all"
        >
          <div
            className="w-20 h-20 rounded-full bg-white/95 text-black flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-transform">
            <Play className="w-9 h-9 fill-black ml-1"/>
          </div>
        </div>
      )}

      {/* Controls Overlay Container */}
      <div
        className={cn(
          'absolute inset-0 flex flex-col justify-between p-6 pointer-events-none transition-opacity duration-300 bg-gradient-to-t from-black/90 via-transparent to-black/40',
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0'
        )}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between pointer-events-auto">
          {title && <span className="text-sm font-bold text-white tracking-tight drop-shadow truncate">{title}</span>}
          <div/>
        </div>

        {/* Bottom Controls */}
        <div className="flex flex-col gap-3 pointer-events-auto">
          {/* Custom Interactive Seekbar */}
          <div
            onClick={handleSeek}
            onMouseMove={handleSeekMouseMove}
            onMouseLeave={() => setIsHoveringSeek(false)}
            className="relative w-full h-2 hover:h-3 bg-white/20 rounded-full cursor-pointer transition-all flex items-center"
          >
            {/* Buffered Range Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-white/30 rounded-full transition-all"
              style={{width: `${bufferedPercent}%`}}
            />
            {/* Current Played Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-[#2563eb] rounded-full"
              style={{width: `${progressPercent}%`}}
            />
            {/* Scrubber Knob */}
            <div
              className="absolute w-3.5 h-3.5 bg-white rounded-full shadow-md -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform"
              style={{left: `${progressPercent}%`}}
            />

            {/* Hover Tooltip */}
            {isHoveringSeek && (
              <div
                className="absolute -top-8 px-2 py-0.5 rounded bg-black/90 text-[11px] font-semibold text-white -translate-x-1/2 pointer-events-none"
                style={{left: `${hoverSeekPos}px`}}
              >
                {formatTime(hoverSeekTime)}
              </div>
            )}
          </div>

          {/* Control Buttons Row */}
          <div className="flex items-center justify-between text-white">
            {/* Left Controls */}
            <div className="flex items-center gap-4">
              <button
                onClick={togglePlay}
                className="p-1 hover:text-sky-400 transition-colors cursor-pointer"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-5 h-5"/> : <Play className="w-5 h-5 fill-current"/>}
              </button>

              <button
                onClick={() => {
                  const video = videoRef.current;
                  if (video) video.currentTime = Math.max(0, video.currentTime - 10);
                }}
                className="p-1 text-[#d4d4d8] hover:text-white transition-colors cursor-pointer"
                aria-label="Replay 10 seconds"
              >
                <RotateCcw className="w-4 h-4"/>
              </button>

              {/* Volume Slider */}
              <div className="flex items-center gap-2 group/volume">
                <button
                  onClick={toggleMute}
                  className="p-1 hover:text-sky-400 transition-colors cursor-pointer"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? <VolumeX className="w-5 h-5"/> : <Volume2 className="w-5 h-5"/>}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-16 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer accent-[#2563eb]"
                />
              </div>

              {/* Time Display */}
              <div className="text-xs font-medium text-[#d4d4d8] tracking-wider">
                <span>{formatTime(currentTime)}</span>
                <span className="mx-1 text-[#71717a]">/</span>
                <span className="text-[#a1a1aa]">{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-3 relative">
              {/* Settings Menu Button */}
              <div className="relative">
                <button
                  onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                  className="p-1.5 hover:text-sky-400 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Player Settings"
                >
                  <Settings className="w-5 h-5"/>
                </button>

                {/* Quality & Speed Popup */}
                {showSettingsMenu && (
                  <div
                    className="absolute right-0 bottom-10 w-52 rounded-2xl bg-[#121215] border border-[#27272a] p-2.5 shadow-2xl flex flex-col gap-2 z-50 text-xs">
                    <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider px-2">
                      Resolution Quality
                    </span>
                    <button
                      onClick={() => changeQuality(-1)}
                      className={cn(
                        'flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#18181b] transition-colors',
                        currentQuality === -1 ? 'text-sky-400 font-bold' : 'text-[#d4d4d8]'
                      )}
                    >
                      <span>Auto (ABR Dynamic)</span>
                      {currentQuality === -1 && <Check className="w-3.5 h-3.5"/>}
                    </button>
                    {qualityLevels.map((lvl) => (
                      <button
                        key={lvl.index}
                        onClick={() => changeQuality(lvl.index)}
                        className={cn(
                          'flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#18181b] transition-colors',
                          currentQuality === lvl.index ? 'text-sky-400 font-bold' : 'text-[#d4d4d8]'
                        )}
                      >
                        <span>{lvl.label}</span>
                        {currentQuality === lvl.index && <Check className="w-3.5 h-3.5"/>}
                      </button>
                    ))}

                    <div className="border-t border-[#27272a] my-1"/>

                    <span className="text-[11px] font-bold text-[#71717a] uppercase tracking-wider px-2">
                      Playback Speed
                    </span>
                    {[0.5, 1.0, 1.25, 1.5, 2.0].map((rate) => (
                      <button
                        key={rate}
                        onClick={() => changePlaybackRate(rate)}
                        className={cn(
                          'flex items-center justify-between px-2.5 py-1.5 rounded-lg hover:bg-[#18181b] transition-colors',
                          playbackRate === rate ? 'text-sky-400 font-bold' : 'text-[#d4d4d8]'
                        )}
                      >
                        <span>{rate === 1.0 ? 'Normal (1.0x)' : `${rate}x`}</span>
                        {playbackRate === rate && <Check className="w-3.5 h-3.5"/>}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Fullscreen Toggle */}
              <button
                onClick={toggleFullscreen}
                className="p-1.5 hover:text-sky-400 rounded-xl hover:bg-white/10 transition-colors cursor-pointer"
                aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize className="w-5 h-5"/> : <Maximize className="w-5 h-5"/>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
