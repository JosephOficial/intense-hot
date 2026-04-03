import { Heart, Eye, ThumbsUp, ThumbsDown } from "lucide-react";
import { useProfileFavorites, useProfileLikes, useProfileVisitors } from "@/hooks/useProfileInteractions";
import { useUser } from "@supabase/auth-helpers-react";
import { useToast } from "@/components/ui/use-toast";

interface ProfileInteractionBarProps {
  profileId: string;
  isOwnProfile: boolean;
}

export function ProfileInteractionBar({ profileId, isOwnProfile }: ProfileInteractionBarProps) {
  const user = useUser();
  const { toast } = useToast();
  const { count: favCount, isFavorited, toggleFavorite } = useProfileFavorites(profileId);
  const { data: visitors } = useProfileVisitors(profileId);
  const { likes, dislikes, userLike, setLike } = useProfileLikes(profileId);

  const handleAction = (action: () => void) => {
    if (!user) {
      toast({ title: "Login necessário", description: "Faça login para interagir", variant: "destructive" });
      return;
    }
    if (isOwnProfile) {
      return; // Don't interact with own profile
    }
    action();
  };

  return (
    <div className="flex items-center justify-center gap-8 py-3 bg-black/60 backdrop-blur-sm">
      {/* Heart - Favorites */}
      <button 
        onClick={() => handleAction(toggleFavorite)}
        className="flex items-center gap-1.5 transition-transform hover:scale-110"
        disabled={isOwnProfile}
      >
        <Heart 
          className={`h-5 w-5 transition-colors ${
            isFavorited ? 'text-pink-500 fill-pink-500' : 'text-pink-400'
          }`}
        />
        <span className="text-pink-400 text-sm font-semibold">{favCount}</span>
      </button>

      {/* Eye - Visitors */}
      <div className="flex items-center gap-1.5">
        <Eye className="h-5 w-5 text-blue-400" />
        <span className="text-blue-400 text-sm font-semibold">{visitors?.count || 0}</span>
      </div>

      {/* ThumbsUp - Likes */}
      <button 
        onClick={() => handleAction(() => setLike(true))}
        className="flex items-center gap-1.5 transition-transform hover:scale-110"
        disabled={isOwnProfile}
      >
        <ThumbsUp 
          className={`h-5 w-5 transition-colors ${
            userLike === true ? 'text-green-400 fill-green-400' : 'text-green-400'
          }`}
        />
        <span className="text-green-400 text-sm font-semibold">{likes}</span>
      </button>

      {/* ThumbsDown - Dislikes */}
      <button 
        onClick={() => handleAction(() => setLike(false))}
        className="flex items-center gap-1.5 transition-transform hover:scale-110"
        disabled={isOwnProfile}
      >
        <ThumbsDown 
          className={`h-5 w-5 transition-colors ${
            userLike === false ? 'text-red-400 fill-red-400' : 'text-red-400'
          }`}
        />
        <span className="text-red-400 text-sm font-semibold">{dislikes}</span>
      </button>
    </div>
  );
}
