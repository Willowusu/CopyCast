import React from 'react';
import { Podcast } from '../types';
import { PodcastCard } from './PodcastCard';

interface SubscriptionsViewProps {
  subscriptions: Podcast[];
  onSelectPodcast: (podcast: Podcast) => void;
  onToggleSubscribe: (podcast: Podcast) => void;
  newEpisodeIds: string[];
}

export const SubscriptionsView: React.FC<SubscriptionsViewProps> = ({
  subscriptions,
  onSelectPodcast,
  onToggleSubscribe,
  newEpisodeIds,
}) => {
  return (
    <div className="p-6 space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Subscriptions</h1>
        <p className="text-muted-foreground text-sm">{subscriptions.length} shows followed</p>
      </header>

      {subscriptions.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {subscriptions.map((p) => (
            <PodcastCard
              key={p.id}
              podcast={p}
              isSubscribed={true}
              onToggleSubscribe={() => onToggleSubscribe(p)}
              onClick={() => onSelectPodcast(p)}
              hasNewEpisode={newEpisodeIds.includes(p.id)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="h-20 w-20 bg-secondary rounded-full flex items-center justify-center">
            <span className="text-4xl">🎧</span>
          </div>
          <h2 className="text-xl font-bold">Your library is empty</h2>
          <p className="text-muted-foreground text-sm max-w-[200px]">
            Explore the search tab to find and subscribe to your favorite podcasts.
          </p>
        </div>
      )}
    </div>
  );
};
