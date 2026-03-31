import { Podcast, Episode } from '../types';

export const fetchFeed = async (url: string): Promise<any> => {
  const response = await fetch(`/api/rss?url=${encodeURIComponent(url)}`);
  if (!response.ok) throw new Error('Failed to fetch feed');
  return response.json();
};

export const searchPodcasts = async (query: string): Promise<Podcast[]> => {
  // Using iTunes Search API (it's CORS friendly)
  const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=podcast&limit=20`);
  const data = await response.json();
  return data.results.map((r: any) => ({
    id: String(r.collectionId),
    title: r.collectionName,
    author: r.artistName,
    description: r.primaryGenreName,
    image: r.artworkUrl600 || r.artworkUrl100,
    rssUrl: r.feedUrl,
  }));
};

export const getRecommendedPodcasts = async (category: string): Promise<Podcast[]> => {
  // Mocking recommendations for now, but using real iTunes data if possible
  // For simplicity, we'll search for specific keywords
  return searchPodcasts(category).then(results => results.slice(0, 5));
};
