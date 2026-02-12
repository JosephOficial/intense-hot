import { useState, useCallback, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

const FAVORITES_KEY = "tv_favorites";
const HISTORY_KEY = "tv_history";
const QUAD_SLOTS_KEY = "tv_quad_slots";
const MAX_HISTORY = 20;
const SYNC_DEBOUNCE = 2000;

function loadLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch { return fallback; }
}

function saveLocal(key: string, value: unknown) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function useTVFavorites() {
  const [favorites, setFavoritesState] = useState<number[]>(() => loadLocal(FAVORITES_KEY, []));
  const [history, setHistoryState] = useState<number[]>(() => loadLocal(HISTORY_KEY, []));
  const [quadSlots, setQuadSlotsState] = useState<number[]>(() => loadLocal(QUAD_SLOTS_KEY, []));
  const initialized = useRef(false);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userId = useRef<string | null>(null);

  // Get current user
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      userId.current = data.user?.id || null;
      if (data.user?.id) loadFromSupabase(data.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      userId.current = session?.user?.id || null;
      if (session?.user?.id) loadFromSupabase(session.user.id);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadFromSupabase = async (uid: string) => {
    try {
      const { data } = await (supabase as any).from("tv_user_data").select("favorites, history, quad_slots").eq("user_id", uid).maybeSingle();
      if (data) {
        const f = (data.favorites as number[]) || [];
        const h = (data.history as number[]) || [];
        const q = (data.quad_slots as number[]) || [];
        
        // Merge with local (union)
        setFavoritesState(prev => {
          const merged = Array.from(new Set([...f, ...prev]));
          saveLocal(FAVORITES_KEY, merged);
          return merged;
        });
        setHistoryState(prev => {
          const merged = Array.from(new Set([...h, ...prev])).slice(0, MAX_HISTORY);
          saveLocal(HISTORY_KEY, merged);
          return merged;
        });
        setQuadSlotsState(prev => {
          const merged = q.length > 0 ? q : prev;
          saveLocal(QUAD_SLOTS_KEY, merged);
          return merged;
        });
      }
      initialized.current = true;
    } catch {
      initialized.current = true;
    }
  };

  const syncToSupabase = useCallback(() => {
    if (syncTimer.current) clearTimeout(syncTimer.current);
    syncTimer.current = setTimeout(async () => {
      const uid = userId.current;
      if (!uid) return;
      try {
        const favs = loadLocal<number[]>(FAVORITES_KEY, []);
        const hist = loadLocal<number[]>(HISTORY_KEY, []);
        const quads = loadLocal<number[]>(QUAD_SLOTS_KEY, []);
        await (supabase as any).from("tv_user_data").upsert({
          user_id: uid,
          favorites: favs,
          history: hist,
          quad_slots: quads,
          updated_at: new Date().toISOString(),
        }, { onConflict: "user_id" });
      } catch (e) {
        console.warn("TV sync failed:", e);
      }
    }, SYNC_DEBOUNCE);
  }, []);

  const setFavorites = useCallback((updater: number[] | ((prev: number[]) => number[])) => {
    setFavoritesState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveLocal(FAVORITES_KEY, next);
      return next;
    });
    syncToSupabase();
  }, [syncToSupabase]);

  const setHistory = useCallback((updater: number[] | ((prev: number[]) => number[])) => {
    setHistoryState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveLocal(HISTORY_KEY, next);
      return next;
    });
    syncToSupabase();
  }, [syncToSupabase]);

  const setQuadSlots = useCallback((updater: number[] | ((prev: number[]) => number[])) => {
    setQuadSlotsState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveLocal(QUAD_SLOTS_KEY, next);
      return next;
    });
    syncToSupabase();
  }, [syncToSupabase]);

  const toggleFavorite = useCallback((channelId: number) => {
    setFavorites(prev =>
      prev.includes(channelId) ? prev.filter(id => id !== channelId) : [...prev, channelId]
    );
  }, [setFavorites]);

  const isFavorite = useCallback((channelId: number) => {
    return favorites.includes(channelId);
  }, [favorites]);

  const addToHistory = useCallback((channelId: number) => {
    setHistory(prev => {
      const filtered = prev.filter(id => id !== channelId);
      return [channelId, ...filtered].slice(0, MAX_HISTORY);
    });
  }, [setHistory]);

  const clearHistory = useCallback(() => setHistory([]), [setHistory]);
  const clearFavorites = useCallback(() => setFavorites([]), [setFavorites]);
  const updateQuadSlots = useCallback((ids: number[]) => setQuadSlots(ids), [setQuadSlots]);

  return {
    favorites, history, quadSlots,
    toggleFavorite, isFavorite, addToHistory,
    clearHistory, clearFavorites, updateQuadSlots,
  };
}
