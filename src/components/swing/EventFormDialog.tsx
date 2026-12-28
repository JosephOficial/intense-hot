import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useDeleteSwingEvent, useSaveSwingEvent } from "@/hooks/useSwingHouses";
import type { SwingHouse, SwingHouseEvent } from "@/types/swing";
import { DeleteButton } from "./DeleteButton";

interface EventFormDialogProps {
  house: SwingHouse;
  event?: SwingHouseEvent;
  onClose: () => void;
}

export function EventFormDialog({ house, event, onClose }: EventFormDialogProps) {
  const { toast } = useToast();
  const saveEvent = useSaveSwingEvent();
  const deleteEvent = useDeleteSwingEvent();
  const [form, setForm] = useState({
    title: event?.title ?? "",
    event_date: event?.date.split("/").reverse().join("-") ?? "",
    event_time: event?.time ?? "",
    description: event?.description ?? "",
    price: event?.price ?? "",
    highlight: event?.highlight ?? "",
  });
  const busy = saveEvent.isPending || deleteEvent.isPending;

  const submit = async (submitEvent: FormEvent) => {
    submitEvent.preventDefault();
    const title = form.title.trim();
    if (!title || !form.event_date || !form.event_time) {
      toast({ title: "Preencha nome, data e horário", variant: "destructive" });
      return;
    }
    try {
      await saveEvent.mutateAsync({
        ...form, id: event?.id, house_id: house.id, title,
        description: form.description.trim() || null, price: form.price.trim() || null, highlight: form.highlight.trim() || null,
      });
      toast({ title: event ? "Evento atualizado" : "Evento marcado" });
      onClose();
    } catch (error) {
      toast({ title: "Não foi possível salvar", description: (error as Error).message, variant: "destructive" });
    }
  };

  const remove = async () => {
    try {
      await deleteEvent.mutateAsync(event!.id);
      toast({ title: "Evento excluído" });
      onClose();
    } catch (error) {
      toast({ title: "Não foi possível excluir", description: (error as Error).message, variant: "destructive" });
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-md overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>{event ? "Editar evento" : "Novo evento"}</DialogTitle>
          <DialogDescription>{house.name}, {house.location}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div><Label htmlFor="event-title">Nome do evento</Label><Input id="event-title" value={form.title} maxLength={120} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="event-date">Data</Label><Input id="event-date" type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></div>
            <div><Label htmlFor="event-time">Horário</Label><Input id="event-time" type="time" value={form.event_time} onChange={(e) => setForm({ ...form, event_time: e.target.value })} /></div>
            <div><Label htmlFor="event-price">Preço</Label><Input id="event-price" placeholder="R$ 150,00" value={form.price} maxLength={40} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
            <div><Label htmlFor="event-highlight">Destaque</Label><Input id="event-highlight" placeholder="Só casais" value={form.highlight} maxLength={40} onChange={(e) => setForm({ ...form, highlight: e.target.value })} /></div>
          </div>
          <div><Label htmlFor="event-description">Detalhes</Label><Textarea id="event-description" value={form.description} maxLength={1500} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <DialogFooter className="gap-2">
            {event && <DeleteButton confirmLabel="Excluir evento?" disabled={busy} onDelete={remove} />}
            <Button type="submit" disabled={busy}>Salvar evento</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
