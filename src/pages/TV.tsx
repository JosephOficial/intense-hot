import { useState, useMemo, useCallback } from "react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { AnimatePresence } from "framer-motion";
import { TVCategoryList } from "@/components/tv/TVCategoryList";
import { TVChannelGrid } from "@/components/tv/TVChannelGrid";
import { TVPlayer } from "@/components/tv/TVPlayer";
import { tvChannels, type TVChannel } from "@/data/tvChannels";
import { Tv2 } from "lucide-react";

export default function TV() {
  const [selectedChannel, setSelectedChannel] = useState<TVChannel | null>(null);
  const [activeCategory, setActiveCategory] = useState("Todos");

  const channelCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    tvChannels.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1;
    });
    return counts;
  }, []);

  const filteredChannels = useMemo(
    () =>
      activeCategory === "Todos"
        ? tvChannels
        : tvChannels.filter((c) => c.category === activeCategory),
    [activeCategory]
  );

  const handleChannelSelect = useCallback((channel: TVChannel) => {
    setSelectedChannel(channel);
  }, []);

  const handleClose = useCallback(() => {
    setSelectedChannel(null);
  }, []);

  return (
    <div className="min-h-screen bg-dark pb-20">
      <Header title="TV ao Vivo" />

      <div className="px-4 pt-20 pb-6">
        {/* Title */}
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-primary/60">
            <Tv2 className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">TV ao Vivo</h1>
            <p className="text-xs text-muted-foreground">
              {tvChannels.length} canais disponíveis
            </p>
          </div>
        </div>

        {/* Layout: categories + grid */}
        <div className="flex flex-col gap-4 md:flex-row">
          {/* Categories */}
          <div className="md:w-48 md:flex-shrink-0">
            <TVCategoryList
              activeCategory={activeCategory}
              onCategoryChange={setActiveCategory}
              channelCounts={channelCounts}
            />
          </div>

          {/* Channel Grid */}
          <div className="flex-1">
            <TVChannelGrid
              channels={filteredChannels}
              onChannelSelect={handleChannelSelect}
            />
          </div>
        </div>
      </div>

      {/* Video Player */}
      <AnimatePresence>
        {selectedChannel && (
          <TVPlayer channel={selectedChannel} onClose={handleClose} />
        )}
      </AnimatePresence>

      <BottomNav />
    </div>
  );
}
