
import { PartyModel } from "@/types/swing";
import { Link } from "react-router-dom";

interface ModelsCarouselProps {
  models: PartyModel[];
}

export function ModelsCarousel({ models }: ModelsCarouselProps) {
  return (
    <div className="overflow-x-auto">
      <div className="flex w-max space-x-3 px-4">
        {models.map((model) => (
          <Link 
            to={`/models/${model.id}`} 
            key={model.id} 
            className="flex flex-col items-center"
          >
            <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-primary">
              <img 
                src={model.imageUrl} 
                alt={model.name} 
                className="h-full w-full object-cover"
              />
            </div>
            <span className="mt-1 text-xs text-gray-400">{model.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
