import React from 'react';
import { Episode } from '../types';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Play, Pause, SkipBack, SkipForward, ChevronDown, Bookmark, BookmarkCheck, Timer, Gauge, ListMusic, FileText, X, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';
import { motion, AnimatePresence } from 'motion/react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface PlayerProps {
  episode: Episode | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onClose: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  isPlayed: boolean;
  onTogglePlayed: () => void;
  currentTime: number;
  duration: number;
  onSeek: (value: number) => void;
  onSkip: (seconds: number) => void;
  playbackRate: number;
  onPlaybackRateChange: (rate: number) => void;
  sleepTimer: number | null;
  onSleepTimerChange: (seconds: number | null) => void;
  queue: Episode[];
  onRemoveFromQueue: (episodeId: string) => void;
  onPlayFromQueue: (episode: Episode) => void;
}

const formatTime = (seconds: number) => {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const formatSleepTimer = (seconds: number | null) => {
  if (seconds === null) return null;
  const mins = Math.ceil(seconds / 60);
  return `${mins}m`;
};

export const PodcastPlayer: React.FC<PlayerProps> = ({
  episode,
  isPlaying,
  onTogglePlay,
  onClose,
  isBookmarked,
  onToggleBookmark,
  isPlayed,
  onTogglePlayed,
  currentTime,
  duration,
  onSeek,
  onSkip,
  playbackRate,
  onPlaybackRateChange,
  sleepTimer,
  onSleepTimerChange,
  queue,
  onRemoveFromQueue,
  onPlayFromQueue,
}) => {
  const [view, setView] = React.useState<'notes' | 'queue'>('notes');
  if (!episode) return null;

  const sleepTimerOptions = [
    { label: 'Off', value: null },
    { label: '15 minutes', value: 15 * 60 },
    { label: '30 minutes', value: 30 * 60 },
    { label: '45 minutes', value: 45 * 60 },
    { label: '60 minutes', value: 60 * 60 },
    { label: 'End of Episode', value: Math.max(0, duration - currentTime) },
  ];

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-background flex flex-col p-6"
    >
      <div className="flex justify-between items-center mb-8">
        <Button variant="ghost" size="icon" onClick={onClose}>
          <ChevronDown className="h-6 w-6" />
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className={`gap-2 font-bold text-xs uppercase tracking-widest ${view === 'queue' ? 'text-primary' : ''}`}
            onClick={() => setView(view === 'notes' ? 'queue' : 'notes')}
          >
            {view === 'notes' ? <ListMusic className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
            {view === 'notes' ? `Queue (${queue.length})` : 'Notes'}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2 font-bold text-xs uppercase tracking-widest">
                <Timer className={`h-4 w-4 ${sleepTimer ? 'text-primary animate-pulse' : ''}`} />
                {formatSleepTimer(sleepTimer) || 'Timer'}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl">
              {sleepTimerOptions.map((opt) => (
                <DropdownMenuItem
                  key={opt.label}
                  onClick={() => onSleepTimerChange(opt.value)}
                  className="font-bold text-xs uppercase tracking-widest"
                >
                  {opt.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-2 font-bold text-xs uppercase tracking-widest">
                <Gauge className="h-4 w-4" />
                {playbackRate}x
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-32 rounded-xl">
              {speedOptions.map((speed) => (
                <DropdownMenuItem
                  key={speed}
                  onClick={() => onPlaybackRateChange(speed)}
                  className="font-bold text-xs uppercase tracking-widest"
                >
                  {speed}x
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="ghost" size="icon" onClick={onTogglePlayed} className={isPlayed ? 'text-primary' : ''}>
            <CheckCircle2 className={`h-6 w-6 ${isPlayed ? 'fill-primary/20' : ''}`} />
          </Button>

          <Button variant="ghost" size="icon" onClick={onToggleBookmark}>
            {isBookmarked ? <BookmarkCheck className="h-6 w-6 text-primary" /> : <Bookmark className="h-6 w-6" />}
          </Button>
        </div>
      </div>

      <div className="flex flex-col flex-1 overflow-hidden">
        <div className="mb-2">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">
            {format(new Date(episode.pubDate), 'MMM dd, yyyy')}
          </span>
        </div>
        <div className="mb-4">
          <h3 className="text-sm text-muted-foreground font-medium">{episode.podcastTitle}</h3>
        </div>
        <div className="mb-12">
          <h1 className="text-4xl font-bold leading-tight line-clamp-4">{episode.title}</h1>
        </div>

        <div className="space-y-8 mt-auto mb-12">
          <div className="space-y-3">
            <Slider
              value={[currentTime]}
              max={duration || 100}
              step={1}
              onValueChange={(val) => onSeek(val[0])}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground font-mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          <div className="flex justify-center items-center gap-8">
            <div className="relative">
              <Button variant="ghost" size="icon" className="h-14 w-14" onClick={() => onSkip(-15)}>
                <SkipBack className="h-10 w-10" />
              </Button>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-bold opacity-50">15s</span>
            </div>
            <Button
              size="icon"
              className="h-24 w-24 rounded-full bg-primary text-primary-foreground shadow-2xl"
              onClick={onTogglePlay}
            >
              {isPlaying ? <Pause className="h-12 w-12" /> : <Play className="h-12 w-12 ml-1" />}
            </Button>
            <div className="relative">
              <Button variant="ghost" size="icon" className="h-14 w-14" onClick={() => onSkip(15)}>
                <SkipForward className="h-10 w-10" />
              </Button>
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-bold opacity-50">15s</span>
            </div>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 pb-8 scrollbar-hide">
          <AnimatePresence mode="wait">
            {view === 'notes' ? (
              <motion.div
                key="notes"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <h4 className="text-xs font-bold uppercase tracking-widest mb-4 opacity-50">Episode Notes</h4>
                <div
                  className="text-sm text-muted-foreground leading-relaxed prose prose-invert"
                  dangerouslySetInnerHTML={{ __html: episode.description }}
                />
              </motion.div>
            ) : (
              <motion.div
                key="queue"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <h4 className="text-xs font-bold uppercase tracking-widest mb-4 opacity-50">Up Next</h4>
                {queue.length > 0 ? (
                  <div className="space-y-2">
                    {queue.map((q) => (
                      <div key={q.id} className="flex items-center gap-3 bg-secondary/30 p-3 rounded-xl group">
                        <img src={q.image} alt={q.title} className="h-10 w-10 rounded-lg object-cover" />
                        <div className="flex-1 min-w-0 cursor-pointer" onClick={() => onPlayFromQueue(q)}>
                          <h5 className="text-xs font-bold truncate group-hover:text-primary transition-colors">{q.title}</h5>
                          <p className="text-[10px] text-muted-foreground truncate">{q.podcastTitle}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => onRemoveFromQueue(q.id)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">Your queue is empty.</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
