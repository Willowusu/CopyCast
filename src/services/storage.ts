import { AppState, Podcast, Episode } from '../types';

const STORAGE_KEY = 'copycast_state';

const initialState: AppState = {
  subscriptions: [],
  bookmarks: [],
  history: [],
  queue: [],
  theme: 'light',
  totalListeningSeconds: 0,
  volumeNormalization: false,
  playedEpisodeIds: [],
};

export const loadState = (): AppState => {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return initialState;
  try {
    const parsed = JSON.parse(saved);
    return { ...initialState, ...parsed };
  } catch {
    return initialState;
  }
};

export const saveState = (state: AppState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};
