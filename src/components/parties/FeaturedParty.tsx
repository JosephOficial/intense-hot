
import { Party } from "@/types/swing";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";

interface FeaturedPartyProps {
  party: Party;
}

export function FeaturedParty({ party }: FeaturedPartyProps) {
  return (
    <Link to={`/parties/${party.id}`} className="relative block w-full overflow-hidden rounded-xl">
      <div className="relative aspect-[16/9] w-full">
        <img 
          src={party.imageUrl} 
          alt={party.name} 
          className="h-full w-full object-cover"
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>
        
        {/* Content overlay */}
        <div className="absolute bottom-0 left-0 p-4">
          <div className="flex items-center space-x-1">
            <Star className="h-4 w-4 fill-primary text-primary" />
            <span className="text-sm text-primary">{party.name}</span>
          </div>
        </div>
        
        {/* Price tag */}
        {party.price && (
          <div className="absolute bottom-4 right-4 rounded-full bg-primary/90 px-3 py-1 text-xs font-medium text-black">
            {party.price}
          </div>
        )}
      </div>
    </Link>
  );
}
