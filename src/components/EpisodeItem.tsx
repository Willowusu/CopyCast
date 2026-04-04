import React from 'react';
import { Episode } from '../types';
import { Button } from './ui/button';
import { Play, Plus, CheckCircle2, MoreVertical, Check, History } from 'lucide-react';
import { format } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

interface EpisodeItemProps {
  episode: Episode;
  onPlay: () => void;
  onAddToQueue?: () => void;
  isPlayed?: boolean;
  onTogglePlayed?: () => void;
}

export const EpisodeItem: React.FC<EpisodeItemProps> = ({ 
  episode, 
  onPlay, 
  onAddToQueue,
  isPlayed,
  onTogglePlayed
}) => {
  return (
    <div className={`flex items-center gap-4 py-4 border-b border-border/50 group transition-opacity ${isPlayed ? 'opacity-60' : ''}`}>
      <div className="relative h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden">
        <img
          src={episode.image || 'https://picsum.photos/seed/podcast/100/100'}
          alt={episode.title}
          className="h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />
        <Button
          size="icon"
          variant="secondary"
          className="absolute inset-0 m-auto h-8 w-8 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={onPlay}
        >
          <Play className="h-4 w-4 fill-current" />
        </Button>
        {isPlayed && (
          <div className="absolute top-1 right-1 bg-background/80 backdrop-blur-sm rounded-full p-0.5">
            <CheckCircle2 className="h-3 w-3 text-primary" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {format(new Date(episode.pubDate), 'MMM dd')}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary truncate">
            {episode.podcastTitle}
          </span>
          {isPlayed && (
            <span className="text-[8px] font-black uppercase tracking-tighter bg-primary/10 text-primary px-1 rounded-sm">
              Played
            </span>
          )}
        </div>
        <h4 className={`text-sm font-bold line-clamp-1 mb-1 group-hover:text-primary transition-colors ${isPlayed ? 'line-through decoration-primary/30' : ''}`}>
          {episode.title}
        </h4>
        <p className="text-xs text-muted-foreground line-clamp-1 opacity-70">
          {episode.description.replace(/<[^>]*>?/gm, '')}
        </p>
      </div>
      <div className="flex items-center gap-1">
        {onAddToQueue && (
          <Button
            size="icon"
            variant="ghost"
            className="h-10 w-10 rounded-full hover:bg-primary/10 hover:text-primary hidden sm:flex"
            onClick={(e) => {
              e.stopPropagation();
              onAddToQueue();
            }}
          >
            <Plus className="h-5 w-5" />
          </Button>
        )}
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              className="h-10 w-10 rounded-full hover:bg-primary/10 hover:text-primary"
            >
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 rounded-xl">
            <DropdownMenuItem onClick={onPlay} className="gap-2">
              <Play className="h-4 w-4" /> Play Episode
            </DropdownMenuItem>
            {onAddToQueue && (
              <DropdownMenuItem onClick={onAddToQueue} className="gap-2">
                <Plus className="h-4 w-4" /> Add to Queue
              </DropdownMenuItem>
            )}
            {onTogglePlayed && (
              <DropdownMenuItem onClick={onTogglePlayed} className="gap-2">
                {isPlayed ? (
                  <><History className="h-4 w-4" /> Mark as Unplayed</>
                ) : (
                  <><Check className="h-4 w-4" /> Mark as Played</>
                )}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          size="icon"
          variant="ghost"
          className="h-10 w-10 rounded-full hover:bg-primary/10 hover:text-primary"
          onClick={onPlay}
        >
          <Play className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
};
