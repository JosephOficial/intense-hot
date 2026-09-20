import { ChangeEvent, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Music2, Trash2, Video } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { useDeletePartyEvent, useSavePartyEvent } from "@/hooks/usePartyEvents";
import { compressVideoToFullHD } from "@/utils/videoCompression";

function describeUploadError(error: unknown) {
  const message = (error as Error)?.message || "";
  if (/payload|too large|413|exceeded/i.test(message)) return "O arquivo é muito grande. Envie um vídeo mais curto.";
  if (/row-level security|not authorized|403/i.test(message)) return "Apenas o administrador pode enviar mídia do evento.";
  return message || "Tente novamente.";
}
import type { PartyEvent, PartyEventMedia, PartyMediaType } from "@/types/parties";

interface ManagerProps { open: boolean; onOpenChange: (open: boolean) => void; event?: PartyEvent | null; }
const emptyForm = { title: "", address: "", event_date: "", event_time: "", description: "", is_featured: false, is_published: true, audio_url: null as string | null };

export function PartyEventManagerDialog({ open, onOpenChange, event }: ManagerProps) {
  const { toast } = useToast();
  const saveEvent = useSavePartyEvent();
  const deleteEvent = useDeletePartyEvent();
  const [form, setForm] = useState(emptyForm);
  const [media, setMedia] = useState<Omit<PartyEventMedia, "id" | "event_id">[]>([]);
  const [notice, setNotice] = useState("");
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) return;
    setForm(event ? { title: event.title, address: event.address, event_date: event.event_date, event_time: event.event_time.slice(0, 5), description: event.description || "", is_featured: event.is_featured, is_published: event.is_published, audio_url: event.audio_url } : emptyForm);
    setMedia(event?.media.map(({ media_type, media_url, position }) => ({ media_type, media_url, position })) || []);
    setNotice("");
  }, [event, open]);

  const upload = async (file: File, folder: "media" | "audio") => {
    const extension = file.name.split(".").pop()?.toLowerCase() || "bin";
    const path = `party-events/${event?.id || "new"}/${folder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage.from("user-content").upload(path, file, { contentType: file.type });
    if (error) throw error;
    return supabase.storage.from("user-content").getPublicUrl(path).data.publicUrl;
  };

  const addMedia = async (inputEvent: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(inputEvent.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded: Omit<PartyEventMedia, "id" | "event_id">[] = [];
      for (const original of files) {
        const isVideo = original.type.startsWith("video/");
        if (isVideo) {
          setStatus(`Preparando ${original.name}...`);
        }
        const file = isVideo
          ? await compressVideoToFullHD(original, (percent) => setStatus(`Ajustando vídeo para Full HD... ${percent}%`))
          : original;
        setStatus(`Enviando ${file.name}...`);
        uploaded.push({
          media_type: (isVideo ? "video" : "image") as PartyMediaType,
          media_url: await upload(file, "media"),
          position: 0,
        });
      }
      setMedia((current) => [...current, ...uploaded].map((item, position) => ({ ...item, position })));
    } catch (error) {
      toast({ title: "Falha ao enviar mídia", description: describeUploadError(error), variant: "destructive" });
    } finally { setUploading(false); setStatus(""); inputEvent.target.value = ""; }
  };

  const addAudio = async (inputEvent: ChangeEvent<HTMLInputElement>) => {
    const file = inputEvent.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const audioUrl = await upload(file, "audio");
      setForm((current) => ({ ...current, audio_url: audioUrl }));
    }
    catch (error) { toast({ title: "Falha ao enviar áudio", description: (error as Error).message, variant: "destructive" }); }
    finally { setUploading(false); inputEvent.target.value = ""; }
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= media.length) return;
    setMedia((current) => { const next = [...current]; [next[index], next[target]] = [next[target], next[index]]; return next.map((item, position) => ({ ...item, position })); });
  };

  const submit = async () => {
    if (!form.title.trim() || !form.address.trim() || !form.event_date || !form.event_time) {
      toast({ title: "Preencha título, endereço, data e horário", variant: "destructive" }); return;
    }
    if (!media.length) { toast({ title: "Adicione ao menos uma foto ou vídeo", variant: "destructive" }); return; }
    try {
      await saveEvent.mutateAsync({ event: { ...form, id: event?.id }, media, notice });
      toast({ title: event ? "Evento atualizado" : "Evento criado" });
      onOpenChange(false);
    } catch (error) { toast({ title: "Não foi possível salvar", description: (error as Error).message, variant: "destructive" }); }
  };

  const removeEvent = async () => {
    if (!event || !window.confirm("Excluir este evento?")) return;
    try { await deleteEvent.mutateAsync(event.id); toast({ title: "Evento excluído" }); onOpenChange(false); }
    catch (error) { toast({ title: "Não foi possível excluir", description: (error as Error).message, variant: "destructive" }); }
  };

  return <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader><DialogTitle>{event ? "Editar evento" : "Criar evento"}</DialogTitle></DialogHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Label htmlFor="party-title">Título</Label><Input id="party-title" value={form.title} maxLength={120} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div className="sm:col-span-2"><Label htmlFor="party-address">Endereço</Label><Input id="party-address" value={form.address} maxLength={300} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
        <div><Label htmlFor="party-date">Data</Label><Input id="party-date" type="date" value={form.event_date} onChange={(e) => setForm({ ...form, event_date: e.target.value })} /></div>
        <div><Label htmlFor="party-time">Horário</Label><Input id="party-time" type="time" value={form.event_time} onChange={(e) => setForm({ ...form, event_time: e.target.value })} /></div>
        <div className="sm:col-span-2"><Label htmlFor="party-description">Detalhes</Label><Textarea id="party-description" value={form.description} maxLength={3000} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div className="sm:col-span-2"><Label htmlFor="party-notice">Novo recado</Label><Textarea id="party-notice" placeholder="Este recado será acrescentado ao evento" value={notice} maxLength={1000} onChange={(e) => setNotice(e.target.value)} /></div>
      </div>

      <section className="space-y-3"><div className="flex items-center justify-between"><Label>Fotos e vídeos</Label><Button asChild variant="secondary" size="sm"><label className="cursor-pointer gap-2"><ImagePlus className="h-4 w-4" />Adicionar<input type="file" accept="image/*,video/*" multiple className="sr-only" onChange={addMedia} disabled={uploading} /></label></Button></div>
        {media.length ? <div className="space-y-2">{media.map((item, index) => <div key={`${item.media_url}-${index}`} className="flex items-center gap-2 rounded-md bg-secondary p-2">{item.media_type === "video" ? <Video className="h-5 w-5" /> : <img src={item.media_url} alt="" className="h-10 w-14 rounded object-cover" />}<span className="min-w-0 flex-1 truncate text-sm">{item.media_type === "video" ? "Vídeo" : "Foto"} {index + 1}</span><Button variant="ghost" size="icon" onClick={() => move(index, -1)} disabled={index === 0}><ArrowUp className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => move(index, 1)} disabled={index === media.length - 1}><ArrowDown className="h-4 w-4" /></Button><Button variant="ghost" size="icon" onClick={() => setMedia((current) => current.filter((_, i) => i !== index))}><Trash2 className="h-4 w-4" /></Button></div>)}</div> : <p className="rounded-md border border-dashed p-5 text-center text-sm text-muted-foreground">Adicione as fotos e vídeos na ordem do carrossel.</p>}
      </section>

      <section className="space-y-2"><Label>Áudio do evento</Label><div className="flex items-center gap-2"><Button asChild variant="secondary"><label className="cursor-pointer gap-2"><Music2 className="h-4 w-4" />{form.audio_url ? "Trocar áudio" : "Adicionar áudio"}<input type="file" accept="audio/*" className="sr-only" onChange={addAudio} disabled={uploading} /></label></Button>{form.audio_url && <Button variant="ghost" onClick={() => setForm({ ...form, audio_url: null })}>Remover</Button>}</div></section>
      <div className="flex items-center justify-between rounded-md bg-secondary p-3"><div><p className="font-medium">Evento publicado</p><p className="text-xs text-muted-foreground">Usuários podem visualizar e participar.</p></div><Switch checked={form.is_published} onCheckedChange={(checked) => setForm({ ...form, is_published: checked })} /></div>
      {uploading && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{status || "Enviando arquivo..."}</p>}
      <DialogFooter className="gap-2">{event && <Button variant="destructive" onClick={removeEvent} disabled={deleteEvent.isPending}>Excluir</Button>}<Button onClick={submit} disabled={uploading || saveEvent.isPending}>{saveEvent.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Salvar evento</Button></DialogFooter>
    </DialogContent>
  </Dialog>;
}
