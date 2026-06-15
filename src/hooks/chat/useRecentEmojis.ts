import { useCallback, useEffect, useState } from "react";

const KEY = "chat_recent_reactions_v1";
const MAX = 7;
const DEFAULTS = ["❤️", "😂", "👍", "😮", "😢", "🙏", "🔥"];

export function useRecentEmojis() {
  const [recent, setRecent] = useState<string[]>(DEFAULTS);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length) {
          // Garante até 7, preenche com defaults
          const merged = [...arr, ...DEFAULTS.filter((d) => !arr.includes(d))].slice(0, MAX);
          setRecent(merged);
        }
      }
    } catch {}
  }, []);

  const pushEmoji = useCallback((emoji: string) => {
    setRecent((prev) => {
      const next = [emoji, ...prev.filter((e) => e !== emoji)].slice(0, MAX);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  return { recent, pushEmoji };
}
