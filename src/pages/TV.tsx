import { useState, useMemo, useCallback, useEffect } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { AnimatePresence } from "framer-motion";
import { TVCategoryList } from "@/components/tv/TVCategoryList";
import { TVChannelGrid } from "@/components/tv/TVChannelGrid";
import { TVPlayer } from "@/components/tv/TVPlayer";
import { TVMiniPlayer } from "@/components/tv/TVMiniPlayer";
import { TVImportDialog } from "@/components/tv/TVImportDialog";
import { tvChannels, type TVChannel } from "@/data/tvChannels";
import { useTVFavorites } from "@/hooks/useTVFavorites";
import { useCustomChannels } from "@/hooks/useCustomChannels";
import { Tv2, Heart, Clock, Trash2, Search, X } from "lucide-react";

type TVTab = "guide" | "favorites" | "history";

export default function TV() {
  const [selectedChannel, setSelectedChannel] = useState<TVChannel | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [activeTab, setActiveTab] = useState<TVTab>("guide");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const { favorites, history, toggleFavorite, isFavorite, addToHistory, clearHistory, clearFavorites } = useTVFavorites();
  const { customChannels, importFromM3U, importFromUrl, clearCustomChannels } = useCustomChannels();

  // Merge built-in + custom channels
  const allChannels = useMemo(() => [...tvChannels, ...customChannels], [customChannels]);

  // Auto-load last watched channel on mount
  useEffect(() => {
    if (!selectedChannel && history.length > 0) {
      const lastChannel = allChannels.find(c => c.id === history[0]);
      if (lastChannel) setSelectedChannel(lastChannel);
    }
  }, []); // only on mount

  const channelCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allChannels.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return counts;
  }, [allChannels]);

  const filteredChannels = useMemo(() => {
    let channels: TVChannel[];

    if (activeTab === "favorites") {
      channels = allChannels.filter(c => favorites.includes(c.id));
    } else if (activeTab === "history") {
      channels = history
        .map(id => allChannels.find(c => c.id === id))
        .filter(Boolean) as TVChannel[];
    } else {
      channels = activeCategory === "Todos"
        ? allChannels
        : allChannels.filter((c) => c.category === activeCategory);
    }

    // Apply search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      channels = channels.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
    }

    return channels;
  }, [activeCategory, activeTab, favorites, history, searchQuery, allChannels]);

  const handleChannelSelect = useCallback((channel: TVChannel) => {
    setSelectedChannel(channel);
    setFullscreen(true);
    addToHistory(channel.id);
  }, [addToHistory]);

  const handleClose = useCallback(() => {
    setFullscreen(false);
  }, []);

  const handleCloseMini = useCallback(() => {
    setSelectedChannel(null);
    setFullscreen(false);
  }, []);

  const handleExpandMini = useCallback(() => {
    setFullscreen(true);
  }, []);

  const tabs: { key: TVTab; label: string; icon: React.ReactNode }[] = [
    { key: "guide", label: "Guia", icon: <Tv2 className="h-3.5 w-3.5" /> },
    { key: "favorites", label: "Favoritos", icon: <Heart className="h-3.5 w-3.5" /> },
    { key: "history", label: "Histórico", icon: <Clock className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="flex flex-col h-screen bg-background">
      <Header title="TV ao Vivo" />

      <div className="flex flex-col flex-1 pt-16 overflow-hidden">
        {/* Tabs + Actions */}
        <div className="flex items-center gap-1 px-3 py-2 flex-shrink-0">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); if (tab.key !== "guide") setActiveCategory("Todos"); }}
              className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-card/60 text-muted-foreground hover:bg-card"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}

          {/* Search toggle */}
          <button
            onClick={() => { setShowSearch(!showSearch); if (showSearch) setSearchQuery(""); }}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-medium transition-all ${
              showSearch ? "bg-primary text-primary-foreground" : "bg-card/60 text-muted-foreground hover:bg-card"
            }`}
          >
            <Search className="h-3.5 w-3.5" />
          </button>

          {/* Import dialog */}
          <TVImportDialog
            onImportM3U={importFromM3U}
            onImportUrl={importFromUrl}
            onClearCustom={clearCustomChannels}
            customCount={customChannels.length}
          />

          {activeTab === "history" && history.length > 0 && (
            <button
              onClick={clearHistory}
              className="ml-auto flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1.5 text-[10px] text-destructive hover:bg-destructive/20 transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              Limpar
            </button>
          )}
          {activeTab === "favorites" && favorites.length > 0 && (
            <button
              onClick={clearFavorites}
              className="ml-auto flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1.5 text-[10px] text-destructive hover:bg-destructive/20 transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              Limpar
            </button>
          )}
        </div>

        {/* Search bar */}
        {showSearch && (
          <div className="flex items-center gap-2 px-3 pb-2 flex-shrink-0">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar canal ou categoria..."
                autoFocus
                className="w-full rounded-full bg-card/80 border border-border pl-8 pr-8 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Mini Player */}
        <div className="flex-shrink-0">
          <TVMiniPlayer
            channel={selectedChannel}
            onExpand={handleExpandMini}
            onClose={handleCloseMini}
          />
        </div>

        {/* Split layout: categories sidebar + channel grid */}
        <div className="flex flex-1 overflow-hidden">
          {/* Categories sidebar (only in guide tab) */}
          {activeTab === "guide" && !searchQuery && (
            <TVCategoryList
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              channelCounts={channelCounts}
            />
          )}

          {/* Channel grid */}
          <div className="flex-1 overflow-y-auto px-2 pb-20">
            <TVChannelGrid
              channels={filteredChannels}
              onChannelSelect={handleChannelSelect}
              onToggleFavorite={toggleFavorite}
              isFavorite={isFavorite}
            />
          </div>
        </div>
      </div>

      {/* Fullscreen Player */}
      <AnimatePresence>
        {selectedChannel && fullscreen && (
          <TVPlayer
            channel={selectedChannel}
            onClose={handleClose}
            isFavorite={isFavorite(selectedChannel.id)}
            onToggleFavorite={() => toggleFavorite(selectedChannel.id)}
          />
        )}
      </AnimatePresence>

      {!fullscreen && <BottomNav />}
    </div>
  );
}
