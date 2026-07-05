import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { BR_REGIONS, useSubmitShop, type Shop, type ShopFormValues } from "@/hooks/shops/useShops";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  existing: Shop | null;
}

const emptyProduct = () => ({ title: "", description: "", priceReais: "", photoFile: null as File | null, photoExistingUrl: null as string | null });

export function ShopRegistrationDialog({ open, onOpenChange, existing }: Props) {
  const submit = useSubmitShop();

  const [form, setForm] = useState<ShopFormValues>({
    name: "",
    description: "",
    address: "",
    region: "São Paulo",
    city: "",
    thumbnailFile: null,
    thumbnailExistingUrl: null,
    products: [emptyProduct(), emptyProduct(), emptyProduct()],
  });

  useEffect(() => {
    if (!open) return;
    if (existing) {
      const prods = [...(existing.products ?? [])].sort((a, b) => a.position - b.position);
      setForm({
        name: existing.name,
        description: existing.description ?? "",
        address: existing.address ?? "",
        region: existing.region,
        city: existing.city ?? "",
        thumbnailFile: null,
        thumbnailExistingUrl: existing.thumbnail_url,
        products: [0, 1, 2].map((i) => {
          const p = prods[i];
          if (!p) return emptyProduct();
          return {
            id: p.id,
            title: p.title,
            description: p.description ?? "",
            priceReais: (p.price_cents / 100).toFixed(2).replace(".", ","),
            photoFile: null,
            photoExistingUrl: p.photo_url,
          };
        }),
      });
    } else {
      setForm({
        name: "",
        description: "",
        address: "",
        region: "São Paulo",
        city: "",
        thumbnailFile: null,
        thumbnailExistingUrl: null,
        products: [emptyProduct(), emptyProduct(), emptyProduct()],
      });
    }
  }, [open, existing]);

  const setProduct = (i: number, patch: Partial<ShopFormValues["products"][number]>) => {
    setForm((f) => ({ ...f, products: f.products.map((p, idx) => (idx === i ? { ...p, ...patch } : p)) }));
  };

  const onSubmit = async () => {
    if (!form.name.trim()) return toast.error("Informe o nome da loja");
    if (!form.region) return toast.error("Selecione a região");
    try {
      await submit.mutateAsync(form);
      toast.success("Loja enviada para análise do ADM!");
      onOpenChange(false);
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao enviar loja");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{existing ? "Editar minha loja" : "Cadastrar minha loja"}</DialogTitle>
          <DialogDescription>
            Preencha os dados e envie para análise. Após aprovação do ADM, sua loja aparecerá para todos.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <label className="text-sm font-medium">Thumbnail da loja</label>
          <div className="flex items-center gap-3">
            {(form.thumbnailFile || form.thumbnailExistingUrl) && (
              <img
                src={form.thumbnailFile ? URL.createObjectURL(form.thumbnailFile) : (form.thumbnailExistingUrl ?? "")}
                alt="thumb"
                className="h-16 w-16 rounded-md object-cover"
              />
            )}
            <label className="cursor-pointer">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setForm((f) => ({ ...f, thumbnailFile: e.target.files?.[0] ?? null }))}
              />
              <span className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-white/10 hover:bg-white/5 text-sm">
                <Upload className="h-4 w-4" /> Escolher imagem
              </span>
            </label>
          </div>

          <Input placeholder="Nome da loja" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          <Textarea
            placeholder="Descrição da loja"
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            rows={3}
          />
          <Input placeholder="Endereço" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Cidade" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} />
            <Select value={form.region} onValueChange={(v) => setForm((f) => ({ ...f, region: v }))}>
              <SelectTrigger><SelectValue placeholder="Região" /></SelectTrigger>
              <SelectContent>
                {BR_REGIONS.filter((r) => r !== "Todas").map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2 pt-2">
            <h4 className="text-sm font-semibold">Produtos de demonstração (até 3)</h4>
            {form.products.map((p, i) => (
              <div key={i} className="rounded-lg border border-white/10 p-3 space-y-2 bg-card/40">
                <div className="flex items-center gap-2">
                  {(p.photoFile || p.photoExistingUrl) && (
                    <img
                      src={p.photoFile ? URL.createObjectURL(p.photoFile) : (p.photoExistingUrl ?? "")}
                      alt="prod"
                      className="h-12 w-12 rounded object-cover"
                    />
                  )}
                  <label className="cursor-pointer text-xs">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setProduct(i, { photoFile: e.target.files?.[0] ?? null })}
                    />
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded border border-white/10 hover:bg-white/5">
                      <Upload className="h-3 w-3" /> Foto {i + 1}
                    </span>
                  </label>
                </div>
                <Input placeholder={`Título do produto ${i + 1}`} value={p.title} onChange={(e) => setProduct(i, { title: e.target.value })} />
                <div className="grid grid-cols-3 gap-2">
                  <Input
                    className="col-span-2"
                    placeholder="Descrição"
                    value={p.description}
                    onChange={(e) => setProduct(i, { description: e.target.value })}
                  />
                  <Input
                    placeholder="R$ 0,00"
                    value={p.priceReais}
                    onChange={(e) => setProduct(i, { priceReais: e.target.value })}
                  />
                </div>
              </div>
            ))}
          </div>

          <Button className="w-full" onClick={onSubmit} disabled={submit.isPending}>
            {submit.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Enviar para análise
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
