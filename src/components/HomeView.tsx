import React from 'react';
import { Episode, Podcast } from '../types';
import { EpisodeItem } from './EpisodeItem';
import { PodcastCard } from './PodcastCard';
import { fetchFeed } from '../services/rssService';
import { Skeleton } from './ui/skeleton';

interface HomeViewProps {
  subscriptions: Podcast[];
  onPlay: (episode: Episode) => void;
  onAddToQueue: (episode: Episode) => void;
  onSelectPodcast: (podcast: Podcast) => void;
  onToggleSubscribe: (podcast: Podcast) => void;
  playedEpisodeIds: string[];
  onTogglePlayed: (episodeId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  subscriptions,
  onPlay,
  onAddToQueue,
  onSelectPodcast,
  onToggleSubscribe,
  playedEpisodeIds,
  onTogglePlayed,
}) => {
  const [episodes, setEpisodes] = React.useState<Episode[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [suggested, setSuggested] = React.useState<Podcast[]>([]);

  React.useEffect(() => {
    if (subscriptions.length > 0) {
      setLoading(true);
      Promise.all(
        subscriptions.map((p) =>
          fetchFeed(p.rssUrl).then((feed) =>
            feed.items.slice(0, 20).map((item: any) => {
              const itemImage = typeof item.itunes?.image === 'string' 
                ? item.itunes.image 
                : (item.itunes?.image?.href || item.itunes?.image?.url);
              
              return {
                id: item.guid || item.link,
                podcastId: p.id,
                podcastTitle: p.title,
                title: item.title,
                description: item.content || item.summary || '',
                pubDate: item.pubDate,
                audioUrl: item.enclosure?.url,
                image: itemImage || p.image,
              };
            })
          )
        )
      )
        .then((results) => {
          const flat = results.flat().sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());
          setEpisodes(flat.slice(0, 50));
        })
        .finally(() => setLoading(false));
    } else {
      // Suggested podcasts if no subscriptions
      const suggestions = [
        { id: '1', title: 'The Daily', author: 'The New York Times', description: 'News', image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/37/86/55/3786550a-f027-f47a-243e-c689620b7280/mza_10793132049615598587.jpg/600x600bb.jpg', rssUrl: 'https://feeds.simplecast.com/54nAGpIl' },
        { id: '2', title: 'Reply All', author: 'Gimlet', description: 'Tech', image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts112/v4/95/92/7d/95927d6d-2f08-b769-923c-755745e43a99/mza_13337965383569567990.jpg/600x600bb.jpg', rssUrl: 'https://feeds.megaphone.fm/replyall' },
        { id: '3', title: 'Radiolab', author: 'WNYC Studios', description: 'Science', image: 'https://is1-ssl.mzstatic.com/image/thumb/Podcasts116/v4/8a/7d/7d/8a7d7d2d-2f08-b769-923c-755745e43a99/mza_13337965383569567990.jpg/600x600bb.jpg', rssUrl: 'https://feeds.wnyc.org/radiolab' },
      ];
      setSuggested(suggestions);
    }
  }, [subscriptions]);

  return (
    <div className="p-6 space-y-8">
      <header>
        <h1 className="text-4xl font-bold tracking-tighter">CopyCast</h1>
        <p className="text-muted-foreground text-sm">Your minimal audio companion.</p>
      </header>

      {subscriptions.length > 0 ? (
        <section className="space-y-4">
          <h2 className="text-xl font-bold tracking-tight">Latest Episodes</h2>
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex gap-4 items-center">
                  <Skeleton className="h-16 w-16 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1">
              {episodes.map((episode) => (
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
          )}
        </section>
      ) : (
        <section className="space-y-6">
          <div className="bg-secondary/30 rounded-3xl p-8 text-center space-y-4 border border-border/50">
            <h2 className="text-2xl font-bold tracking-tight">Start your journey</h2>
            <p className="text-muted-foreground text-sm max-w-[240px] mx-auto">
              Subscribe to your favorite shows to see the latest episodes here.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-bold tracking-tight">Suggested for you</h3>
            <div className="grid grid-cols-2 gap-4">
              {suggested.map((p) => (
                <PodcastCard
                  key={p.id}
                  podcast={p}
                  isSubscribed={false}
                  onToggleSubscribe={() => onToggleSubscribe(p)}
                  onClick={() => onSelectPodcast(p)}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
