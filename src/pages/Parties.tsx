import { useState } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { CalendarPlus, Loader2, PartyPopper } from "lucide-react";
import { Header } from "@/components/Header";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { PartyEventCard } from "@/components/parties/PartyEventCard";
import { PartyEventManagerDialog } from "@/components/parties/PartyEventManagerDialog";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { usePartyEvents, useTogglePartyParticipation } from "@/hooks/usePartyEvents";
import { useToast } from "@/components/ui/use-toast";
import type { PartyEvent } from "@/types/parties";

export default function Parties() {
  const user = useUser();
  const { toast } = useToast();
  const { data: adminInfo } = useAdminCheck(user?.id);
  const { data: events = [], isLoading, error } = usePartyEvents();
  const toggleParticipation = useTogglePartyParticipation();
  const [managerOpen, setManagerOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<PartyEvent | null>(null);

  const toggle = async (event: PartyEvent) => {
    try {
      await toggleParticipation.mutateAsync({ eventId: event.id, participating: event.is_participating });
      toast({ title: event.is_participating ? "Participação removida" : "Presença confirmada" });
    } catch (mutationError) {
      toast({ title: "Não foi possível atualizar", description: (mutationError as Error).message, variant: "destructive" });
    }
  };

  const openNew = () => { setEditingEvent(null); setManagerOpen(true); };
  const openEdit = (event: PartyEvent) => { setEditingEvent(event); setManagerOpen(true); };

  return <div className="min-h-screen bg-background pb-24 pt-20">
    <Header title="Festa e Recados" />
    <main className="mx-auto w-full max-w-2xl space-y-5 px-3 sm:px-5">
      {adminInfo?.isAdmin && <Button onClick={openNew} className="w-full gap-2"><CalendarPlus className="h-5 w-5" />Criar evento</Button>}

      {isLoading && <div className="flex min-h-64 items-center justify-center"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div>}
      {error && <div className="rounded-md border border-destructive/40 bg-destructive/10 p-5 text-center text-sm text-destructive">Não foi possível carregar os eventos.</div>}
      {!isLoading && !error && events.length === 0 && <div className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-md border border-dashed border-border text-center"><PartyPopper className="h-10 w-10 text-primary" /><h2 className="text-lg font-semibold">Nenhum evento publicado</h2><p className="max-w-xs text-sm text-muted-foreground">Os próximos eventos e recados aparecerão aqui.</p></div>}

      {events.map((event) => <PartyEventCard key={event.id} event={event} isAdmin={Boolean(adminInfo?.isAdmin)} isToggling={toggleParticipation.isPending} onToggleParticipation={() => toggle(event)} onEdit={() => openEdit(event)} />)}
    </main>

    {adminInfo?.isAdmin && <PartyEventManagerDialog open={managerOpen} onOpenChange={setManagerOpen} event={editingEvent} />}
    <BottomNav />
  </div>;
}
