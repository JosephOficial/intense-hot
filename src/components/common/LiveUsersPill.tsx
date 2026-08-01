import { memo } from "react";

interface LiveUsersPillProps {
  onlineUsers: number;
}

export const LiveUsersPill = memo(function LiveUsersPill({ onlineUsers }: LiveUsersPillProps) {
  return (
    <div className="flex justify-center">
      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3.5 py-1.5 backdrop-blur-xl">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
        </span>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground/90">
          {onlineUsers.toString().padStart(2, "0")} ao vivo
        </span>
      </div>
    </div>
  );
});
