import { Party } from "@/types/swing";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";

interface FeaturedPartyProps {
  party: Party;
}

export function FeaturedParty({ party }: FeaturedPartyProps) {
  return (
    <div className="relative overflow-hidden rounded-lg border border-gray-800">
      <img src={party.imageUrl} alt={party.name} className="h-48 w-full object-cover" />
      <div className="p-4">
        <h3 className="text-lg font-semibold text-white">{party.name}</h3>
        <p className="text-sm text-gray-400">{party.date}</p>
      </div>
    </div>
  );
}