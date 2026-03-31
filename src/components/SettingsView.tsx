import React from 'react';
import { AppState, Podcast } from '../types';
import { Button } from './ui/button';
import { Separator } from './ui/separator';
import { Moon, Sun, BarChart2, Clock, Headphones } from 'lucide-react';

interface SettingsViewProps {
  state: AppState;
  onToggleTheme: () => void;
  onToggleNormalization: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ state, onToggleTheme, onToggleNormalization }) => {
  const totalMinutes = Math.floor(state.totalListeningSeconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // Get top podcasts from history
  const podcastCounts = state.history.reduce((acc, h) => {
    acc[h.podcastId] = (acc[h.podcastId] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const topPodcasts = (Object.entries(podcastCounts) as [string, number][])
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => state.subscriptions.find((s) => s.id === id))
    .filter(Boolean) as Podcast[];

  return (
    <div className="p-6 space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
      </header>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Stats</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-secondary/50 p-4 rounded-2xl space-y-2">
            <Clock className="h-5 w-5 text-primary" />
            <div className="text-2xl font-bold tracking-tighter">
              {hours}h {minutes}m
            </div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Listening Time</p>
          </div>
          <div className="bg-secondary/50 p-4 rounded-2xl space-y-2">
            <Headphones className="h-5 w-5 text-primary" />
            <div className="text-2xl font-bold tracking-tighter">{state.history.length}</div>
            <p className="text-[10px] text-muted-foreground uppercase font-bold">Episodes Played</p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Top Podcasts</h2>
        {topPodcasts.length > 0 ? (
          <div className="space-y-3">
            {topPodcasts.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 bg-secondary/30 p-3 rounded-xl">
                <span className="text-lg font-bold text-primary/50 w-6">0{i + 1}</span>
                <img src={p.image} alt={p.title} className="h-10 w-10 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold truncate">{p.title}</h4>
                  <p className="text-xs text-muted-foreground truncate">{p.author}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground italic">Start listening to see your top shows.</p>
        )}
      </section>

      <Separator />

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Audio</h2>
        <div className="flex items-center justify-between bg-secondary/50 p-4 rounded-2xl">
          <div className="flex items-center gap-3">
            <BarChart2 className="h-5 w-5 text-primary" />
            <div className="flex flex-col">
              <span className="text-sm font-bold">Volume Normalization</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Smart Loudness Control</span>
            </div>
          </div>
          <Button
            variant={state.volumeNormalization ? 'default' : 'outline'}
            size="sm"
            className="rounded-full px-6"
            onClick={onToggleNormalization}
          >
            {state.volumeNormalization ? 'Enabled' : 'Enable'}
          </Button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Appearance</h2>
        <div className="flex items-center justify-between bg-secondary/50 p-4 rounded-2xl">
          <div className="flex items-center gap-3">
            {state.theme === 'dark' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            <span className="text-sm font-bold">Dark Mode</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="rounded-full px-6"
            onClick={onToggleTheme}
          >
            {state.theme === 'dark' ? 'Disable' : 'Enable'}
          </Button>
        </div>
      </section>

      <section className="pt-8 text-center">
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">CopyCast v1.0.0</p>
      </section>
    </div>
  );
};
