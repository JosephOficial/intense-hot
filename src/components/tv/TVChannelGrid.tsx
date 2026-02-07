import { memo, useState } from "react";
import { Radio } from "lucide-react";
import { motion } from "framer-motion";
import type { TVChannel } from "@/data/tvChannels";

interface TVChannelGridProps {
  channels: TVChannel[];
  onChannelSelect: (channel: TVChannel) => void;
}

const ChannelCard = memo(function ChannelCard({
  channel,
  index,
  onSelect,
}: {
  channel: TVChannel;
  index: number;
  onSelect: (channel: TVChannel) => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: Math.min(index * 0.03, 0.5) }}
      onClick={() => onSelect(channel)}
      className="group flex flex-col items-center rounded-xl bg-card/80 border border-white/5 p-3 transition-all hover:bg-card hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 active:scale-95"
    >
      <div className="relative mb-2 flex h-14 w-14 items-center justify-center rounded-xl bg-black/40 overflow-hidden">
        {!imgError ? (
          <img
            src={channel.logo}
            alt={channel.name}
            className="h-10 w-10 object-contain"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <span className="text-2xl">📺</span>
        )}
        <div className="absolute -bottom-0.5 -right-0.5">
          <Radio className="h-2.5 w-2.5 text-green-400 animate-pulse" />
        </div>
      </div>
      <p className="w-full text-center text-xs font-medium text-white/90 line-clamp-2 leading-tight">
        {channel.name}
      </p>
    </motion.button>
  );
});

export const TVChannelGrid = memo(function TVChannelGrid({
  channels,
  onChannelSelect,
}: TVChannelGridProps) {
  if (channels.length === 0) {
    return (
      <div className="flex items-center justify-center py-16 text-muted-foreground">
        <p>Nenhum canal nesta categoria</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6">
      {channels.map((channel, index) => (
        <ChannelCard
          key={channel.id}
          channel={channel}
          index={index}
          onSelect={onChannelSelect}
        />
      ))}
    </div>
  );
});
