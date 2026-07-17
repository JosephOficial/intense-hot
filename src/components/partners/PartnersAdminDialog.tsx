import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@supabase/auth-helpers-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Loader2, Plus, Pencil, Trash2, ArrowUp, ArrowDown, Upload, X } from "lucide-react";
import {
  usePartners,
  useUpsertPartner,
  useDeletePartner,
  useReorderPartners,
  type Partner,
  type OutraRede,
} from "@/hooks/partners/usePartners";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

const emptyForm = {
  nome: "",
  descricao: "",
  foto: "",
  instagram: "",
  tiktok: "",
  youtube: "",
  facebook: "",
  x_twitter: "",
  kwai: "",
  ativo: true,
};

function isValidUrl(u: string) {
  if (!u) return true;
  try { new URL(u); return true; } catch { return false; }
}

export function PartnersAdminDialog({ open, onOpenChange }: Props) {
  const user = useUser();
  const { data: partners = [], refetch } = usePartners(true);
  const upsert = useUpsertPartner();
  const del = useDeletePartner();
  const reorder = useReorderPartners();
  const [editing, setEditing] = useState<Partner | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [outras, setOutras] = useState<OutraRede[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      setForm({
        nome: editing.nome,
        descricao: editing.descricao || "",
        foto: editing.foto || "",
        instagram: editing.instagram || "",
        tiktok: editing.tiktok || "",
        youtube: editing.youtube || "",
        facebook: editing.facebook || "",
        x_twitter: editing.x_twitter || "",
        kwai: editing.kwai || "",
        ativo: editing.ativo,
      });
      setOutras(editing.outras_redes || []);
    } else {
      setForm({ ...emptyForm });
      setOutras([]);
    }
  }, [editing]);

  const handleFile = async (file: File) => {
    if (!user) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const path = `partners/${user.id}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("user-content").upload(path, file, {
        cacheControl: "3600",
        upsert: false,
      });
      if (error) throw error;
      const { data } = supabase.storage.from("user-content").getPublicUrl(path);
      setForm((f) => ({ ...f, foto: data.publicUrl }));
    } catch (e: any) {
      toast({ title: "Erro no upload", description: e.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!form.nome.trim()) {
      toast({ title: "Nome obrigatório", variant: "destructive" });
      return;
    }
    const linksToCheck = [form.instagram, form.tiktok, form.youtube, form.facebook, form.x_twitter, form.kwai, ...outras.map(o => o.url)];
    if (linksToCheck.some((l) => !isValidUrl(l))) {
      toast({ title: "Um dos links é inválido", variant: "destructive" });
      return;
    }
    try {
      const payload: any = {
        ...form,
        descricao: form.descricao || null,
        foto: form.foto || null,
        instagram: form.instagram || null,
        tiktok: form.tiktok || null,
        youtube: form.youtube || null,
        facebook: form.facebook || null,
        x_twitter: form.x_twitter || null,
        kwai: form.kwai || null,
        outras_redes: outras.filter(o => o.url.trim()),
      };
      if (editing) payload.id = editing.id;
      else payload.ordem = partners.length;
      await upsert.mutateAsync(payload);
      toast({ title: editing ? "Parceiro atualizado" : "Parceiro adicionado" });
      setEditing(null);
      setForm({ ...emptyForm });
      setOutras([]);
    } catch (e: any) {
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Excluir este parceiro?")) return;
    await del.mutateAsync(id);
    toast({ title: "Parceiro excluído" });
  };

  const move = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= partners.length) return;
    const a = partners[idx], b = partners[target];
    await reorder.mutateAsync([
      { id: a.id, ordem: b.ordem },
      { id: b.id, ordem: a.ordem },
    ]);
    refetch();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Gerenciar Parceiros</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Form */}
          <div className="rounded-lg border p-4 space-y-3">
            <h3 className="font-semibold">{editing ? "Editar parceiro" : "Novo parceiro"}</h3>

            <div className="flex items-center gap-3">
              <div className="h-20 w-20 rounded-full overflow-hidden bg-muted flex items-center justify-center">
                {form.foto ? (
                  <img src={form.foto} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Upload className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <div className="space-y-1">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                <Button size="sm" variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enviar foto"}
                </Button>
                {form.foto && (
                  <Button size="sm" variant="ghost" onClick={() => setForm(f => ({ ...f, foto: "" }))}>
                    Remover
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <Label>Nome *</Label>
                <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
              </div>
              <div className="flex items-center gap-2 mt-6">
                <Switch checked={form.ativo} onCheckedChange={(v) => setForm({ ...form, ativo: v })} />
                <Label>Ativo (aparece na home)</Label>
              </div>
            </div>

            <div>
              <Label>Descrição</Label>
              <Textarea value={form.descricao} maxLength={200} onChange={(e) => setForm({ ...form, descricao: e.target.value })} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(["instagram","tiktok","youtube","facebook","x_twitter","kwai"] as const).map((k) => (
                <div key={k}>
                  <Label className="capitalize">{k.replace("_"," ")}</Label>
                  <Input
                    placeholder="https://..."
                    value={(form as any)[k]}
                    onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  />
                </div>
              ))}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <Label>Outras redes</Label>
                <Button size="sm" variant="outline" onClick={() => setOutras([...outras, { nome: "", url: "" }])}>
                  <Plus className="h-3 w-3 mr-1" /> Adicionar
                </Button>
              </div>
              <div className="space-y-2">
                {outras.map((o, i) => (
                  <div key={i} className="flex gap-2">
                    <Input placeholder="Nome" value={o.nome} onChange={(e) => {
                      const c = [...outras]; c[i] = { ...c[i], nome: e.target.value }; setOutras(c);
                    }} />
                    <Input placeholder="https://..." value={o.url} onChange={(e) => {
                      const c = [...outras]; c[i] = { ...c[i], url: e.target.value }; setOutras(c);
                    }} />
                    <Button size="icon" variant="ghost" onClick={() => setOutras(outras.filter((_, j) => j !== i))}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              {editing && <Button variant="outline" onClick={() => setEditing(null)}>Cancelar</Button>}
              <Button onClick={handleSave} disabled={upsert.isPending}>
                {upsert.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : (editing ? "Salvar" : "Adicionar")}
              </Button>
            </div>
          </div>

          {/* List */}
          <div className="space-y-2">
            <h3 className="font-semibold">Parceiros ({partners.length})</h3>
            {partners.map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg border">
                <div className="h-12 w-12 rounded-full overflow-hidden bg-muted flex-shrink-0">
                  {p.foto && <img src={p.foto} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium truncate">{p.nome}</p>
                    {!p.ativo && <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">inativo</span>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{p.descricao}</p>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => move(i, 1)} disabled={i === partners.length - 1}><ArrowDown className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
