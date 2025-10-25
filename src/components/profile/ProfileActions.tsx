import { Button } from "@/components/ui/button";
import { ProfileRating } from "./ProfileRating";
import { useFriendRequests } from "@/hooks/useFriendRequests";
import { useUser } from "@supabase/auth-helpers-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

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
  rating = 0,
  userRating,
  onRatingUpdate,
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

    // Se já são amigos, vai direto para o chat
    if (isFriend) {
      navigate(`/direct/${profileUserId}`);
      return;
    }

    // Se não são amigos, envia solicitação (hook já trata duplicados)
    const success = await sendFriendRequest(profileUserId);
    
    if (success === 'auto-accepted') {
      // Solicitação mútua! Aceita automaticamente - ir direto para o chat
      setTimeout(() => {
        navigate(`/direct/${profileUserId}`);
      }, 800);
    } else if (success) {
      setIsPending(true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-dark-lighter/50 backdrop-blur-sm rounded-xl p-6">
        <ProfileRating
          profileId={profileId}
          initialRating={rating}
          userRating={userRating}
          onRatingUpdate={onRatingUpdate}
          className="mb-6"
        />
        
        <Button 
          onClick={handleChatClick}
          disabled={checkingFriendship}
          className="w-full bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-white py-6 text-xl font-bold rounded-xl shadow-lg uppercase tracking-wider"
        >
          {checkingFriendship ? 'VERIFICANDO...' : isFriend ? 'CONVERSAR' : isPending ? 'AGUARDE SER ACEITO' : 'VAMOS BATER UM PAPO'}
        </Button>
      </div>
    </div>
  );
}