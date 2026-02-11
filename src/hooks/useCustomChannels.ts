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

  // Re-scan all stored IPTV source URLs to discover new channels + check alive
  const scanChannels = useCallback(async (allChannels: TVChannel[]) => {
    if (scanning) return;
    setScanning(true);
    
    // Phase 1: Re-fetch all stored source URLs for new channels
    let newChannelsFound = 0;
    try {
      const sourceUrls = await getSourceUrls();
      if (sourceUrls.length > 0) {
        setScanProgress({ current: 0, total: sourceUrls.length + allChannels.length });
        
        for (let i = 0; i < sourceUrls.length; i++) {
          try {
            const content = await fetchWithCorsProxy(sourceUrls[i]);
            const parsed = parseM3U(content);
            
            setCustomChannelsState(prev => {
              const existingUrls = new Set(prev.map(c => c.streamUrl));
              const genuinelyNew = parsed.filter(c => !existingUrls.has(c.streamUrl));
              // Also check built-in channels
              const builtInUrls = new Set(allChannels.map(c => c.streamUrl));
              const filtered = genuinelyNew.filter(c => !builtInUrls.has(c.streamUrl));
              
              if (filtered.length > 0) {
                newChannelsFound += filtered.length;
                const updated = [...prev, ...filtered];
                saveToStorage(CUSTOM_CHANNELS_KEY, updated);
                return updated;
              }
              return prev;
            });
            
            await updateSourceSync(sourceUrls[i], parsed.length);
          } catch (e) {
            console.warn(`Failed to re-scan: ${sourceUrls[i]}`, e);
          }
          
          setScanProgress(p => ({ ...p, current: i + 1 }));
        }
      }
    } catch (e) {
      console.warn("Could not fetch source URLs from DB:", e);
    }

    // Phase 2: Check channel health
    const allForCheck = [...allChannels];
    // Re-read custom channels to include newly found ones
    const currentCustom = loadFromStorage<TVChannel[]>(CUSTOM_CHANNELS_KEY, []);
    const existingIds = new Set(allForCheck.map(c => c.id));
    currentCustom.forEach(c => { if (!existingIds.has(c.id)) allForCheck.push(c); });
    
    const totalSteps = (await getSourceUrls()).length + allForCheck.length;
    const sourceCount = totalSteps - allForCheck.length;
    
    setScanProgress(p => ({ ...p, total: sourceCount + allForCheck.length }));
    
    const newOutdated: number[] = [];
    const batchSize = 5;

    for (let i = 0; i < allForCheck.length; i += batchSize) {
      const batch = allForCheck.slice(i, i + batchSize);
      const results = await Promise.allSettled(
        batch.map(async (channel) => {
          try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 6000);
            let ok = false;
            try {
              await fetch(channel.streamUrl, {
                method: "HEAD",
                signal: controller.signal,
                mode: "no-cors",
              });
              ok = true;
            } catch {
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

      setScanProgress(p => ({ ...p, current: sourceCount + Math.min(i + batchSize, allForCheck.length) }));
    }

    setOutdatedIds(newOutdated);
    
    const result: ScanResult = {
      timestamp: Date.now(),
      outdatedIds: newOutdated,
      totalChecked: allForCheck.length,
      newChannelsFound,
    };
    saveToStorage(SCAN_RESULT_KEY, result);
    
    setScanning(false);
    return result;
  }, [scanning, setOutdatedIds, parseM3U]);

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
