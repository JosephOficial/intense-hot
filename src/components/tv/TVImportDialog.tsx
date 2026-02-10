import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Download, Link, FileText, Loader2, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

interface TVImportDialogProps {
  onImportM3U: (content: string) => number;
  onImportUrl: (url: string) => Promise<number>;
  onClearCustom: () => void;
  customCount: number;
}

export function TVImportDialog({ onImportM3U, onImportUrl, onClearCustom, customCount }: TVImportDialogProps) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [m3uContent, setM3uContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"url" | "paste">("url");

  const handleImportUrl = async () => {
    if (!url.trim()) return;
    setLoading(true);
    try {
      const count = await onImportUrl(url.trim());
      toast({ title: "Importado!", description: `${count} canais encontrados.` });
      setUrl("");
    } catch {
      toast({ title: "Erro", description: "Não foi possível importar a lista. Verifique o link.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleImportPaste = () => {
    if (!m3uContent.trim()) return;
    const count = onImportM3U(m3uContent.trim());
    toast({ title: "Importado!", description: `${count} canais encontrados.` });
    setM3uContent("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className="flex items-center gap-1 rounded-full bg-card/60 px-3 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-card transition-all">
          <Download className="h-3.5 w-3.5" />
          Importar
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">Importar Canais IPTV</DialogTitle>
        </DialogHeader>

        {/* Mode toggle */}
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          <button
            onClick={() => setMode("url")}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
              mode === "url" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            <Link className="h-3.5 w-3.5" />
            Link M3U
          </button>
          <button
            onClick={() => setMode("paste")}
            className={`flex-1 flex items-center justify-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium transition-colors ${
              mode === "paste" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
            }`}
          >
            <FileText className="h-3.5 w-3.5" />
            Colar Lista
          </button>
        </div>

        {mode === "url" ? (
          <div className="space-y-3">
            <Input
              placeholder="https://exemplo.com/lista.m3u"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="text-sm"
            />
            <Button
              onClick={handleImportUrl}
              disabled={!url.trim() || loading}
              className="w-full"
              size="sm"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
              {loading ? "Importando..." : "Importar da URL"}
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Textarea
              placeholder={"#EXTM3U\n#EXTINF:-1 tvg-logo=\"...\" group-title=\"Filmes\",Nome do Canal\nhttps://stream.exemplo.com/canal.m3u8"}
              value={m3uContent}
              onChange={(e) => setM3uContent(e.target.value)}
              className="text-xs min-h-[120px] font-mono"
            />
            <Button
              onClick={handleImportPaste}
              disabled={!m3uContent.trim()}
              className="w-full"
              size="sm"
            >
              <FileText className="h-4 w-4 mr-2" />
              Importar Lista
            </Button>
          </div>
        )}

        {customCount > 0 && (
          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="text-xs text-muted-foreground">{customCount} canais importados</span>
            <button
              onClick={() => { onClearCustom(); toast({ title: "Limpo", description: "Canais importados removidos." }); }}
              className="flex items-center gap-1 text-[10px] text-destructive hover:text-destructive/80 transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              Limpar importados
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
