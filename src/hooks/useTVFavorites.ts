import { useState, useCallback, useEffect } from "react";

const FAVORITES_KEY = "tv_favorites";
const HISTORY_KEY = "tv_history";
const MAX_HISTORY = 20;

export function useTVFavorites() {
  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    } catch { return []; }
  });

  const [history, setHistory] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  const toggleFavorite = useCallback((channelId: number) => {
    setFavorites(prev =>
      prev.includes(channelId)
        ? prev.filter(id => id !== channelId)
        : [...prev, channelId]
    );
  }, []);

  const isFavorite = useCallback((channelId: number) => {
    return favorites.includes(channelId);
  }, [favorites]);

  const addToHistory = useCallback((channelId: number) => {
    setHistory(prev => {
      const filtered = prev.filter(id => id !== channelId);
      return [channelId, ...filtered].slice(0, MAX_HISTORY);
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const clearFavorites = useCallback(() => {
    setFavorites([]);
  }, []);

  return { favorites, history, toggleFavorite, isFavorite, addToHistory, clearHistory, clearFavorites };
}
