import { useCallback, useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, Music2, Search, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { FunctionsHttpError } from "@supabase/supabase-js";
import { SpotifyTrackData, buildSpotifyContent } from "./SpotifyTrackMessage";

interface SpotifySearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: (content: string, type: string) => Promise<void>;
}

export function SpotifySearchDialog({ open, onOpenChange, onSend }: SpotifySearchDialogProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [tracks, setTracks] = useState<SpotifyTrackData[]>([]);
  const [sendingId, setSendingId] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const search = useCallback(async (q: string) => {
    if (!q.trim()) {
      setTracks([]);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("spotify-search", { body: { q } });
      if (error) {
        const details = error instanceof FunctionsHttpError ? await error.context.text() : error.message;
        console.error("spotify-search failed:", details);
        toast.error("Não foi possível buscar no Spotify.");
        return;
      }
      setTracks(data?.tracks ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(query), 450);
    return () => debounceRef.current && clearTimeout(debounceRef.current);
  }, [query, open, search]);

  useEffect(() => {
    if (!open) {
      setQuery("");
      setTracks([]);
    }
  }, [open]);

  const handleSend = async (track: SpotifyTrackData) => {
    setSendingId(track.id);
    try {
      await onSend(buildSpotifyContent(track), "text");
      toast.success("Música enviada!");
      onOpenChange(false);
    } catch {
      toast.error("Erro ao enviar a música.");
    } finally {
      setSendingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-0 overflow-hidden">
        <DialogHeader className="px-4 pt-4">
          <DialogTitle className="flex items-center gap-2 text-base">
            <Music2 className="h-5 w-5 text-emerald-500" /> Buscar música no Spotify
          </DialogTitle>
        </DialogHeader>

        <div className="px-4 pb-3 pt-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nome da música ou cantor (sem playlists)..."
              className="pl-9"
            />
          </div>
        </div>

        <div className="max-h-[55vh] overflow-y-auto px-2 pb-4">
          {loading && (
            <div className="flex justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-500" />
            </div>
          )}

          {!loading && query && tracks.length === 0 && (
            <div className="py-8 px-4 text-center text-sm text-muted-foreground space-y-1">
              <p>Nenhuma música encontrada.</p>
              <p className="text-xs">Busque pelo nome exato da música ou do cantor. Playlists e estilos (ex: "funk com eletrônica") não aparecem.</p>
            </div>
          )}

          {!loading && !query && (
            <div className="py-8 px-4 text-center text-sm text-muted-foreground space-y-1">
              <p>Pesquise uma música e envie na sala.</p>
              <p className="text-xs">Dica: digite o nome da música ou do cantor, ex: "Alok" ou "Baianá".</p>
            </div>
          )}

          {tracks.map((track) => (
            <div key={track.id} className="flex items-center gap-3 rounded-xl p-2 hover:bg-muted/50">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                {track.cover && (
                  <img src={track.cover} alt={`Capa de ${track.name}`} className="h-full w-full object-cover" loading="lazy" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{track.name}</p>
                <p className="truncate text-xs text-muted-foreground">{track.artist}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="shrink-0 text-emerald-500"
                onClick={() => handleSend(track)}
                disabled={sendingId === track.id}
                aria-label={`Enviar ${track.name}`}
              >
                {sendingId === track.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
