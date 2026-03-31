import React from 'react';
import { Episode } from '../types';
import { Button } from './ui/button';
import { Play, Plus } from 'lucide-react';
import { format } from 'date-fns';

interface EpisodeItemProps {
  episode: Episode;
  onPlay: () => void;
  onAddToQueue?: () => void;
}

export const EpisodeItem: React.FC<EpisodeItemProps> = ({ episode, onPlay, onAddToQueue }) => {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-border/50 group">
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
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {format(new Date(episode.pubDate), 'MMM dd')}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary truncate">
            {episode.podcastTitle}
          </span>
        </div>
        <h4 className="text-sm font-bold line-clamp-1 mb-1 group-hover:text-primary transition-colors">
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
            className="h-10 w-10 rounded-full hover:bg-primary/10 hover:text-primary"
            onClick={(e) => {
              e.stopPropagation();
              onAddToQueue();
            }}
          >
            <Plus className="h-5 w-5" />
          </Button>
        )}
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
