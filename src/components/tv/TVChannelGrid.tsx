import { memo, useState } from "react";
import { Heart, Radio } from "lucide-react";
import { motion } from "framer-motion";
import type { TVChannel } from "@/data/tvChannels";

interface TVChannelGridProps {
  channels: TVChannel[];
  onChannelSelect: (channel: TVChannel) => void;
  onToggleFavorite?: (channelId: number) => void;
  isFavorite?: (channelId: number) => boolean;
}

const ChannelCard = memo(function ChannelCard({
  channel,
  index,
  onSelect,
  onToggleFavorite,
  isFav,
}: {
  channel: TVChannel;
  index: number;
  onSelect: (channel: TVChannel) => void;
  onToggleFavorite?: (channelId: number) => void;
  isFav: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.02, 0.4) }}
      className="group relative flex items-center gap-3 rounded-xl bg-card/80 border border-white/5 p-3 transition-all hover:bg-card hover:border-primary/30 active:scale-[0.98]"
    >
      <button
        onClick={() => onSelect(channel)}
        className="flex flex-1 items-center gap-3 text-left"
      >
        <div className="relative flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-black/40 overflow-hidden">
          {!imgError ? (
            <img
              src={channel.logo}
              alt={channel.name}
              className="h-9 w-9 object-contain"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="text-xl">📺</span>
          )}
          <div className="absolute -bottom-0.5 -right-0.5">
            <Radio className="h-2 w-2 text-green-400 animate-pulse" />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-foreground truncate">{channel.name}</p>
          <p className="text-[10px] text-muted-foreground">{channel.category}</p>
        </div>
      </button>

      {onToggleFavorite && (
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(channel.id); }}
          className="flex-shrink-0 p-1.5 rounded-full transition-colors hover:bg-white/10"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${isFav ? "fill-red-500 text-red-500" : "text-muted-foreground"}`}
          />
        </button>
      )}
    </motion.div>
  );
});

export const TVChannelGrid = memo(function TVChannelGrid({
  channels,
  onChannelSelect,
  onToggleFavorite,
  isFavorite,
}: TVChannelGridProps) {
  if (channels.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-2">
        <span className="text-3xl">📺</span>
        <p className="text-sm">Nenhum canal encontrado</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {channels.map((channel, index) => (
        <ChannelCard
          key={channel.id}
          channel={channel}
          index={index}
          onSelect={onChannelSelect}
          onToggleFavorite={onToggleFavorite}
          isFav={isFavorite?.(channel.id) ?? false}
        />
      ))}
    </div>
  );
});
