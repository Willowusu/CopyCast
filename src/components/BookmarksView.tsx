import React from 'react';
import { Episode } from '../types';
import { EpisodeItem } from './EpisodeItem';

interface BookmarksViewProps {
  bookmarks: Episode[];
  onPlay: (episode: Episode) => void;
  onAddToQueue: (episode: Episode) => void;
  playedEpisodeIds: string[];
  onTogglePlayed: (episodeId: string) => void;
}

export const BookmarksView: React.FC<BookmarksViewProps> = ({ 
  bookmarks, 
  onPlay, 
  onAddToQueue,
  playedEpisodeIds,
  onTogglePlayed
}) => {
  return (
    <div className="p-6 space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Saved</h1>
        <p className="text-muted-foreground text-sm">{bookmarks.length} episodes bookmarked</p>
      </header>

      {bookmarks.length > 0 ? (
        <div className="space-y-1">
          {bookmarks.map((episode) => (
            <EpisodeItem
              key={episode.id}
              episode={episode}
              onPlay={() => onPlay(episode)}
              onAddToQueue={() => onAddToQueue(episode)}
              isPlayed={playedEpisodeIds.includes(episode.id)}
              onTogglePlayed={() => onTogglePlayed(episode.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="h-20 w-20 bg-secondary rounded-full flex items-center justify-center">
            <span className="text-4xl">🔖</span>
          </div>
          <h2 className="text-xl font-bold">No saved episodes</h2>
          <p className="text-muted-foreground text-sm max-w-[200px]">
            Save episodes you want to listen to later by clicking the bookmark icon.
          </p>
        </div>
      )}
    </div>
  );
};
