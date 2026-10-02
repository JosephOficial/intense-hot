import { useState } from "react";
import { CalendarDays, Clock3, MapPin, Pencil, Send, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { EventAudioPlayer } from "./EventAudioPlayer";
import { EventMediaCarousel } from "./EventMediaCarousel";
import type { PartyEvent } from "@/types/parties";

interface PartyEventCardProps {
  event: PartyEvent;
  isAdmin: boolean;
  isToggling: boolean;
  onToggleParticipation: () => void;
  onEdit: () => void;
}

function formatDate(value: string) {
  const date = new Date(`${value}T12:00:00`);
  return new Intl.DateTimeFormat("pt-BR").format(date);
}

export function PartyEventCard({ event, isAdmin, isToggling, onToggleParticipation, onEdit }: PartyEventCardProps) {
  const { toast } = useToast();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [participantsOpen, setParticipantsOpen] = useState(false);

  const invite = async () => {
    const url = `${window.location.origin}/salas?evento=${event.id}`;
    const data = { title: event.title, text: `Você está convidado para ${event.title}`, url };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(url);
        toast({ title: "Convite copiado", description: "O link está pronto para enviar." });
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") toast({ title: "Não foi possível compartilhar", variant: "destructive" });
    }
  };

  const shownParticipants = event.participants.slice(0, 6);
  return (
    <article id={`evento-${event.id}`} className="overflow-hidden rounded-md border-2 border-primary bg-card-soft shadow-[0_10px_28px_hsl(var(--primary)/0.16)]">
      <EventMediaCarousel media={event.media} title={event.title} />
      <div className="space-y-4 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-xl font-semibold leading-tight text-card-foreground sm:text-2xl">{event.title}</h2>
          {isAdmin && <Button variant="ghost" size="icon" onClick={onEdit} aria-label={`Editar ${event.title}`}><Pencil className="h-4 w-4" /></Button>}
        </div>

        <div className="space-y-2 text-sm text-muted-foreground sm:text-base">
          <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" /><span className="truncate">{event.address}</span></p>
          <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0" />{formatDate(event.event_date)}</p>
          <p className="flex items-center gap-2"><Clock3 className="h-4 w-4 shrink-0" />{event.event_time.slice(0, 5)}</p>
          <div className="flex min-h-9 items-center gap-2">
            <Users className="h-4 w-4 shrink-0" />
            <span>{event.participant_count} {event.participant_count === 1 ? "participante" : "participantes"}</span>
            <div className="ml-1 flex -space-x-2">
              {shownParticipants.map((participant) => participant.avatar_url ? (
                <img key={participant.user_id} src={participant.avatar_url} alt={participant.full_name} className="h-8 w-8 rounded-full border-2 border-card object-cover" />
              ) : (
                <span key={participant.user_id} className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-card bg-muted text-xs font-semibold">{participant.full_name.charAt(0)}</span>
              ))}
              {event.participant_count > 6 && <span className="flex h-8 min-w-8 items-center justify-center rounded-full border-2 border-card bg-secondary px-1 text-xs font-semibold">+{event.participant_count - 6}</span>}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" size="lg" onClick={() => setDetailsOpen(true)}>Ver +</Button>
          <Button size="lg" onClick={onToggleParticipation} disabled={isToggling}>{event.is_participating ? "Sair do evento" : "Participar"}</Button>
        </div>

        {event.audio_url && <EventAudioPlayer src={event.audio_url} />}

        <Button variant="secondary" size="lg" className="w-full gap-2" onClick={invite}><Send className="h-5 w-5" />Enviar convite</Button>
        <Button variant="link" className="w-full text-base font-semibold" onClick={() => setParticipantsOpen(true)}>Ver participantes</Button>
      </div>

      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto p-0 sm:max-w-xl">
          <EventMediaCarousel media={event.media} title={event.title} />
          <div className="space-y-4 p-5">
            <DialogHeader><DialogTitle>{event.title}</DialogTitle></DialogHeader>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" />{event.address}</p>
              <p className="flex gap-2"><CalendarDays className="h-4 w-4 shrink-0" />{formatDate(event.event_date)} às {event.event_time.slice(0, 5)}</p>
            </div>
            {event.description && <p className="whitespace-pre-wrap text-sm leading-relaxed">{event.description}</p>}
            {event.notices.length > 0 && <section className="space-y-2"><h3 className="font-semibold">Recados</h3>{event.notices.map((notice) => <p key={notice.id} className="rounded-md bg-secondary p-3 text-sm whitespace-pre-wrap">{notice.content}</p>)}</section>}
            {event.audio_url && <EventAudioPlayer src={event.audio_url} />}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={participantsOpen} onOpenChange={setParticipantsOpen}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-md">
          <DialogHeader><DialogTitle>Participantes</DialogTitle></DialogHeader>
          {event.participants.length ? <div className="space-y-2">{event.participants.map((participant) => <div key={participant.user_id} className="flex items-center gap-3 rounded-md bg-secondary p-3">{participant.avatar_url ? <img src={participant.avatar_url} alt="" className="h-11 w-11 rounded-full object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-full bg-muted font-semibold">{participant.full_name.charAt(0)}</span>}<span className="font-medium">{participant.full_name}</span></div>)}</div> : <p className="py-8 text-center text-muted-foreground">Ainda não há participantes.</p>}
        </DialogContent>
      </Dialog>
    </article>
  );
}
