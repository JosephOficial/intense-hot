import { useState, useMemo } from "react";
import { useUser } from "@supabase/auth-helpers-react";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, ShieldCheck, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BR_REGIONS, useMyShop, useShopsList, type Shop } from "@/hooks/shops/useShops";
import { ShopCard } from "@/components/shops/ShopCard";
import { ShopDetailDialog } from "@/components/shops/ShopDetailDialog";
import { ShopRegistrationDialog } from "@/components/shops/ShopRegistrationDialog";
import { AdminShopsReviewDialog } from "@/components/shops/AdminShopsReviewDialog";
import { useAdminCheck } from "@/hooks/useAdminCheck";

export default function ShopsPage() {
  const navigate = useNavigate();
  const user = useUser();
  const [region, setRegion] = useState("Todas");
  const { data: shops = [], isLoading } = useShopsList(region);
  const { data: myShop } = useMyShop();
  const { data: adminInfo } = useAdminCheck(user?.id);

  const [selected, setSelected] = useState<Shop | null>(null);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const statusBanner = useMemo(() => {
    if (!myShop) return null;
    if (myShop.status === "pending") return { color: "bg-amber-500/15 text-amber-300", text: "Sua loja está em análise pelo ADM." };
    if (myShop.status === "rejected") return { color: "bg-red-500/15 text-red-300", text: `Loja recusada: ${myShop.rejection_reason ?? "sem motivo"}` };
    return { color: "bg-emerald-500/15 text-emerald-300", text: "Sua loja está aprovada e visível para todos." };
  }, [myShop]);

  return (
    <div className="min-h-screen bg-dark pb-28">
      <header className="sticky top-0 z-20 bg-dark/80 backdrop-blur border-b border-white/5 px-4 py-3 flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="p-2 rounded hover:bg-white/5">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-lg font-bold">Lojas Diversas</h1>
          <p className="text-xs text-muted-foreground">Encontre lojinhas por região</p>
        </div>
        {adminInfo?.isAdmin && (
          <Button size="sm" variant="outline" onClick={() => setAdminOpen(true)}>
            <ShieldCheck className="h-4 w-4 mr-1" /> ADM
          </Button>
        )}
      </header>

      <div className="p-4 space-y-4">
        {statusBanner && (
          <div className={`rounded-lg px-3 py-2 text-sm ${statusBanner.color}`}>{statusBanner.text}</div>
        )}

        <div className="flex items-center gap-2">
          <Select value={region} onValueChange={setRegion}>
            <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
            <SelectContent>
              {BR_REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="flex-1" />
          <Button size="sm" onClick={() => setRegisterOpen(true)}>
            <Plus className="h-4 w-4 mr-1" />
            {myShop ? "Editar minha loja" : "Cadastrar minha loja"}
          </Button>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-muted-foreground">Carregando lojas…</div>
        ) : shops.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground">
            Nenhuma loja aprovada nesta região ainda.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {shops.map((s) => (
              <ShopCard key={s.id} shop={s} onClick={() => setSelected(s)} />
            ))}
          </div>
        )}
      </div>

      <ShopDetailDialog shop={selected} open={!!selected} onOpenChange={(o) => !o && setSelected(null)} />
      <ShopRegistrationDialog open={registerOpen} onOpenChange={setRegisterOpen} existing={myShop ?? null} />
      {adminInfo?.isAdmin && <AdminShopsReviewDialog open={adminOpen} onOpenChange={setAdminOpen} />}

      <BottomNav />
    </div>
  );
}
