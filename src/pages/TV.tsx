import { useState, useMemo, useCallback } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { AnimatePresence } from "framer-motion";
import { TVCategoryList } from "@/components/tv/TVCategoryList";
import { TVChannelGrid } from "@/components/tv/TVChannelGrid";
import { TVPlayer } from "@/components/tv/TVPlayer";
import { TVMiniPlayer } from "@/components/tv/TVMiniPlayer";
import { tvChannels, type TVChannel } from "@/data/tvChannels";
import { useTVFavorites } from "@/hooks/useTVFavorites";
import { Tv2, Heart, Clock, Trash2 } from "lucide-react";

type TVTab = "guide" | "favorites" | "history";

export default function TV() {
  const [selectedChannel, setSelectedChannel] = useState<TVChannel | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [activeTab, setActiveTab] = useState<TVTab>("guide");
  const { favorites, history, toggleFavorite, isFavorite, addToHistory, clearHistory, clearFavorites } = useTVFavorites();

  const channelCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tvChannels.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredChannels = useMemo(() => {
    if (activeTab === "favorites") {
      return tvChannels.filter(c => favorites.includes(c.id));
    }
    if (activeTab === "history") {
      return history
        .map(id => tvChannels.find(c => c.id === id))
        .filter(Boolean) as TVChannel[];
    }
    return activeCategory === "Todos"
      ? tvChannels
      : tvChannels.filter((c) => c.category === activeCategory);
  }, [activeCategory, activeTab, favorites, history]);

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
    { key: "guide", label: "Guia", icon: <Tv2 className="h-4 w-4" /> },
    { key: "favorites", label: "Favoritos", icon: <Heart className="h-4 w-4" /> },
    { key: "history", label: "Histórico", icon: <Clock className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background pb-16">
      <Header title="TV ao Vivo" />

      <div className="pt-16">
        {/* Mini player - always visible at top */}
        <TVMiniPlayer
          channel={selectedChannel}
          onExpand={handleExpandMini}
          onClose={handleCloseMini}
        />

        {/* Tabs */}
        <div className="flex items-center gap-1 px-4 py-3">
          {tabs.map(tab => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); if (tab.key !== "guide") setActiveCategory("Todos"); }}
              className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all ${
                activeTab === tab.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-card/60 text-muted-foreground hover:bg-card"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}

          {/* Clear buttons */}
          {activeTab === "history" && history.length > 0 && (
            <button
              onClick={clearHistory}
              className="ml-auto flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-2 text-xs text-destructive hover:bg-destructive/20 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar
            </button>
          )}
          {activeTab === "favorites" && favorites.length > 0 && (
            <button
              onClick={clearFavorites}
              className="ml-auto flex items-center gap-1 rounded-full bg-destructive/10 px-3 py-2 text-xs text-destructive hover:bg-destructive/20 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Limpar
            </button>
          )}
        </div>

        {/* Categories (only in guide tab) - vertical list */}
        {activeTab === "guide" && (
          <div className="px-4 pb-2">
            <TVCategoryList
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              channelCounts={channelCounts}
            />
          </div>
        )}

        {/* Channel Grid */}
        <div className="px-4 pb-6">
          <TVChannelGrid
            channels={filteredChannels}
            onChannelSelect={handleChannelSelect}
            onToggleFavorite={toggleFavorite}
            isFavorite={isFavorite}
          />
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
