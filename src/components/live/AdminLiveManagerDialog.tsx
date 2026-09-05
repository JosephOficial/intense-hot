import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  useAdminLiveShow,
  useSaveAdminLiveShow,
  type AdminLiveMedia,
} from "@/hooks/useAdminLive";
import { ArrowDown, ArrowUp, Film, Image as ImageIcon, Loader2, RotateCcw, Trash2 } from "lucide-react";

const MAX_PER_TYPE = 10;

function toLocalInput(value?: string | null) {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromLocalInput(value: string) {
  return value ? new Date(value).toISOString() : null;
}

export function AdminLiveManagerDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: show } = useAdminLiveShow();
  const save = useSaveAdminLiveShow();

  const [title, setTitle] = useState("Live do ADM");
  const [media, setMedia] = useState<AdminLiveMedia[]>([]);
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [enabled, setEnabled] = useState(true);
  const [slideSeconds, setSlideSeconds] = useState(8);
  const [uploading, setUploading] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTitle(show?.title ?? "Live do ADM");
    setMedia(show?.media ?? []);
    setStartsAt(toLocalInput(show?.starts_at));
    setEndsAt(toLocalInput(show?.ends_at));
    setEnabled(show?.is_enabled ?? true);
    setSlideSeconds(show?.slide_seconds ?? 8);
  }, [open, show]);

  const counts = {
    image: media.filter((m) => m.type === "image").length,
    video: media.filter((m) => m.type === "video").length,
  };

  const handleFiles = async (files: FileList | null, type: "image" | "video") => {
    if (!files?.length) return;
    const allowed = MAX_PER_TYPE - counts[type];
    if (allowed <= 0) {
      toast({
        title: "Limite atingido",
        description: `Você já tem ${MAX_PER_TYPE} ${type === "image" ? "fotos" : "vídeos"}.`,
        variant: "destructive",
      });
      return;
    }
    setUploading(true);
    try {
      const chosen = Array.from(files).slice(0, allowed);
      const uploaded: AdminLiveMedia[] = [];
      for (const file of chosen) {
        const ext = file.name.split(".").pop() || (type === "image" ? "jpg" : "mp4");
        const path = `admin-live/${Date.now()}-${crypto.randomUUID()}.${ext}`;
        const { error } = await supabase.storage
          .from("user-content")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (error) throw error;
        const { data } = supabase.storage.from("user-content").getPublicUrl(path);
        uploaded.push({ id: crypto.randomUUID(), type, url: data.publicUrl });
      }
      setMedia((prev) => [...prev, ...uploaded]);
      toast({ title: "Enviado!", description: `${uploaded.length} arquivo(s) adicionado(s).` });
    } catch (e: any) {
      toast({ title: "Erro no envio", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (photoRef.current) photoRef.current.value = "";
      if (videoRef.current) videoRef.current.value = "";
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    setMedia((prev) => {
      const next = [...prev];
      const target = index + dir;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  };

  const persist = async (override?: { starts_at?: string | null; ends_at?: string | null; is_enabled?: boolean }) => {
    try {
      await save.mutateAsync({
        id: show?.id,
        title,
        media,
        slide_seconds: slideSeconds,
        starts_at: override?.starts_at !== undefined ? override.starts_at : fromLocalInput(startsAt),
        ends_at: override?.ends_at !== undefined ? override.ends_at : fromLocalInput(endsAt),
        is_enabled: override?.is_enabled !== undefined ? override.is_enabled : enabled,
      });
      toast({ title: "Live salva!", description: "As alterações foram aplicadas." });
      return true;
    } catch (e: any) {
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" });
      return false;
    }
  };

  const restartNow = async () => {
    const start = new Date();
    const previousDuration =
      startsAt && endsAt
        ? new Date(endsAt).getTime() - new Date(startsAt).getTime()
        : 60 * 60 * 1000;
    const end = new Date(start.getTime() + Math.max(previousDuration, 5 * 60 * 1000));
    setStartsAt(toLocalInput(start.toISOString()));
    setEndsAt(toLocalInput(end.toISOString()));
    setEnabled(true);
    await persist({ starts_at: start.toISOString(), ends_at: end.toISOString(), is_enabled: true });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Live do ADM</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label>Título da live</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <Label>Início</Label>
              <Input
                type="datetime-local"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Término</Label>
              <Input
                type="datetime-local"
                value={endsAt}
                onChange={(e) => setEndsAt(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="text-sm font-medium">Live ativa</p>
              <p className="text-xs text-muted-foreground">
                Desligue para tirar a live do ar imediatamente.
              </p>
            </div>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>

          <div className="space-y-1.5">
            <Label>Segundos por foto</Label>
            <Input
              type="number"
              min={3}
              max={60}
              value={slideSeconds}
              onChange={(e) => setSlideSeconds(Number(e.target.value) || 8)}
            />
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              disabled={uploading || counts.image >= MAX_PER_TYPE}
              onClick={() => photoRef.current?.click()}
            >
              <ImageIcon className="mr-1.5 h-4 w-4" /> Fotos ({counts.image}/{MAX_PER_TYPE})
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              disabled={uploading || counts.video >= MAX_PER_TYPE}
              onClick={() => videoRef.current?.click()}
            >
              <Film className="mr-1.5 h-4 w-4" /> Vídeos ({counts.video}/{MAX_PER_TYPE})
            </Button>
          </div>
          <input
            ref={photoRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => handleFiles(e.target.files, "image")}
          />
          <input
            ref={videoRef}
            type="file"
            accept="video/*"
            multiple
            hidden
            onChange={(e) => handleFiles(e.target.files, "video")}
          />

          {uploading && (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Enviando arquivos...
            </p>
          )}

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Ordem de exibição (pode alternar foto e vídeo à vontade)
            </p>
            {media.length === 0 && (
              <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                Nenhuma mídia adicionada ainda.
              </p>
            )}
            {media.map((m, i) => (
              <div key={m.id} className="flex items-center gap-2 rounded-lg border border-border p-2">
                <span className="w-5 text-center text-xs text-muted-foreground">{i + 1}</span>
                {m.type === "image" ? (
                  <img src={m.url} alt="" className="h-12 w-12 rounded object-cover" />
                ) : (
                  <video src={m.url} className="h-12 w-12 rounded object-cover" muted />
                )}
                <span className="flex-1 truncate text-xs">
                  {m.type === "image" ? "Foto" : "Vídeo"}
                </span>
                <Button size="icon" variant="ghost" onClick={() => move(i, -1)} aria-label="Subir">
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button size="icon" variant="ghost" onClick={() => move(i, 1)} aria-label="Descer">
                  <ArrowDown className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setMedia((prev) => prev.filter((x) => x.id !== m.id))}
                  aria-label="Remover"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-1">
            <Button variant="outline" className="flex-1" onClick={restartNow} disabled={save.isPending}>
              <RotateCcw className="mr-1.5 h-4 w-4" /> Recomeçar agora
            </Button>
            <Button
              className="flex-1"
              disabled={save.isPending || uploading}
              onClick={async () => {
                const ok = await persist();
                if (ok) onOpenChange(false);
              }}
            >
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
