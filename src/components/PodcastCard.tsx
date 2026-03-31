import React from 'react';
import { Podcast } from '../types';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Plus, Check } from 'lucide-react';

interface PodcastCardProps {
  podcast: Podcast;
  isSubscribed: boolean;
  onToggleSubscribe: () => void;
  onClick: () => void;
  hasNewEpisode?: boolean;
}

export const PodcastCard: React.FC<PodcastCardProps> = ({
  podcast,
  isSubscribed,
  onToggleSubscribe,
  onClick,
  hasNewEpisode,
}) => {
  return (
    <Card
      className="group relative overflow-hidden border-none bg-secondary/50 hover:bg-secondary transition-all cursor-pointer"
      onClick={onClick}
    >
      <CardContent className="p-0">
        <div className="aspect-square relative">
          <img
            src={podcast.image}
            alt={podcast.title}
            className="w-full h-full object-cover transition-transform group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          {hasNewEpisode && (
            <div className="absolute top-2 left-2 z-10">
              <span className="bg-primary text-primary-foreground text-[8px] font-black px-1.5 py-0.5 rounded-sm tracking-tighter animate-pulse">
                NEW
              </span>
            </div>
          )}
          <div className="absolute top-2 right-2">
            <Button
              size="icon"
              variant={isSubscribed ? 'secondary' : 'default'}
              className="h-8 w-8 rounded-full shadow-lg"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSubscribe();
              }}
            >
              {isSubscribed ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            </Button>
          </div>
        </div>
        <div className="p-3">
          <h3 className="font-bold text-sm line-clamp-1">{podcast.title}</h3>
          <p className="text-xs text-muted-foreground line-clamp-1">{podcast.author}</p>
        </div>
      </CardContent>
    </Card>
  );
};
