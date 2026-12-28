import { Star } from "lucide-react";

interface ProfileStatsProps {
  age?: number | null;
  partnerAge?: number | null;
  averageRating?: number | null;
  ratingCount?: number | null;
  createdAt?: string | null;
}

export function ProfileStats({ age, partnerAge, averageRating, ratingCount, createdAt }: ProfileStatsProps) {
  const ages = [age, partnerAge].filter(Boolean).join(" e ");
  const rated = Boolean(ratingCount && averageRating);
  const since = createdAt ? new Intl.DateTimeFormat("pt-BR", { month: "2-digit", year: "numeric" }).format(new Date(createdAt)) : "-";

  return (
    <div className="mt-6 grid grid-cols-3 gap-2 text-center">
      <div>
        <p className="text-xl font-bold text-white">{ages || "-"}</p>
        <p className="text-sm text-gray-400">{partnerAge ? "Idades" : "Idade"}</p>
      </div>
      <div>
        <p className="flex items-center justify-center gap-1 text-xl font-bold text-white">
          {rated ? averageRating!.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "-"}
          <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
        </p>
        <p className="text-sm text-gray-400">{rated ? `${ratingCount} ${ratingCount === 1 ? "avaliação" : "avaliações"}` : "Sem avaliações"}</p>
      </div>
      <div>
        <p className="text-xl font-bold text-white">{since}</p>
        <p className="text-sm text-gray-400">No app desde</p>
      </div>
    </div>
  );
}
