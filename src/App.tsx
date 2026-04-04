import React from 'react';
import { Layout } from './components/Layout';
import { HomeView } from './components/HomeView';
import { SearchView } from './components/SearchView';
import { SubscriptionsView } from './components/SubscriptionsView';
import { BookmarksView } from './components/BookmarksView';
import { SettingsView } from './components/SettingsView';
import { PodcastPlayer } from './components/PodcastPlayer';
import { AppState, Episode, Podcast } from './types';
import { loadState, saveState } from './services/storage';
import { AnimatePresence } from 'motion/react';
import { fetchFeed } from './services/rssService';
import { EpisodeItem } from './components/EpisodeItem';
import { Button } from './components/ui/button';
import { ChevronLeft } from 'lucide-react';

export default function App() {
  const [state, setState] = React.useState<AppState>(loadState());
  const [activeTab, setActiveTab] = React.useState('home');
  const [currentEpisode, setCurrentEpisode] = React.useState<Episode | null>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isPlayerOpen, setIsPlayerOpen] = React.useState(false);
  const [selectedPodcast, setSelectedPodcast] = React.useState<Podcast | null>(null);
  const [podcastEpisodes, setPodcastEpisodes] = React.useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [playbackRate, setPlaybackRate] = React.useState(1);
  const [sleepTimer, setSleepTimer] = React.useState<number | null>(null);
  const [newEpisodeIds, setNewEpisodeIds] = React.useState<string[]>([]);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const audioContextRef = React.useRef<AudioContext | null>(null);
  const sourceNodeRef = React.useRef<MediaElementAudioSourceNode | null>(null);
  const compressorNodeRef = React.useRef<DynamicsCompressorNode | null>(null);

  React.useEffect(() => {
    if (audioRef.current && state.volumeNormalization) {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        sourceNodeRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
        compressorNodeRef.current = audioContextRef.current.createDynamicsCompressor();
        
        // Configure compressor for normalization
        compressorNodeRef.current.threshold.setValueAtTime(-24, audioContextRef.current.currentTime);
        compressorNodeRef.current.knee.setValueAtTime(30, audioContextRef.current.currentTime);
        compressorNodeRef.current.ratio.setValueAtTime(12, audioContextRef.current.currentTime);
        compressorNodeRef.current.attack.setValueAtTime(0.003, audioContextRef.current.currentTime);
        compressorNodeRef.current.release.setValueAtTime(0.25, audioContextRef.current.currentTime);
      }

      if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
      }

      sourceNodeRef.current?.disconnect();
      sourceNodeRef.current?.connect(compressorNodeRef.current!);
      compressorNodeRef.current?.connect(audioContextRef.current.destination);
    } else if (sourceNodeRef.current && audioContextRef.current) {
      sourceNodeRef.current.disconnect();
      sourceNodeRef.current.connect(audioContextRef.current.destination);
    }
  }, [state.volumeNormalization]);

  React.useEffect(() => {
    if (state.subscriptions.length > 0) {
      const checkNewEpisodes = async () => {
        const now = Date.now();
        const oneDayAgo = now - 24 * 60 * 60 * 1000;
        
        const results = await Promise.all(
          state.subscriptions.map(async (p) => {
            try {
              const feed = await fetchFeed(p.rssUrl);
              const latestEpisode = feed.items[0];
              const pubDate = new Date(latestEpisode.pubDate).getTime();
              return pubDate > oneDayAgo ? p.id : null;
            } catch (e) {
              return null;
            }
          })
        );
        
        setNewEpisodeIds(results.filter((id): id is string => id !== null));
      };

      checkNewEpisodes();
      // Check every hour
      const interval = setInterval(checkNewEpisodes, 60 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [state.subscriptions]);

  React.useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (sleepTimer !== null && isPlaying) {
      interval = setInterval(() => {
        setSleepTimer((prev) => {
          if (prev === null || prev <= 0) {
            setIsPlaying(false);
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [sleepTimer, isPlaying]);

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setState((prev) => ({
          ...prev,
          totalListeningSeconds: prev.totalListeningSeconds + 5,
        }));
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  React.useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
          audioContextRef.current.resume();
        }
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentEpisode]);

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const time = audioRef.current.currentTime;
      setCurrentTime(time);
      
      // Automatically mark as played if > 95% complete
      if (currentEpisode && duration > 0 && time / duration > 0.95) {
        if (!state.playedEpisodeIds.includes(currentEpisode.id)) {
          handleTogglePlayed(currentEpisode.id);
        }
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSkip = (seconds: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime += seconds;
    }
  };

  const handleSeek = (value: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = value;
      setCurrentTime(value);
    }
  };

  React.useEffect(() => {
    saveState(state);
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state]);

  const handleToggleSubscribe = (podcast: Podcast) => {
    setState((prev) => {
      const isSubscribed = prev.subscriptions.some((s) => s.id === podcast.id);
      if (isSubscribed) {
        return { ...prev, subscriptions: prev.subscriptions.filter((s) => s.id !== podcast.id) };
      } else {
        return { ...prev, subscriptions: [...prev.subscriptions, podcast] };
      }
    });
  };

  const handleToggleBookmark = (episode: Episode) => {
    setState((prev) => {
      const isBookmarked = prev.bookmarks.some((b) => b.id === episode.id);
      if (isBookmarked) {
        return { ...prev, bookmarks: prev.bookmarks.filter((b) => b.id !== episode.id) };
      } else {
        return { ...prev, bookmarks: [...prev.bookmarks, episode] };
      }
    });
  };

  const handleTogglePlayed = (episodeId: string) => {
    setState((prev) => {
      const isPlayed = prev.playedEpisodeIds.includes(episodeId);
      if (isPlayed) {
        return { ...prev, playedEpisodeIds: prev.playedEpisodeIds.filter((id) => id !== episodeId) };
      } else {
        return { ...prev, playedEpisodeIds: [...prev.playedEpisodeIds, episodeId] };
      }
    });
  };

  const handleAddToQueue = (episode: Episode) => {
    setState((prev) => {
      if (prev.queue.some((e) => e.id === episode.id)) return prev;
      return { ...prev, queue: [...prev.queue, episode] };
    });
  };

  const handleRemoveFromQueue = (episodeId: string) => {
    setState((prev) => ({
      ...prev,
      queue: prev.queue.filter((e) => e.id !== episodeId),
    }));
  };

  const handlePlayEpisode = (episode: Episode) => {
    if (currentEpisode?.id !== episode.id) {
      setCurrentTime(0);
      setDuration(0);
    }
    setCurrentEpisode(episode);
    setIsPlaying(true);
    setState((prev) => ({
      ...prev,
      queue: prev.queue.filter((e) => e.id !== episode.id),
      history: [{ episodeId: episode.id, timestamp: Date.now(), podcastId: episode.podcastId }, ...prev.history].slice(0, 100),
    }));
  };

  const handlePlayNextInQueue = () => {
    if (state.queue.length > 0) {
      const nextEpisode = state.queue[0];
      handlePlayEpisode(nextEpisode);
    } else {
      setIsPlaying(false);
    }
  };

  const handleSelectPodcast = async (podcast: Podcast) => {
    setSelectedPodcast(podcast);
    setLoadingEpisodes(true);
    try {
      const feed = await fetchFeed(podcast.rssUrl);
      const episodes = feed.items.map((item: any) => {
        const itemImage = typeof item.itunes?.image === 'string' 
          ? item.itunes.image 
          : (item.itunes?.image?.href || item.itunes?.image?.url);
        
        return {
          id: item.guid || item.link,
          podcastId: podcast.id,
          podcastTitle: podcast.title,
          title: item.title,
          description: item.content || item.summary || '',
          pubDate: item.pubDate,
          audioUrl: item.enclosure?.url,
          image: itemImage || podcast.image,
        };
      });
      setPodcastEpisodes(episodes);
    } catch (error) {
      console.error('Failed to fetch episodes:', error);
    } finally {
      setLoadingEpisodes(false);
    }
  };

  const renderTabContent = () => {
    if (selectedPodcast) {
      return (
        <div className="scrollbar-hide">
          {/* Sticky Header */}
          <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-xl border-b border-border/50">
            <div className="relative h-48 overflow-hidden">
              <img
                src={selectedPodcast.image}
                alt={selectedPodcast.title}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-4 left-4 z-50 bg-background/40 backdrop-blur-xl rounded-full text-foreground"
                onClick={() => setSelectedPodcast(null)}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
            </div>

            <div className="px-6 -mt-8 relative z-10 space-y-4 pb-6">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold tracking-tighter leading-tight line-clamp-1">{selectedPodcast.title}</h2>
                <p className="text-sm text-muted-foreground font-medium line-clamp-1">{selectedPodcast.author}</p>
              </div>
              
              <Button
                className="w-full rounded-2xl font-bold h-12 text-base shadow-lg shadow-primary/20"
                variant={state.subscriptions.some((s) => s.id === selectedPodcast.id) ? 'secondary' : 'default'}
                onClick={() => handleToggleSubscribe(selectedPodcast)}
              >
                {state.subscriptions.some((s) => s.id === selectedPodcast.id) ? 'Subscribed' : 'Subscribe'}
              </Button>
            </div>
          </div>

          {/* Scrollable Content (About + Episodes) */}
          <div className="px-6 pt-8 pb-40 space-y-10">
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">About</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {selectedPodcast.description}
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground/60">Episodes</h3>
                <span className="text-[10px] font-bold px-2 py-1 bg-secondary rounded-full text-muted-foreground">
                  {podcastEpisodes.length} total
                </span>
              </div>
              
              {loadingEpisodes ? (
                <div className="space-y-4">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-24 bg-secondary/30 rounded-2xl animate-pulse" />
                  ))}
                </div>
              ) : (
                <div className="space-y-1">
                  {podcastEpisodes.map((episode) => (
                    <EpisodeItem
                      key={episode.id}
                      episode={episode}
                      onPlay={() => handlePlayEpisode(episode)}
                      onAddToQueue={() => handleAddToQueue(episode)}
                      isPlayed={state.playedEpisodeIds.includes(episode.id)}
                      onTogglePlayed={() => handleTogglePlayed(episode.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomeView
            subscriptions={state.subscriptions}
            onPlay={handlePlayEpisode}
            onAddToQueue={handleAddToQueue}
            onSelectPodcast={handleSelectPodcast}
            onToggleSubscribe={handleToggleSubscribe}
            playedEpisodeIds={state.playedEpisodeIds}
            onTogglePlayed={handleTogglePlayed}
          />
        );
      case 'search':
        return (
          <SearchView
            onSelectPodcast={handleSelectPodcast}
            subscriptions={state.subscriptions}
            onToggleSubscribe={handleToggleSubscribe}
          />
        );
      case 'subscriptions':
        return (
          <SubscriptionsView
            subscriptions={state.subscriptions}
            onSelectPodcast={handleSelectPodcast}
            onToggleSubscribe={handleToggleSubscribe}
            newEpisodeIds={newEpisodeIds}
          />
        );
      case 'bookmarks':
        return (
          <BookmarksView
            bookmarks={state.bookmarks}
            onPlay={handlePlayEpisode}
            onAddToQueue={handleAddToQueue}
            playedEpisodeIds={state.playedEpisodeIds}
            onTogglePlayed={handleTogglePlayed}
          />
        );
      case 'settings':
        return (
          <SettingsView
            state={state}
            onToggleTheme={() => setState((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }))}
            onToggleNormalization={() => setState((prev) => ({ ...prev, volumeNormalization: !prev.volumeNormalization }))}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={(tab) => {
        setActiveTab(tab);
        setSelectedPodcast(null);
      }}
      currentEpisode={currentEpisode}
      isPlaying={isPlaying}
      onTogglePlay={() => setIsPlaying(!isPlaying)}
      onOpenPlayer={() => setIsPlayerOpen(true)}
      hasNewEpisodes={newEpisodeIds.length > 0}
    >
      {renderTabContent()}

      <AnimatePresence>
        {isPlayerOpen && currentEpisode && (
          <PodcastPlayer
            episode={currentEpisode}
            isPlaying={isPlaying}
            onTogglePlay={() => setIsPlaying(!isPlaying)}
            onClose={() => setIsPlayerOpen(false)}
            isBookmarked={state.bookmarks.some((b) => b.id === currentEpisode.id)}
            onToggleBookmark={() => handleToggleBookmark(currentEpisode)}
            isPlayed={state.playedEpisodeIds.includes(currentEpisode.id)}
            onTogglePlayed={() => handleTogglePlayed(currentEpisode.id)}
            currentTime={currentTime}
            duration={duration}
            onSeek={handleSeek}
            onSkip={handleSkip}
            playbackRate={playbackRate}
            onPlaybackRateChange={setPlaybackRate}
            sleepTimer={sleepTimer}
            onSleepTimerChange={setSleepTimer}
            queue={state.queue}
            onRemoveFromQueue={handleRemoveFromQueue}
            onPlayFromQueue={handlePlayEpisode}
          />
        )}
      </AnimatePresence>

      <audio
        ref={audioRef}
        src={currentEpisode?.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handlePlayNextInQueue}
      />
    </Layout>
  );
}
