import { useState, useCallback, useRef, useEffect } from "react";
import type { TVChannel } from "@/data/tvChannels";
import { supabase } from "@/integrations/supabase/client";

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
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
    if (res.ok) return await res.text();
  } catch { /* try proxies */ }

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
  newChannelsFound: number;
}

// Save IPTV source URL to Supabase
async function saveSourceUrl(url: string, label?: string) {
  try {
    await supabase.from("iptv_sources" as any).upsert(
      { url, label: label || url, source_type: "M3U", updated_at: new Date().toISOString() } as any,
      { onConflict: "url" }
    );
  } catch (e) {
    console.warn("Could not save source URL to DB:", e);
  }
}

// Get all stored IPTV source URLs from Supabase
async function getSourceUrls(): Promise<string[]> {
  try {
    const { data } = await supabase.from("iptv_sources" as any).select("url").order("created_at" as any);
    return (data as any[] || []).map((r: any) => r.url);
  } catch {
    return [];
  }
}

// Update source sync info
async function updateSourceSync(url: string, channelsFound: number) {
  try {
    await supabase.from("iptv_sources" as any).update(
      { last_synced_at: new Date().toISOString(), channels_found: channelsFound, updated_at: new Date().toISOString() } as any
    ).eq("url", url);
  } catch { /* ignore */ }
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

  const getNextId = useCallback(() => {
    const maxBuiltIn = 10000;
    const stored = loadFromStorage<TVChannel[]>(CUSTOM_CHANNELS_KEY, []);
    const maxCustom = stored.reduce((max, c) => Math.max(max, c.id), maxBuiltIn);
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
      if (!line || line === "#EXTM3U" || line.startsWith("#EXTM3U ")) continue;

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

      if (line.startsWith("#")) continue;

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
    const urls = url.split(/\r?\n/).map(u => u.trim()).filter(u => u && u.startsWith("http"));
    
    let totalImported = 0;
    for (const singleUrl of urls) {
      try {
        // Save the source URL to database
        await saveSourceUrl(singleUrl);
        
        const content = await fetchWithCorsProxy(singleUrl);
        const count = importFromM3U(content);
        totalImported += count;
        
        // Update sync info in DB
        await updateSourceSync(singleUrl, count);
      } catch (error) {
        console.error(`Error importing from ${singleUrl}:`, error);
        if (urls.length === 1) throw error;
      }
    }
    
    return totalImported;
  }, [importFromM3U]);

  const clearCustomChannels = useCallback(() => {
    setCustomChannels([]);
  }, [setCustomChannels]);

  // Servidor baixa as listas e testa todos os links (sem bloqueio do navegador)
  const scanChannels = useCallback(async (allChannels: TVChannel[]) => {
    if (scanning) return;
    setScanning(true);
    setScanProgress({ current: 0, total: 1 });
    try {
      const sources = await getSourceUrls();
      const { data, error } = await supabase.functions.invoke("sync-tv-channels", {
        body: { checkUrls: allChannels.map(c => c.streamUrl), sources },
      });
      if (error || !data) throw error ?? new Error("Sem resposta");

      const dead = new Set<string>(data.deadUrls ?? []);
      const found: Omit<TVChannel, "id">[] = data.found ?? [];
      let nextId = getNextId();
      const newChannels: TVChannel[] = found.map(f => ({
        ...f,
        id: nextId++,
        logo: f.logo || "https://i.imgur.com/4fJBLKL.png",
      }));
      if (newChannels.length) setCustomChannels(prev => [...prev, ...newChannels]);

      const newOutdated = allChannels.filter(c => dead.has(c.streamUrl)).map(c => c.id);
      setOutdatedIds(newOutdated);
      for (const s of sources) updateSourceSync(s, newChannels.length);

      const result: ScanResult = {
        timestamp: Date.now(),
        outdatedIds: newOutdated,
        totalChecked: data.checked ?? allChannels.length,
        newChannelsFound: newChannels.length,
      };
      saveToStorage(SCAN_RESULT_KEY, result);
      setScanProgress({ current: 1, total: 1 });
      return result;
    } catch (e) {
      console.error("sync-tv-channels failed:", e);
      return null;
    } finally {
      setScanning(false);
    }
  }, [scanning, setOutdatedIds, setCustomChannels, getNextId]);

  const isOutdated = useCallback((channelId: number) => {
    return outdatedIds.includes(channelId);
  }, [outdatedIds]);

  const clearOutdated = useCallback(() => {
    setOutdatedIds([]);
  }, [setOutdatedIds]);

  return {
    customChannels,
    importFromM3U,
    importFromUrl,
    clearCustomChannels,
    scanChannels,
    scanning,
    scanProgress,
    outdatedIds,
    isOutdated,
    clearOutdated,
  };
}
