import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { usePublishMedia } from "@/hooks/usePromoter";
import { makePhotoPreview, makeVideoPreview } from "@/utils/promoterPreview";
import { compressVideoToFullHD } from "@/utils/videoCompression";

export function PromoterUploadDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState(5);
  const [status, setStatus] = useState<string | null>(null);
  const publish = usePublishMedia();

  const submit = async () => {
    if (!file) return;
    const isVideo = file.type.startsWith("video/");
    try {
      setStatus(isVideo ? "Gerando prévia de 7s..." : "Gerando prévia...");
      const preview = isVideo ? await makeVideoPreview(file) : await makePhotoPreview(file);
      let final: File = file;
      if (isVideo) {
        setStatus("Otimizando vídeo...");
        final = await compressVideoToFullHD(file, (p) => setStatus(`Otimizando vídeo... ${p}%`));
      }
      setStatus("Enviando...");
      const ext = final.name.split(".").pop()?.toLowerCase() || (isVideo ? "webm" : "jpg");
      await publish.mutateAsync({ file: final, preview, type: isVideo ? "video" : "photo", ext, title, price });
      toast.success("Publicado no seu perfil!");
      setFile(null); setTitle(""); setPrice(5);
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e.message ?? "Erro ao publicar");
    } finally {
      setStatus(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm">
        <DialogHeader><DialogTitle>Vender foto ou vídeo</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Input type="file" accept="image/*,video/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <Input placeholder="Título (opcional)" maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} />
          <label className="block text-sm">
            Preço em pimentas 🌶️
            <Input type="number" min={1} max={10000} value={price} onChange={(e) => setPrice(Math.max(1, Number(e.target.value) || 1))} />
          </label>
          <p className="text-xs text-muted-foreground">Vídeos mostram 7 segundos de prévia; fotos aparecem desfocadas até a compra. Você recebe 50% das pimentas de cada venda.</p>
          <Button className="w-full" disabled={!file || !!status} onClick={submit}>{status ?? "Publicar"}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
