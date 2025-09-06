
import { Party } from "@/types/swing";
import { Link } from "react-router-dom";

interface PartyCardProps {
  party: Party;
}

export function PartyCard({ party }: PartyCardProps) {
  return (
    <Link 
      to={`/parties/${party.id}`} 
      className="block overflow-hidden rounded-lg bg-dark-lighter transition-all hover:scale-[1.02]"
    >
      <div className="relative aspect-[3/4]">
        <img 
          src={party.imageUrl} 
          alt={party.name} 
          className="h-full w-full object-cover"
        />
        
        {/* Footer info */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-3 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium">{party.name}</h3>
              <p className="text-xs text-gray-300">{party.location}</p>
            </div>
            {party.price && (
              <div className="rounded-full bg-primary px-2 py-1 text-xs font-medium text-black">
                {party.price}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
