import { useState, useMemo, useCallback, memo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Crown, Sparkles, Star, Zap, Gem, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Plan {
  id: string;
  name: string;
  priceCents: number;
  duration: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

const PLANS: Plan[] = [
  {
    id: "plan-1",
    name: "Plano 1",
    priceCents: 200,
    duration: "Mensal",
    description: "Acesso aos recursos básicos premium",
    icon: <Zap className="h-5 w-5" />,
    color: "from-amber-500 to-orange-500",
  },
  {
    id: "plan-2",
    name: "Plano 2",
    priceCents: 200,
    duration: "Mensal",
    description: "Mais liberdade para explorar salas",
    icon: <Star className="h-5 w-5" />,
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "plan-3",
    name: "Plano 3",
    priceCents: 700,
    duration: "Mensal",
    description: "Conteúdo exclusivo e salas VIP",
    icon: <Crown className="h-5 w-5" />,
    color: "from-purple-500 to-pink-500",
  },
  {
    id: "plan-4",
    name: "Plano 4",
    priceCents: 900,
    duration: "Mensal",
    description: "Experiência completa sem limites",
    icon: <Gem className="h-5 w-5" />,
    color: "from-emerald-500 to-teal-500",
  },
  {
    id: "plan-5",
    name: "Plano 5",
    priceCents: 1500,
    duration: "Mensal",
    description: "Acesso total a todas as funcionalidades",
    icon: <Sparkles className="h-5 w-5" />,
    color: "from-rose-500 to-red-500",
  },
];

const formatCurrency = (cents: number) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);

const PlanCard = memo(function PlanCard({
  plan,
  selected,
  onToggle,
}: {
  plan: Plan;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <Card
      onClick={onToggle}
      className={cn(
        "relative cursor-pointer overflow-hidden border-2 bg-card transition-all duration-200",
        selected
          ? "border-primary shadow-[0_0_20px_-5px_hsl(var(--primary)/0.4)]"
          : "border-border hover:border-primary/50"
      )}
    >
      {selected && (
        <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-4 w-4" />
        </div>
      )}
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg",
              plan.color
            )}
          >
            {plan.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">{plan.name}</h3>
              <Checkbox
                checked={selected}
                onCheckedChange={onToggle}
                className="pointer-events-none h-5 w-5 rounded-md border-2 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
                aria-label={`Selecionar ${plan.name}`}
              />
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground line-clamp-2">
              {plan.description}
            </p>
            <div className="mt-3 flex items-end justify-between">
              <div>
                <p className="text-2xl font-bold text-primary">
                  {formatCurrency(plan.priceCents)}
                </p>
                <p className="text-xs text-muted-foreground">{plan.duration}</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

const SubscriptionPlans = memo(function SubscriptionPlans() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const togglePlan = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const selectedPlans = useMemo(
    () => PLANS.filter((plan) => selectedIds.has(plan.id)),
    [selectedIds]
  );

  const totalCents = useMemo(
    () => selectedPlans.reduce((sum, plan) => sum + plan.priceCents, 0),
    [selectedPlans]
  );

  const handlePayment = useCallback(() => {
    if (selectedPlans.length === 0) return;

    const payload = {
      selectedPlans: selectedPlans.map((p) => ({
        id: p.id,
        name: p.name,
        priceCents: p.priceCents,
        duration: p.duration,
      })),
      totalCents,
    };

    // Persistir como fallback para recarregamentos
    localStorage.setItem("intense:selected-plans", JSON.stringify(payload));

    navigate("/payment", { state: payload });
  }, [navigate, selectedPlans, totalCents]);

  const durationsText = useMemo(() => {
    const unique = Array.from(new Set(selectedPlans.map((p) => p.duration)));
    if (unique.length === 0) return "—";
    return unique.join(", ");
  }, [selectedPlans]);

  return (
    <div className="min-h-screen bg-dark pb-36 pt-20">
      <Header title="Planos Premium" />

      <div className="container max-w-md px-4 py-6">
        <div className="mb-6 text-center">
          <h2 className="text-2xl font-bold text-white">Escolha seus planos</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Selecione um ou mais planos e pague tudo de uma única vez
          </p>
        </div>

        <div className="space-y-4">
          {PLANS.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              selected={selectedIds.has(plan.id)}
              onToggle={() => togglePlan(plan.id)}
            />
          ))}
        </div>

        {selectedPlans.length > 0 && (
          <div className="mt-6 rounded-2xl border border-border bg-card/50 p-4">
            <h4 className="mb-2 text-sm font-semibold text-white">
              Resumo da seleção
            </h4>
            <ul className="space-y-1">
              {selectedPlans.map((plan) => (
                <li
                  key={plan.id}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-muted-foreground">{plan.name}</span>
                  <span className="font-medium text-white">
                    {formatCurrency(plan.priceCents)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Resumo fixo na parte inferior */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-dark/95 backdrop-blur-md">
        <div className="container max-w-md px-4 py-4">
          <div className="mb-4 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Planos selecionados:</span>
            <span className="font-semibold text-white">
              {selectedPlans.length} {selectedPlans.length === 1 ? "plano" : "planos"}
            </span>
          </div>

          <div className="mb-4 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Duração:</span>
            <span className="font-semibold text-white truncate max-w-[60%] text-right">
              {durationsText}
            </span>
          </div>

          <div className="mb-4 flex items-end justify-between">
            <span className="text-base text-muted-foreground">Valor total</span>
            <span className="text-3xl font-bold text-primary">
              {formatCurrency(totalCents)}
            </span>
          </div>

          <Button
            onClick={handlePayment}
            disabled={selectedPlans.length === 0}
            size="lg"
            className="w-full gap-2 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            PAGAR
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
});

export default SubscriptionPlansPlans;
