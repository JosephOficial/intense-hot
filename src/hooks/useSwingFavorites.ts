import { useCallback, useState } from "react";

const KEY = "swing:favorites";

function read(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

/** Casas favoritas, guardadas neste aparelho. */
export function useSwingFavorites() {
  const [favorites, setFavorites] = useState<string[]>(read);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id];
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Sem armazenamento: o favorito vale só enquanto a tela estiver aberta.
      }
      return next;
    });
  }, []);

  return { favorites, toggleFavorite };
}
