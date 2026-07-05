import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useAdminPendingShops, useReviewShop } from "@/hooks/shops/useShops";

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}

export function AdminShopsReviewDialog({ open, onOpenChange }: Props) {
  const { data: pending, isLoading } = useAdminPendingShops(open);
  const review = useReviewShop();
  const [reasonById, setReasonById] = useState<Record<string, string>>({});

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Lojas aguardando análise</DialogTitle>
        </DialogHeader>

        {isLoading && <div className="py-8 text-center text-muted-foreground">Carregando…</div>}
        {!isLoading && (pending?.length ?? 0) === 0 && (
          <div className="py-8 text-center text-muted-foreground">Nenhuma loja pendente.</div>
        )}

        <div className="space-y-4">
          {pending?.map((shop) => (
            <div key={shop.id} className="rounded-lg border border-white/10 p-3 space-y-2 bg-card/40">
              <div className="flex gap-3">
                {shop.thumbnail_url && (
                  <img src={shop.thumbnail_url} alt="" className="h-16 w-16 rounded object-cover" />
                )}
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold truncate">{shop.name}</h4>
                  <p className="text-xs text-muted-foreground">{shop.city ? `${shop.city} · ` : ""}{shop.region}</p>
                  {shop.description && <p className="text-xs mt-1 line-clamp-2">{shop.description}</p>}
                </div>
              </div>
              {(shop.products?.length ?? 0) > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {shop.products!.map((p) => (
                    <div key={p.id} className="text-xs">
                      {p.photo_url && <img src={p.photo_url} alt="" className="w-full aspect-square rounded object-cover" />}
                      <div className="truncate mt-1">{p.title}</div>
                      <div className="text-primary">{(p.price_cents / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</div>
                    </div>
                  ))}
                </div>
              )}
              <Textarea
                placeholder="Motivo (obrigatório se recusar)"
                value={reasonById[shop.id] ?? ""}
                onChange={(e) => setReasonById((s) => ({ ...s, [shop.id]: e.target.value }))}
                rows={2}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1"
                  disabled={review.isPending}
                  onClick={async () => {
                    await review.mutateAsync({ shopId: shop.id, approve: true });
                    toast.success("Loja aprovada");
                  }}
                >
                  {review.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4 mr-1" />} Aprovar
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  className="flex-1"
                  disabled={review.isPending}
                  onClick={async () => {
                    const reason = (reasonById[shop.id] ?? "").trim();
                    if (!reason) return toast.error("Informe o motivo da recusa");
                    await review.mutateAsync({ shopId: shop.id, approve: false, reason });
                    toast.success("Loja recusada");
                  }}
                >
                  <X className="h-4 w-4 mr-1" /> Recusar
                </Button>
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
