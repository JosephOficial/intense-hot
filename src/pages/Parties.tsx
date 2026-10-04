import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@supabase/auth-helpers-react";
import { CalendarPlus, Loader2, Lock, PartyPopper } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { PartyEventCard } from "@/components/parties/PartyEventCard";
import { PartyEventCompactCard } from "@/components/parties/PartyEventCompactCard";
import { PartyEventManagerDialog } from "@/components/parties/PartyEventManagerDialog";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { usePartyEvents, useTogglePartyParticipation } from "@/hooks/usePartyEvents";
import { useToast } from "@/components/ui/use-toast";
import type { PartyEvent } from "@/types/parties";

export default function Parties() {
  const user = useUser();
  const { toast } = useToast();
  const { data: adminInfo, isLoading: adminLoading } = useAdminCheck(user?.id);
  const { data: access, isLoading: accessLoading } = useQuery({
    queryKey: ["party-access", user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const [{ data: profile }, { data: subs }] = await Promise.all([
        supabase.from("profiles").select("is_couple").eq("user_id", user!.id).maybeSingle(),
        supabase.from("premium_subscriptions").select("id,expires_at").eq("user_id", user!.id).eq("status", "active"),
      ]);
      const vip = (subs || []).some((s) => !s.expires_at || new Date(s.expires_at) > new Date());
      return { couple: Boolean(profile?.is_couple), vip };
    },
  });
  const isAdmin = Boolean(adminInfo?.isAdmin);
  const allowed = isAdmin || (access?.couple && access?.vip);
  const { data: events = [], isLoading, error } = usePartyEvents();
  const toggleParticipation = useTogglePartyParticipation();
  const [managerOpen, setManagerOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<PartyEvent | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedEvent = events.find((event) => event.id === selectedId) ?? null;

  useEffect(() => {
    if (!events.length || !window.location.hash.startsWith("#evento-")) return;
    setSelectedId(window.location.hash.slice("#evento-".length));
  }, [events.length]);

  const toggle = async (event: PartyEvent) => {
    try {
      await toggleParticipation.mutateAsync({ eventId: event.id, participating: event.is_participating, title: event.title });
      toast({ title: event.is_participating ? "Participação removida" : "Presença confirmada" });
    } catch (mutationError) {
      toast({ title: "Não foi possível atualizar", description: (mutationError as Error).message, variant: "destructive" });
    }
  };

  const openNew = () => { setEditingEvent(null); setManagerOpen(true); };
  const openEdit = (event: PartyEvent) => { setEditingEvent(event); setManagerOpen(true); };
  const checking = adminLoading || accessLoading;

  return <div className="page-tinted min-h-screen pb-24 pt-20">
    <Header title="Festa e Recados" />
    <main className="mx-auto w-full max-w-2xl space-y-5 px-3 sm:px-5">
      {checking && <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>}
      {!checking && !allowed && <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border p-5 text-center"><Lock className="h-10 w-10 text-primary" /><h2 className="text-lg font-semibold">Eventos exclusivos</h2><p className="max-w-xs text-sm text-muted-foreground">{access?.couple ? "Os eventos são exclusivos para casais VIP. Assine para ver e participar." : "Os eventos são exclusivos para casais VIP."}</p>{access?.couple && <Button asChild><Link to="/planos">Ver planos VIP</Link></Button>}</div>}
      {!checking && allowed && <>
      {isAdmin && <Button onClick={openNew} className="w-full gap-2"><CalendarPlus className="h-5 w-5" />Criar evento</Button>}

      {isLoading && <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>}
      {error && <div className="rounded-md border border-destructive/40 bg-destructive/10 p-5 text-center text-sm text-destructive">Não foi possível carregar os eventos.</div>}
      {!isLoading && !error && events.length === 0 && <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border text-center"><PartyPopper className="h-10 w-10 text-primary" /><h2 className="text-lg font-semibold">Nenhum evento publicado</h2><p className="max-w-xs text-sm text-muted-foreground">Os próximos eventos e recados aparecerão aqui.</p></div>}

      {events.map((event) => <div key={event.id} id={`evento-${event.id}`} className="scroll-mt-24"><PartyEventCard event={event} isAdmin={isAdmin} isToggling={toggleParticipation.isPending} onToggleParticipation={() => toggle(event)} onEdit={() => openEdit(event)} /></div>)}
      </>}
    </main>

    {isAdmin && <PartyEventManagerDialog open={managerOpen} onOpenChange={setManagerOpen} event={editingEvent} />}
    <BottomNav />
  </div>;
}
