import { useState } from "react";
import { Star } from "lucide-react";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ProfileRatingProps {
  profileId: string;
  initialRating?: number;
  userRating?: number;
  onRatingUpdate?: (newRating: number) => void;
  className?: string;
}

export function ProfileRating({ 
  profileId, 
  initialRating = 0,
  userRating,
  onRatingUpdate,
  className = ""
}: ProfileRatingProps) {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const user = useUser();
  const { toast } = useToast();

  const handleRatingClick = async (rating: number) => {
    if (!user) {
      toast({
        title: "Login necessário",
        description: "Você precisa estar logado para avaliar perfis",
        variant: "destructive",
      });
      return;
    }

    if (isSubmitting) return;

    try {
      setIsSubmitting(true);

      const { error } = await supabase
        .from('profile_ratings')
        .upsert({
          rater_id: user.id,
          profile_id: profileId,
          rating
        }, {
          onConflict: 'rater_id,profile_id'
        });

      if (error) throw error;

      onRatingUpdate?.(rating);

      toast({
        title: "Avaliação enviada",
        description: "Obrigado por avaliar este perfil!",
      });
    } catch (error) {
      console.error('Error submitting rating:', error);
      toast({
        title: "Erro",
        description: "Não foi possível enviar sua avaliação",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`flex items-center justify-center space-x-1 ${className}`}>
      {[1, 2, 3, 4, 5].map((rating) => (
        <button
          key={rating}
          className="relative p-1 transition-transform hover:scale-110 focus:outline-none"
          onMouseEnter={() => setHoveredRating(rating)}
          onMouseLeave={() => setHoveredRating(0)}
          onClick={() => handleRatingClick(rating)}
          disabled={isSubmitting}
        >
          <Star
            className={`h-8 w-8 transition-colors ${
              rating <= (hoveredRating || userRating || initialRating)
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-gray-400'
            }`}
          />
        </button>
      ))}
    </div>
  );
}