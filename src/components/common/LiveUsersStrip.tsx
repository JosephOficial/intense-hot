import { memo, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@supabase/auth-helpers-react";
import { supabase } from "@/integrations/supabase/client";
import { LiveUserDialog, type LiveUser } from "./LiveUserDialog";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useAdminLiveShow, isAdminLiveOnAir } from "@/hooks/useAdminLive";
import { AdminLivePlayer } from "@/components/live/AdminLivePlayer";
import { AdminLiveManagerDialog } from "@/components/live/AdminLiveManagerDialog";
import { Radio, Settings } from "lucide-react";

/** Considera "ao vivo" apenas quem esteve ativo nos últimos 5 minutos. */
const ONLINE_WINDOW_MS = 5 * 60 * 1000;

async function fetchLiveUsers(): Promise<LiveUser[]> {
  const since = new Date(Date.now() - ONLINE_WINDOW_MS).toISOString();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, user_id, full_name, username, avatar_url, city, state, updated_at")
    .eq("availability_status", "online")
    .gte("updated_at", since)
    .order("updated_at", { ascending: false })
    .limit(20);
  if (error) throw error;
  return (data ?? []) as LiveUser[];
}

export const LiveUsersStrip = memo(function LiveUsersStrip() {
  const [selected, setSelected] = useState<LiveUser | null>(null);
  const [adminPlayerOpen, setAdminPlayerOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const queryClient = useQueryClient();
  const authUser = useUser();
  const { data: adminInfo } = useAdminCheck(authUser?.id);
  const isAdmin = !!adminInfo?.isAdmin;
  const { data: adminShow } = useAdminLiveShow();
  const adminOnAir = isAdminLiveOnAir(adminShow);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["live-users-strip"],
    queryFn: fetchLiveUsers,
    staleTime: 15_000,
    refetchInterval: 20_000,
  });

  // Atualiza a barra em tempo real quando alguém entra ou sai
  useEffect(() => {
    const channel = supabase
      .channel("live-users-presence")
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "profiles" },
        () => {
          queryClient.invalidateQueries({ queryKey: ["live-users-strip"] });
        }
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  if (isLoading) {
    return (
      <div className="flex gap-4 overflow-hidden px-4 pt-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex w-[72px] shrink-0 flex-col items-center gap-2">
            <div className="h-[68px] w-[68px] animate-pulse rounded-full bg-white/10" />
            <div className="h-2.5 w-12 animate-pulse rounded bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  const showStrip = users.length > 0 || adminOnAir || isAdmin;
  if (!showStrip) return null;

  return (
    <>
      <div className="overflow-x-auto px-4 pt-4 pb-1 [scrollbar-width:thin]">
        <div className="flex gap-4">
          {isAdmin && (
            <button
              type="button"
              onClick={() => setManagerOpen(true)}
              className="flex w-[76px] shrink-0 flex-col items-center gap-2 focus:outline-none"
              aria-label="Gerenciar live do ADM"
            >
              <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-dashed border-primary/60 bg-primary/10">
                <Settings className="h-6 w-6 text-primary" />
              </div>
              <span className="w-full truncate text-center text-[11px] text-foreground/85">
                Minha live
              </span>
            </button>
          )}

          {adminOnAir && (
            <button
              type="button"
              onClick={() => setAdminPlayerOpen(true)}
              className="flex w-[76px] shrink-0 flex-col items-center gap-2 focus:outline-none"
              aria-label={`Assistir ${adminShow?.title}`}
            >
              <div className="relative">
                <div className="rounded-full p-[2.5px] ring-2 ring-primary">
                  {adminShow?.media[0]?.type === "video" ? (
                    <video
                      src={adminShow.media[0].url}
                      muted
                      className="h-[64px] w-[64px] rounded-full object-cover"
                    />
                  ) : (
                    <img
                      src={adminShow?.media[0]?.url || "/placeholder.svg"}
                      alt={adminShow?.title || "Live"}
                      loading="lazy"
                      className="h-[64px] w-[64px] rounded-full object-cover"
                    />
                  )}
                </div>
                <span className="absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-[4px] bg-primary px-1.5 py-[1px] text-[8px] font-bold uppercase tracking-wide text-primary-foreground">
                  <Radio className="h-2 w-2" /> ao vivo
                </span>
              </div>
              <span className="w-full truncate text-center text-[11px] text-foreground/85">
                {adminShow?.title || "Live do ADM"}
              </span>
            </button>
          )}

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
      <AdminLivePlayer
        show={adminShow ?? null}
        open={adminPlayerOpen}
        onOpenChange={setAdminPlayerOpen}
      />
      {isAdmin && <AdminLiveManagerDialog open={managerOpen} onOpenChange={setManagerOpen} />}
    </>
  );
});
