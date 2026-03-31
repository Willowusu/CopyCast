import React from 'react';
import { Home, Search, Library, Bookmark, Settings, Play, Pause, ChevronUp } from 'lucide-react';
import { Button } from './ui/button';
import { Episode } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentEpisode: Episode | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onOpenPlayer: () => void;
  hasNewEpisodes?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  activeTab,
  onTabChange,
  currentEpisode,
  isPlaying,
  onTogglePlay,
  onOpenPlayer,
  hasNewEpisodes,
}) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'subscriptions', icon: Library, label: 'Library', badge: hasNewEpisodes },
    { id: 'bookmarks', icon: Bookmark, label: 'Saved' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden">
      <main className="flex-1 overflow-y-auto pb-32">
        {children}
      </main>

      <AnimatePresence>
        {currentEpisode && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            exit={{ y: 100 }}
            className="fixed bottom-[72px] left-4 right-4 z-40"
          >
            <div
              className="bg-card border border-border shadow-2xl rounded-2xl p-3 flex items-center gap-3 cursor-pointer"
              onClick={onOpenPlayer}
            >
              <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0">
                <img
                  src={currentEpisode.image || 'https://picsum.photos/seed/podcast/100/100'}
                  alt={currentEpisode.title}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold truncate">{currentEpisode.title}</h4>
                <p className="text-[10px] text-muted-foreground truncate">{currentEpisode.podcastTitle}</p>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-10 w-10 rounded-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePlay();
                  }}
                >
                  {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 fill-current" />}
                </Button>
                <ChevronUp className="h-4 w-4 text-muted-foreground mr-2" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="fixed bottom-0 left-0 right-0 h-[72px] bg-background/80 backdrop-blur-xl border-t border-border/50 flex items-center justify-around px-4 z-50">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-center gap-1 transition-all relative ${
              activeTab === tab.id ? 'text-primary scale-110' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className={`h-6 w-6 ${activeTab === tab.id ? 'fill-primary/20' : ''}`} />
            {tab.badge && (
              <span className="absolute top-0 right-0 h-2 w-2 bg-primary rounded-full border-2 border-background" />
            )}
            <span className="text-[10px] font-bold uppercase tracking-tighter">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
