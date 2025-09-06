
import { PartyModel } from "@/types/swing";
import { Link } from "react-router-dom";
import { memo } from "react";

interface ModelsCarouselProps {
  models: PartyModel[];
}

const ModelsCarousel = memo(function ModelsCarousel({ models }: ModelsCarouselProps) {
  return (
    <div className="overflow-x-auto">
      <div className="flex w-max space-x-3 px-4">
        {models.map((model) => (
          <Link 
            to={`/models/${model.id}`} 
            key={model.id} 
            className="flex flex-col items-center transition-transform duration-200 hover:scale-105"
          >
            <div className="h-14 w-14 overflow-hidden rounded-full border-2 border-primary">
              <img 
                src={model.imageUrl} 
                alt={model.name} 
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <span className="mt-1 text-xs text-gray-400">{model.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
});

export { ModelsCarousel };
