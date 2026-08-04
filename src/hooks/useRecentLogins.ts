import { useCallback, useEffect, useState } from 'react';

const RECENT_LOGINS_KEY = 'recent_logins';
const MAX_RECENT = 4;

export interface RecentLogin {
  user_id: string;
  full_name?: string | null;
  avatar_url?: string | null;
  loggedAt: string;
}

function read(): RecentLogin[] {
  try {
    const stored = localStorage.getItem(RECENT_LOGINS_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? (parsed as RecentLogin[]).slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

export function useRecentLogins() {
  const [recentLogins, setRecentLogins] = useState<RecentLogin[]>([]);

  useEffect(() => {
    setRecentLogins(read());
  }, []);

  const addRecentLogin = useCallback((login: Omit<RecentLogin, 'loggedAt'>) => {
    const current = read().filter((l) => l.user_id !== login.user_id);
    const updated = [{ ...login, loggedAt: new Date().toISOString() }, ...current].slice(0, MAX_RECENT);
    localStorage.setItem(RECENT_LOGINS_KEY, JSON.stringify(updated));
    setRecentLogins(updated);
  }, []);

  return { recentLogins, addRecentLogin };
}
