export interface Podcast {
  id: string;
  title: string;
  author: string;
  description: string;
  image: string;
  rssUrl: string;
  category?: string;
}

export interface Episode {
  id: string;
  podcastId: string;
  podcastTitle: string;
  title: string;
  description: string;
  pubDate: string;
  audioUrl: string;
  duration?: string;
  image?: string;
}

export interface AppState {
  subscriptions: Podcast[];
  bookmarks: Episode[];
  history: { episodeId: string; timestamp: number; podcastId: string }[];
  queue: Episode[];
  theme: 'light' | 'dark';
  totalListeningSeconds: number;
  volumeNormalization: boolean;
  playedEpisodeIds: string[];
}
