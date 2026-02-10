import { useState, useCallback, useEffect } from "react";
import type { TVChannel } from "@/data/tvChannels";

const CUSTOM_CHANNELS_KEY = "tv_custom_channels";

export function useCustomChannels() {
  const [customChannels, setCustomChannels] = useState<TVChannel[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_CHANNELS_KEY) || "[]");
    } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(CUSTOM_CHANNELS_KEY, JSON.stringify(customChannels));
  }, [customChannels]);

  const getNextId = useCallback(() => {
    const maxBuiltIn = 10000;
    const maxCustom = customChannels.reduce((max, c) => Math.max(max, c.id), maxBuiltIn);
    return maxCustom + 1;
  }, [customChannels]);

  const parseM3U = useCallback((content: string): TVChannel[] => {
    const lines = content.split("\n").map(l => l.trim()).filter(Boolean);
    const channels: TVChannel[] = [];
    let nextId = getNextId();

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.startsWith("#EXTINF")) {
        // Parse #EXTINF line for metadata
        const nameMatch = line.match(/,(.+)$/);
        const logoMatch = line.match(/tvg-logo="([^"]*)"/) || line.match(/tvg-logo=([^\s,]*)/);
        const groupMatch = line.match(/group-title="([^"]*)"/) || line.match(/group-title=([^\s,]*)/);
        
        const name = nameMatch ? nameMatch[1].trim() : `Canal ${nextId}`;
        const logo = logoMatch ? logoMatch[1] : "";
        const category = groupMatch ? groupMatch[1] : "Importado";

        // Next non-comment line should be the URL
        let url = "";
        for (let j = i + 1; j < lines.length; j++) {
          if (!lines[j].startsWith("#")) {
            url = lines[j];
            i = j; // skip to this line
            break;
          }
        }

        if (url) {
          channels.push({
            id: nextId++,
            name,
            logo: logo || "https://i.imgur.com/4fJBLKL.png",
            streamUrl: url,
            category,
          });
        }
      } else if (!line.startsWith("#") && (line.includes("http") || line.includes("rtmp"))) {
        // Bare URL without EXTINF
        channels.push({
          id: nextId++,
          name: `Canal ${nextId}`,
          logo: "https://i.imgur.com/4fJBLKL.png",
          streamUrl: line,
          category: "Importado",
        });
      }
    }

    return channels;
  }, [getNextId]);

  const importFromM3U = useCallback((content: string): number => {
    const parsed = parseM3U(content);
    if (parsed.length === 0) return 0;
    
    setCustomChannels(prev => {
      // Avoid duplicates by streamUrl
      const existingUrls = new Set(prev.map(c => c.streamUrl));
      const newChannels = parsed.filter(c => !existingUrls.has(c.streamUrl));
      return [...prev, ...newChannels];
    });
    
    return parsed.length;
  }, [parseM3U]);

  const importFromUrl = useCallback(async (url: string): Promise<number> => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error("Falha ao buscar lista");
      const content = await response.text();
      return importFromM3U(content);
    } catch (error) {
      console.error("Error importing M3U from URL:", error);
      throw error;
    }
  }, [importFromM3U]);

  const removeCustomChannel = useCallback((channelId: number) => {
    setCustomChannels(prev => prev.filter(c => c.id !== channelId));
  }, []);

  const clearCustomChannels = useCallback(() => {
    setCustomChannels([]);
  }, []);

  return {
    customChannels,
    importFromM3U,
    importFromUrl,
    removeCustomChannel,
    clearCustomChannels,
  };
}
