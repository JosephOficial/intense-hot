import { memo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { LiveUserDialog, type LiveUser } from "./LiveUserDialog";

async function fetchLiveUsers(): Promise<LiveUser[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, user_id, full_name, username, avatar_url, city, state")
    .eq("availability_status", "online")
    .order("updated_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  return (data ?? []) as LiveUser[];
}

export const LiveUsersStrip = memo(function LiveUsersStrip() {
  const [selected, setSelected] = useState<LiveUser | null>(null);
  const { data: users = [], isLoading } = useQuery({
    queryKey: ["live-users-strip"],
    queryFn: fetchLiveUsers,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-hidden px-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex w-[72px] shrink-0 flex-col items-center gap-2">
            <div className="h-[68px] w-[68px] animate-pulse rounded-full bg-white/10" />
            <div className="h-2.5 w-12 animate-pulse rounded bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  if (users.length === 0) return null;

  return (
    <>
      <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:thin]">
        <div className="flex gap-4">
          {users.map((u) => (
            <button
              key={u.id}
              type="button"
              onClick={() => setSelected(u)}
              className="flex w-[76px] shrink-0 flex-col items-center gap-2 focus:outline-none"
              aria-label={`Ver ${u.full_name} ao vivo`}
            >
              <div className="relative">
                <div className="rounded-full p-[2.5px] ring-2 ring-primary">
                  <img
                    src={u.avatar_url || "/placeholder.svg"}
                    alt={`Foto de ${u.full_name}`}
                    loading="lazy"
                    className="h-[64px] w-[64px] rounded-full object-cover"
                  />
                </div>
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-[4px] bg-primary px-1.5 py-[1px] text-[8px] font-bold uppercase tracking-wide text-primary-foreground">
                  ao vivo
                </span>
              </div>
              <span className="w-full truncate text-center text-[11px] text-foreground/85">
                {u.username || u.full_name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <LiveUserDialog user={selected} onOpenChange={(open) => !open && setSelected(null)} />
    </>
  );
});
