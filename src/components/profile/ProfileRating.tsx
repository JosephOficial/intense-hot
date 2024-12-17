import { Star } from "lucide-react";

interface ProfileRatingProps {
  rating: number;
}

export function ProfileRating({ rating }: ProfileRatingProps) {
  return (
    <div className="flex justify-center space-x-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-8 w-8 ${
            star <= rating 
              ? 'text-yellow-400 fill-yellow-400' 
              : 'text-gray-400'
          }`}
        />
      ))}
    </div>
  );
}