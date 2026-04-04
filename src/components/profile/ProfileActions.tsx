import { Button } from "@/components/ui/button";
import { useFriendRequests } from "@/hooks/useFriendRequests";
import { useUser } from "@supabase/auth-helpers-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MessageCircle } from "lucide-react";

interface ProfileActionsProps {
  onStartChat: () => void;
  profileId: string;
  rating?: number;
  userRating?: number;
  onRatingUpdate?: (newRating: number) => void;
  profileUserId?: string;
}

export function ProfileActions({ 
  onStartChat, 
  profileId,
  profileUserId
}: ProfileActionsProps) {
  const user = useUser();
  const navigate = useNavigate();
  const { sendFriendRequest, checkFriendship, hasPendingSentRequest } = useFriendRequests();
  const [isFriend, setIsFriend] = useState(false);
  const [checkingFriendship, setCheckingFriendship] = useState(true);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    const run = async () => {
      if (profileUserId && user?.id !== profileUserId) {
        try {
          const [friend, pending] = await Promise.all([
            checkFriendship(profileUserId),
            hasPendingSentRequest(profileUserId),
          ]);
          setIsFriend(friend);
          setIsPending(pending);
        } finally {
          setCheckingFriendship(false);
        }
      } else {
        setCheckingFriendship(false);
      }
    };
    run();
  }, [profileUserId, user, checkFriendship, hasPendingSentRequest]);

  const handleChatClick = async () => {
    if (!profileUserId) return;

    if (isFriend) {
      navigate(`/direct/${profileUserId}`);
      return;
    }

    const success = await sendFriendRequest(profileUserId);
    
    if (success === 'auto-accepted') {
      setTimeout(() => {
        navigate(`/direct/${profileUserId}`);
      }, 800);
    } else if (success) {
      setIsPending(true);
    }
  };

  const buttonLabel = checkingFriendship 
    ? 'Verificando...' 
    : isFriend 
      ? 'Conversar' 
      : isPending 
        ? 'Aguardando...' 
        : 'Bater um papo';

  return (
    <div className="mt-2 mb-4">
      <Button 
        onClick={handleChatClick}
        disabled={checkingFriendship}
        size="sm"
        className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white py-3 text-sm font-semibold rounded-lg shadow-md flex items-center justify-center gap-2"
      >
        <MessageCircle className="h-4 w-4" />
        {buttonLabel}
      </Button>
    </div>
  );
}
