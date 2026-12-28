import { memo, useState } from "react";
import { Heart, Radio, AlertTriangle, Grid2X2 } from "lucide-react";
import { motion } from "framer-motion";
import type { TVChannel } from "@/data/tvChannels";

interface TVChannelGridProps {
  channels: TVChannel[];
  onChannelSelect: (channel: TVChannel) => void;
  onAddToQuad?: (channel: TVChannel) => void;
  onToggleFavorite?: (channelId: number) => void;
  isFavorite?: (channelId: number) => boolean;
  isOutdated?: (channelId: number) => boolean;
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

const ChannelCard = memo(function ChannelCard({
  channel,
  index,
  onSelect,
  onAddToQuad,
  onToggleFavorite,
  isFav,
  outdated,
}: {
  channel: TVChannel;
  index: number;
  onSelect: (channel: TVChannel) => void;
  onAddToQuad?: (channel: TVChannel) => void;
  onToggleFavorite?: (channelId: number) => void;
  isFav: boolean;
  outdated: boolean;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.015, 0.3) }}
      className={`group relative flex flex-col items-center gap-1.5 rounded-xl bg-card/60 border p-2.5 transition-all hover:bg-card active:scale-[0.97] ${
        outdated ? "border-destructive/40 opacity-60" : "border-white/5 hover:border-primary/30"
      }`}
    >
      <button
        onClick={() => onSelect(channel)}
        className="flex flex-col items-center gap-1.5 w-full"
      >
        <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-black/40 overflow-hidden">
          {channel.logo && !imgError ? (
            <img
              src={channel.logo}
              alt={channel.name}
              className="h-8 w-8 object-contain"
              loading="lazy"
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="text-xs font-bold text-foreground">{initials(channel.name)}</span>
          )}
          {outdated ? (
            <div className="absolute -bottom-0.5 -right-0.5">
              <AlertTriangle className="h-2.5 w-2.5 text-destructive" />
            </div>
          ) : (
            <div className="absolute -bottom-0.5 -right-0.5">
              <Radio className="h-1.5 w-1.5 text-green-400 animate-pulse" />
            </div>
          )}
        </div>
        <div className="w-full text-center min-w-0">
          <p className="text-[10px] font-medium text-foreground truncate leading-tight">{channel.name}</p>
          <p className="text-[8px] text-muted-foreground truncate">{channel.category}</p>
        </div>
      </button>

      {onToggleFavorite && (
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavorite(channel.id); }}
          className="absolute top-1 right-1 p-1 rounded-full transition-colors hover:bg-white/10"
        >
          <Heart
            className={`h-3 w-3 transition-colors ${isFav ? "fill-red-500 text-red-500" : "text-muted-foreground/50"}`}
          />
        </button>
      )}

      {onAddToQuad && (
        <button
          onClick={(e) => { e.stopPropagation(); onAddToQuad(channel); }}
          className="absolute top-1 left-1 p-1 rounded-full transition-colors hover:bg-white/10"
          title="Adicionar ao Quad View"
        >
          <Grid2X2 className="h-3 w-3 text-muted-foreground/50 hover:text-foreground" />
        </button>
      )}
    </motion.div>
  );
});

export const TVChannelGrid = memo(function TVChannelGrid({
  channels,
  onChannelSelect,
  onAddToQuad,
  onToggleFavorite,
  isFavorite,
  isOutdated,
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
    <div className="grid grid-cols-2 gap-1.5 py-2">
      {channels.map((channel, index) => (
        <ChannelCard
          key={channel.id}
          channel={channel}
          index={index}
          onSelect={onChannelSelect}
          onAddToQuad={onAddToQuad}
          onToggleFavorite={onToggleFavorite}
          isFav={isFavorite?.(channel.id) ?? false}
          outdated={isOutdated?.(channel.id) ?? false}
        />
      ))}
    </div>
  );
});
