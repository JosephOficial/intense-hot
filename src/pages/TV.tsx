import { useState, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import { useTVViewers } from "@/hooks/useTVViewers";
import { Tv2, Heart, Clock, Trash2, Search, X, RefreshCw, AlertTriangle, ArrowLeft } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";

type TVTab = "guide" | "favorites" | "history" | "outdated";

export default function TV() {
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState<TVChannel | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [activeTab, setActiveTab] = useState<TVTab>("guide");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const { favorites, history, quadSlots, toggleFavorite, isFavorite, addToHistory, clearHistory, clearFavorites, updateQuadSlots } = useTVFavorites();
  const {
    customChannels, importFromM3U, importFromUrl, clearCustomChannels,
    scanChannels, scanning, scanProgress, outdatedIds, isOutdated, clearOutdated
  } = useCustomChannels();
  const { viewers } = useTVViewers();

  const allChannels = useMemo(() => [...tvChannels, ...customChannels], [customChannels]);

  useEffect(() => {
    if (!selectedChannel && history.length > 0) {
      const lastChannel = allChannels.find(c => c.id === history[0]);
      if (lastChannel) setSelectedChannel(lastChannel);
    }
  }, []);

  const channelCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    allChannels.forEach((c) => { counts[c.category] = (counts[c.category] || 0) + 1; });
    return counts;
  }, [allChannels]);

  const filteredChannels = useMemo(() => {
    let channels: TVChannel[];
    if (activeTab === "favorites") {
      channels = allChannels.filter(c => favorites.includes(c.id));
    } else if (activeTab === "history") {
      channels = history.map(id => allChannels.find(c => c.id === id)).filter(Boolean) as TVChannel[];
    } else if (activeTab === "outdated") {
      channels = allChannels.filter(c => outdatedIds.includes(c.id));
    } else {
      channels = activeCategory === "Todos" ? allChannels : allChannels.filter((c) => c.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      channels = channels.filter(c => c.name.toLowerCase().includes(q) || c.category.toLowerCase().includes(q));
    }
    return channels;
  }, [activeCategory, activeTab, favorites, history, searchQuery, allChannels, outdatedIds]);

  const handleChannelSelect = useCallback((channel: TVChannel) => {
    setSelectedChannel(channel);
    setFullscreen(true);
    addToHistory(channel.id);
  }, [addToHistory]);

  const handleAddToQuad = useCallback((channel: TVChannel) => {
    const addToQuad = (window as any).__tvAddToQuad;
    if (addToQuad) { addToQuad(channel); addToHistory(channel.id); }
    else { setSelectedChannel(channel); setTimeout(() => { const fn = (window as any).__tvAddToQuad; if (fn) fn(channel); }, 100); }
  }, [addToHistory]);

  const handleClose = useCallback(() => setFullscreen(false), []);
  const handleCloseMini = useCallback(() => { setSelectedChannel(null); setFullscreen(false); }, []);
  const handleExpandMini = useCallback(() => setFullscreen(true), []);

  const handleScan = useCallback(async () => {
    const result = await scanChannels(allChannels);
    if (result) {
      toast({ title: "Verificação concluída", description: `${result.totalChecked} verificados. ${result.outdatedIds.length} indisponíveis. ${result.newChannelsFound || 0} novos.` });
      if (result.outdatedIds.length > 0) setActiveTab("outdated");
    } else {
      toast({ title: "Não foi possível atualizar", description: "Tente novamente em instantes.", variant: "destructive" });
    }
  }, [scanChannels, allChannels]);

  const tabs: { key: TVTab; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: "guide", label: "Guia", icon: <Tv2 className="h-3.5 w-3.5" /> },
    { key: "favorites", label: "Favoritos", icon: <Heart className="h-3.5 w-3.5" /> },
    { key: "history", label: "Histórico", icon: <Clock className="h-3.5 w-3.5" /> },
    { key: "outdated", label: "Indisponível", icon: <AlertTriangle className="h-3.5 w-3.5" />, count: outdatedIds.length },
  ];

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Custom Header with back arrow + title + viewer avatars */}
      <div className="fixed top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center justify-between px-3 py-2.5">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="rounded-full p-1.5 hover:bg-card transition-colors">
              <ArrowLeft className="h-5 w-5 text-foreground" />
            </button>
            <h1 className="text-base font-bold text-foreground">TV ao Vivo</h1>
          </div>
          {/* Viewer avatars */}
          <div className="flex items-center -space-x-2 overflow-hidden max-w-[60%]">
            {viewers.slice(0, 15).map((v) => (
              <Avatar key={v.id} className="h-7 w-7 border-2 border-background ring-1 ring-primary/20">
                <AvatarImage src={v.avatar_url || undefined} alt={v.full_name || ""} />
                <AvatarFallback className="text-[9px] bg-primary/20 text-primary">
                  {(v.full_name || "?")[0]}
                </AvatarFallback>
              </Avatar>
            ))}
            {viewers.length > 15 && (
              <div className="h-7 w-7 rounded-full bg-primary/20 border-2 border-background flex items-center justify-center">
                <span className="text-[8px] font-bold text-primary">+{viewers.length - 15}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col flex-1 pt-[52px] overflow-hidden">
        {/* Tabs + Actions - single line with horizontal scroll */}
        <div className="flex items-center gap-1 px-3 py-2 flex-shrink-0 overflow-x-auto flex-nowrap scrollbar-hide">
          {tabs.map(tab => (
            <button key={tab.key}
              onClick={() => { setActiveTab(tab.key); if (tab.key !== "guide") setActiveCategory("Todos"); }}
              className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-medium transition-all whitespace-nowrap flex-shrink-0 ${
                activeTab === tab.key ? "bg-primary text-primary-foreground" : "bg-card/60 text-muted-foreground hover:bg-card"
              }`}>
              {tab.icon}{tab.label}
              {tab.count != null && tab.count > 0 && (
                <span className="ml-0.5 rounded-full bg-destructive text-destructive-foreground px-1.5 text-[9px] min-w-[16px] text-center">{tab.count}</span>
              )}
            </button>
          ))}
          <button onClick={() => { setShowSearch(!showSearch); if (showSearch) setSearchQuery(""); }}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-medium transition-all flex-shrink-0 ${
              showSearch ? "bg-primary text-primary-foreground" : "bg-card/60 text-muted-foreground hover:bg-card"
            }`}>
            <Search className="h-3.5 w-3.5" />
          </button>
          <button onClick={handleScan} disabled={scanning}
            className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10px] font-medium transition-all whitespace-nowrap flex-shrink-0 ${
              scanning ? "bg-primary text-primary-foreground" : "bg-card/60 text-muted-foreground hover:bg-card"
            }`} title="Verificar canais ativos">
            <RefreshCw className={`h-3.5 w-3.5 ${scanning ? "animate-spin" : ""}`} />
            {scanning ? "..." : "Atualizar"}
          </button>
          <TVImportDialog onImportM3U={importFromM3U} onImportUrl={importFromUrl} onClearCustom={clearCustomChannels} customCount={customChannels.length} />

          {activeTab === "history" && history.length > 0 && (
            <button onClick={clearHistory} className="flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1.5 text-[10px] text-destructive hover:bg-destructive/20 transition-colors whitespace-nowrap flex-shrink-0">
              <Trash2 className="h-3 w-3" />Limpar
            </button>
          )}
          {activeTab === "favorites" && favorites.length > 0 && (
            <button onClick={clearFavorites} className="flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1.5 text-[10px] text-destructive hover:bg-destructive/20 transition-colors whitespace-nowrap flex-shrink-0">
              <Trash2 className="h-3 w-3" />Limpar
            </button>
          )}
          {activeTab === "outdated" && outdatedIds.length > 0 && (
            <button onClick={clearOutdated} className="flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-1.5 text-[10px] text-destructive hover:bg-destructive/20 transition-colors whitespace-nowrap flex-shrink-0">
              <Trash2 className="h-3 w-3" />Limpar
            </button>
          )}
        </div>

        {scanning && (
          <div className="px-3 pb-2 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Progress value={(scanProgress.current / Math.max(scanProgress.total, 1)) * 100} className="h-1.5 flex-1" />
              <span className="text-[10px] text-muted-foreground whitespace-nowrap">{scanProgress.current}/{scanProgress.total}</span>
            </div>
          </div>
        )}

        {showSearch && (
          <div className="flex items-center gap-2 px-3 pb-2 flex-shrink-0">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar canal ou categoria..." autoFocus
                className="w-full rounded-full bg-card/80 border border-border pl-8 pr-8 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex-shrink-0">
          <TVMiniPlayer channel={selectedChannel} onExpand={handleExpandMini} onClose={handleCloseMini}
            quadSlotIds={quadSlots} onQuadSlotsChange={updateQuadSlots} />
        </div>

        <div className="flex flex-1 overflow-hidden">
          {activeTab === "guide" && !searchQuery && (
            <TVCategoryList activeCategory={activeCategory} onCategoryChange={setActiveCategory} channelCounts={channelCounts} />
          )}
          <div className="flex-1 overflow-y-auto px-2 pb-20">
            <TVChannelGrid channels={filteredChannels} onChannelSelect={handleChannelSelect} onAddToQuad={handleAddToQuad}
              onToggleFavorite={toggleFavorite} isFavorite={isFavorite} isOutdated={isOutdated} />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedChannel && fullscreen && (
          <TVPlayer channel={selectedChannel} onClose={handleClose}
            isFavorite={isFavorite(selectedChannel.id)} onToggleFavorite={() => toggleFavorite(selectedChannel.id)} />
        )}
      </AnimatePresence>

      {!fullscreen && <BottomNav />}
    </div>
  );
}
