import { Star } from "lucide-react";

interface ProfileRatingProps {
  rating: number;
  maxRating?: number;
}

export function ProfileRating({ rating, maxRating = 5 }: ProfileRatingProps) {
  return (
    <div className="flex items-center justify-center space-x-1 my-4">
      {[...Array(maxRating)].map((_, index) => (
        <Star
          key={index}
          className={`h-8 w-8 ${
            index < rating 
              ? 'text-yellow-400 fill-yellow-400' 
              : 'text-gray-400'
          }`}
        />
      ))}
    </div>
  );
}