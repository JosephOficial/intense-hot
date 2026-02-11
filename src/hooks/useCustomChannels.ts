import { useState, useCallback, useRef, useEffect } from "react";
import type { TVChannel } from "@/data/tvChannels";

const CUSTOM_CHANNELS_KEY = "tv_custom_channels";
const OUTDATED_KEY = "tv_outdated_channels";
const SCAN_RESULT_KEY = "tv_scan_result";

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveToStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn("Failed to save to localStorage:", e);
  }
}

const CORS_PROXIES = [
  (url: string) => `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`,
  (url: string) => `https://corsproxy.io/?${encodeURIComponent(url)}`,
];

async function fetchWithCorsProxy(url: string): Promise<string> {
  // Try direct first
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.ok) return await res.text();
  } catch { /* CORS or network error, try proxies */ }

  // Try each proxy
  for (const proxy of CORS_PROXIES) {
    try {
      const res = await fetch(proxy(url), { signal: AbortSignal.timeout(15000) });
      if (res.ok) return await res.text();
    } catch { /* try next */ }
  }

  throw new Error("Falha ao buscar lista. Tente colar o conteúdo diretamente.");
}

export interface ScanResult {
  timestamp: number;
  outdatedIds: number[];
  totalChecked: number;
}

export function useCustomChannels() {
  const [customChannels, setCustomChannelsState] = useState<TVChannel[]>(
    () => loadFromStorage<TVChannel[]>(CUSTOM_CHANNELS_KEY, [])
  );
  const [outdatedIds, setOutdatedIdsState] = useState<number[]>(
    () => loadFromStorage<number[]>(OUTDATED_KEY, [])
  );
  const [scanning, setScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState({ current: 0, total: 0 });

  const isInitialized = useRef(false);

  // Wrapper that saves immediately
  const setCustomChannels = useCallback((updater: TVChannel[] | ((prev: TVChannel[]) => TVChannel[])) => {
    setCustomChannelsState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveToStorage(CUSTOM_CHANNELS_KEY, next);
      return next;
    });
  }, []);

  const setOutdatedIds = useCallback((updater: number[] | ((prev: number[]) => number[])) => {
    setOutdatedIdsState(prev => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveToStorage(OUTDATED_KEY, next);
      return next;
    });
  }, []);

  // Mark as initialized after mount
  useEffect(() => { isInitialized.current = true; }, []);

  const getNextId = useCallback(() => {
    const maxBuiltIn = 10000;
    const stored = loadFromStorage<TVChannel[]>(CUSTOM_CHANNELS_KEY, []);
    const all = [...stored];
    const maxCustom = all.reduce((max, c) => Math.max(max, c.id), maxBuiltIn);
    return maxCustom + 1;
  }, []);

  const parseM3U = useCallback((content: string): TVChannel[] => {
    const lines = content.split(/\r?\n/).map(l => l.trim());
    const channels: TVChannel[] = [];
    let nextId = getNextId();

    let currentName = "";
    let currentLogo = "";
    let currentCategory = "Importado";
    let hasExtInf = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      // Skip empty lines and header
      if (!line || line === "#EXTM3U" || line.startsWith("#EXTM3U ")) continue;

      // Parse #EXTINF
      if (line.startsWith("#EXTINF")) {
        const nameMatch = line.match(/,(.+)$/);
        const logoMatch = line.match(/tvg-logo="([^"]*)"/) || line.match(/tvg-logo=([^\s,]*)/);
        const groupMatch = line.match(/group-title="([^"]*)"/) || line.match(/group-title=([^\s,]*)/);

        currentName = nameMatch ? nameMatch[1].trim() : `Canal ${nextId}`;
        currentLogo = logoMatch ? logoMatch[1] : "";
        currentCategory = groupMatch ? groupMatch[1] : "Importado";
        hasExtInf = true;
        continue;
      }

      // Skip other comments/metadata (#EXTVLCOPT, #KODIPROP, etc.)
      if (line.startsWith("#")) continue;

      // This is a URL line
      const isUrl = line.startsWith("http") || line.startsWith("rtmp") || line.startsWith("rtsp") ||
                    line.startsWith("mms") || line.startsWith("udp") || line.startsWith("rtp") ||
                    line.includes("://");

      if (isUrl) {
        channels.push({
          id: nextId++,
          name: hasExtInf ? currentName : `Canal ${nextId - 1}`,
          logo: currentLogo || "https://i.imgur.com/4fJBLKL.png",
          streamUrl: line,
          category: hasExtInf ? currentCategory : "Importado",
        });
        // Reset
        hasExtInf = false;
        currentName = "";
        currentLogo = "";
        currentCategory = "Importado";
      }
    }

    return channels;
  }, [getNextId]);

  const importFromM3U = useCallback((content: string): number => {
    const parsed = parseM3U(content);
    if (parsed.length === 0) return 0;

    setCustomChannels(prev => {
      const existingUrls = new Set(prev.map(c => c.streamUrl));
      const newChannels = parsed.filter(c => !existingUrls.has(c.streamUrl));
      return [...prev, ...newChannels];
    });

    return parsed.length;
  }, [parseM3U, setCustomChannels]);

  const importFromUrl = useCallback(async (url: string): Promise<number> => {
    // Support multiple URLs separated by newlines
    const urls = url.split(/\r?\n/).map(u => u.trim()).filter(u => u && u.startsWith("http"));
    
    let totalImported = 0;
    for (const singleUrl of urls) {
      try {
        const content = await fetchWithCorsProxy(singleUrl);
        const count = importFromM3U(content);
        totalImported += count;
      } catch (error) {
        console.error(`Error importing from ${singleUrl}:`, error);
        if (urls.length === 1) throw error;
      }
    }
    
    return totalImported;
  }, [importFromM3U]);

  const removeCustomChannel = useCallback((channelId: number) => {
    setCustomChannels(prev => prev.filter(c => c.id !== channelId));
  }, [setCustomChannels]);

  const clearCustomChannels = useCallback(() => {
    setCustomChannels([]);
  }, [setCustomChannels]);

  // Channel verification - check if streams are alive
  const scanChannels = useCallback(async (allChannels: TVChannel[]) => {
    if (scanning) return;
    setScanning(true);
    setScanProgress({ current: 0, total: allChannels.length });

    const newOutdated: number[] = [];
    const batchSize = 5;

    for (let i = 0; i < allChannels.length; i += batchSize) {
      const batch = allChannels.slice(i, i + batchSize);
      const results = await Promise.allSettled(
        batch.map(async (channel) => {
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 6000);
            
            // Try HEAD first, then GET with range
            let ok = false;
            try {
              const res = await fetch(channel.streamUrl, {
                method: "HEAD",
                signal: controller.signal,
                mode: "no-cors", // many streams block CORS
              });
              ok = true; // no-cors always returns opaque, so if no error it's likely alive
            } catch {
              // If HEAD fails, try through proxy
              try {
                const proxyUrl = CORS_PROXIES[0](channel.streamUrl);
                const res = await fetch(proxyUrl, {
                  method: "HEAD",
                  signal: controller.signal,
                });
                ok = res.ok;
              } catch {
                ok = false;
              }
            }
            
            clearTimeout(timeout);
            return { id: channel.id, ok };
          } catch {
            return { id: channel.id, ok: false };
          }
        })
      );

      results.forEach(r => {
        if (r.status === "fulfilled" && !r.value.ok) {
          newOutdated.push(r.value.id);
        }
      });

      setScanProgress({ current: Math.min(i + batchSize, allChannels.length), total: allChannels.length });
    }

    setOutdatedIds(newOutdated);
    
    const result: ScanResult = {
      timestamp: Date.now(),
      outdatedIds: newOutdated,
      totalChecked: allChannels.length,
    };
    saveToStorage(SCAN_RESULT_KEY, result);
    
    setScanning(false);
    return result;
  }, [scanning, setOutdatedIds]);

  const isOutdated = useCallback((channelId: number) => {
    return outdatedIds.includes(channelId);
  }, [outdatedIds]);

  const clearOutdated = useCallback(() => {
    setOutdatedIds([]);
  }, [setOutdatedIds]);

  const lastScanResult = loadFromStorage<ScanResult | null>(SCAN_RESULT_KEY, null);

  return {
    customChannels,
    importFromM3U,
    importFromUrl,
    removeCustomChannel,
    clearCustomChannels,
    scanChannels,
    scanning,
    scanProgress,
    outdatedIds,
    isOutdated,
    clearOutdated,
    lastScanResult,
  };
}
