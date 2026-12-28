import { ChangeEvent, FormEvent, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { uploadHouseImage, useDeleteSwingHouse, useSaveSwingHouse } from "@/hooks/useSwingHouses";
import type { SwingHouse } from "@/types/swing";
import { DeleteButton } from "./DeleteButton";

interface HouseFormDialogProps {
  house?: SwingHouse;
  onClose: () => void;
  onDeleted?: () => void;
}

export function HouseFormDialog({ house, onClose, onDeleted }: HouseFormDialogProps) {
  const { toast } = useToast();
  const saveHouse = useSaveSwingHouse();
  const deleteHouse = useDeleteSwingHouse();
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    name: house?.name ?? "",
    location: house?.location ?? "",
    description: house?.description ?? "",
    image_url: house?.imageUrl ?? "",
    rating: house?.rating?.toString() ?? "",
    is_published: house?.isPublished ?? true,
  });
  const busy = uploading || saveHouse.isPending || deleteHouse.isPending;
  const fail = (title: string, error: unknown) => toast({ title, description: (error as Error).message, variant: "destructive" });

  const pickImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const image_url = await uploadHouseImage(file);
      setForm((current) => ({ ...current, image_url }));
    } catch (error) {
      fail("Falha ao enviar a foto", error);
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const name = form.name.trim();
    const location = form.location.trim();
    if (!name || !location || !form.image_url) {
      toast({ title: "Preencha nome, cidade e foto", variant: "destructive" });
      return;
    }
    try {
      await saveHouse.mutateAsync({ ...form, id: house?.id, name, location, description: form.description.trim() || null, rating: form.rating ? Number(form.rating) : null });
      toast({ title: house ? "Casa atualizada" : "Casa cadastrada" });
      onClose();
    } catch (error) {
      fail("Não foi possível salvar", error);
    }
  };

  const remove = async () => {
    try {
      await deleteHouse.mutateAsync(house!.id);
      toast({ title: "Casa excluída" });
      onClose();
      onDeleted?.();
    } catch (error) {
      fail("Não foi possível excluir", error);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] w-[calc(100vw-1.5rem)] max-w-md overflow-y-auto rounded-lg">
        <DialogHeader>
          <DialogTitle>{house ? "Editar casa" : "Nova casa"}</DialogTitle>
          <DialogDescription>{house ? "Excluir a casa apaga também os eventos dela." : "Depois de salvar, abra a casa para marcar os eventos."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <label className="relative flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-dashed border-gray-700 bg-secondary focus-within:ring-2 focus-within:ring-primary">
            {form.image_url && <img src={form.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" />}
            <span className="relative flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-sm text-white">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
              {uploading ? "Enviando..." : form.image_url ? "Trocar foto" : "Adicionar foto"}
            </span>
            <input type="file" accept="image/*" aria-label="Foto da casa" className="sr-only" onChange={pickImage} disabled={busy} />
          </label>
          <div><Label htmlFor="house-name">Nome</Label><Input id="house-name" value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-[1fr_6rem] gap-3">
            <div><Label htmlFor="house-location">Cidade</Label><Input id="house-location" placeholder="São Paulo, SP" value={form.location} maxLength={120} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
            <div><Label htmlFor="house-rating">Nota (0 a 5)</Label><Input id="house-rating" type="number" min={0} max={5} step={0.1} value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} /></div>
          </div>
          <div><Label htmlFor="house-description">Sobre a casa</Label><Textarea id="house-description" value={form.description} maxLength={1500} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="flex items-center justify-between rounded-md bg-secondary p-3">
            <Label htmlFor="house-published">Visível para todos</Label>
            <Switch id="house-published" checked={form.is_published} onCheckedChange={(is_published) => setForm({ ...form, is_published })} />
          </div>
          <DialogFooter className="gap-2">
            {house && <DeleteButton confirmLabel="Excluir casa e eventos?" disabled={busy} onDelete={remove} />}
            <Button type="submit" disabled={busy}>Salvar casa</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
