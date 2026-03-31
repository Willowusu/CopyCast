import React from 'react';
import { Podcast } from '../types';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { PodcastCard } from './PodcastCard';
import { searchPodcasts, getRecommendedPodcasts } from '../services/rssService';
import { Search as SearchIcon, TrendingUp, Star, Award } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface SearchViewProps {
  onSelectPodcast: (podcast: Podcast) => void;
  subscriptions: Podcast[];
  onToggleSubscribe: (podcast: Podcast) => void;
}

const CATEGORIES = [
  'True Crime',
  'Technology',
  'Comedy',
  'News',
  'Science',
  'History',
  'Business',
  'Arts',
  'Music',
  'Sports',
];

export const SearchView: React.FC<SearchViewProps> = ({
  onSelectPodcast,
  subscriptions,
  onToggleSubscribe,
}) => {
  const [query, setQuery] = React.useState('');
  const [results, setResults] = React.useState<Podcast[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [trending, setTrending] = React.useState<Podcast[]>([]);
  const [featured, setFeatured] = React.useState<Podcast[]>([]);
  const [topCharts, setTopCharts] = React.useState<Podcast[]>([]);
  const [recommended, setRecommended] = React.useState<Podcast[]>([]);
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);

  React.useEffect(() => {
    setLoading(true);
    const promises = [
      getRecommendedPodcasts('trending'),
      getRecommendedPodcasts('featured'),
      getRecommendedPodcasts('top charts'),
    ];

    if (subscriptions.length > 0) {
      // Get recommendations based on the first subscription's genre/title
      promises.push(getRecommendedPodcasts(subscriptions[0].title));
    }

    Promise.all(promises).then(([t, f, tc, r]) => {
      setTrending(t);
      setFeatured(f);
      setTopCharts(tc);
      if (r) setRecommended(r);
      setLoading(false);
    });
  }, [subscriptions]);

  const handleSearch = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const res = await searchPodcasts(searchTerm);
    setResults(res);
    setLoading(false);
  };

  const onSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleCategoryClick = (category: string) => {
    const newCategory = selectedCategory === category ? null : category;
    setSelectedCategory(newCategory);
    if (newCategory) {
      setQuery(newCategory);
      handleSearch(newCategory);
    } else {
      setQuery('');
      setResults([]);
    }
  };

  const isSubscribed = (p: Podcast) => subscriptions.some((s) => s.id === p.id);

  return (
    <div className="p-6 space-y-8">
      <header className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-4xl font-bold tracking-tighter">Discover</h1>
          <p className="text-muted-foreground text-sm">Find your next favorite show.</p>
        </div>
        
        <form onSubmit={onSearchSubmit} className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search podcasts..."
            className="pl-10 h-12 bg-secondary/50 border-none rounded-2xl focus-visible:ring-primary"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        <div className="flex gap-2 overflow-x-auto pb-2 -mx-6 px-6 scrollbar-hide">
          {CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'secondary'}
              size="sm"
              className="rounded-full font-bold text-[10px] uppercase tracking-widest flex-shrink-0"
              onClick={() => handleCategoryClick(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>
      </header>

      {query && results.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight">
              {selectedCategory ? `Top in ${selectedCategory}` : 'Search Results'}
            </h2>
            <Button variant="ghost" size="sm" className="text-xs font-bold uppercase tracking-widest opacity-50" onClick={() => { setQuery(''); setResults([]); setSelectedCategory(null); }}>
              Clear
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {results.map((p) => (
              <PodcastCard
                key={p.id}
                podcast={p}
                isSubscribed={isSubscribed(p)}
                onToggleSubscribe={() => onToggleSubscribe(p)}
                onClick={() => onSelectPodcast(p)}
              />
            ))}
          </div>
        </section>
      ) : (
        <div className="space-y-10">
          {recommended.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                <h2 className="text-xl font-bold tracking-tight">Recommended for you</h2>
              </div>
              <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide">
                {recommended.map((p) => (
                  <div key={p.id} className="w-40 flex-shrink-0">
                    <PodcastCard
                      podcast={p}
                      isSubscribed={isSubscribed(p)}
                      onToggleSubscribe={() => onToggleSubscribe(p)}
                      onClick={() => onSelectPodcast(p)}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-bold tracking-tight">Trending</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide">
              {loading
                ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-40 rounded-2xl flex-shrink-0" />)
                : trending.map((p) => (
                    <div key={p.id} className="w-40 flex-shrink-0">
                      <PodcastCard
                        podcast={p}
                        isSubscribed={isSubscribed(p)}
                        onToggleSubscribe={() => onToggleSubscribe(p)}
                        onClick={() => onSelectPodcast(p)}
                      />
                    </div>
                  ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-500" />
              <h2 className="text-xl font-bold tracking-tight">Featured</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide">
              {loading
                ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-40 rounded-2xl flex-shrink-0" />)
                : featured.map((p) => (
                    <div key={p.id} className="w-40 flex-shrink-0">
                      <PodcastCard
                        podcast={p}
                        isSubscribed={isSubscribed(p)}
                        onToggleSubscribe={() => onToggleSubscribe(p)}
                        onClick={() => onSelectPodcast(p)}
                      />
                    </div>
                  ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-500" />
              <h2 className="text-xl font-bold tracking-tight">Top Charts</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide">
              {loading
                ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-48 w-40 rounded-2xl flex-shrink-0" />)
                : topCharts.map((p) => (
                    <div key={p.id} className="w-40 flex-shrink-0">
                      <PodcastCard
                        podcast={p}
                        isSubscribed={isSubscribed(p)}
                        onToggleSubscribe={() => onToggleSubscribe(p)}
                        onClick={() => onSelectPodcast(p)}
                      />
                    </div>
                  ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
