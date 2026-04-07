
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";
import { useUser } from "@supabase/auth-helpers-react";
import { checkSubscriptionStatus } from "@/services/PaymentService";

// Premium group IDs from BASE_CHAT_ROOMS (HOT VIDEOS groups)
const PREMIUM_GROUP_IDS = ["4", "9", "14"];

function Chat() {
  const { roomId, groupId } = useParams();
  const user = useUser();
  const [isPremiumLocked, setIsPremiumLocked] = useState(false);
  const [checkingPremium, setCheckingPremium] = useState(true);

  useEffect(() => {
    const checkPremium = async () => {
      if (!groupId || !PREMIUM_GROUP_IDS.includes(groupId)) {
        setIsPremiumLocked(false);
        setCheckingPremium(false);
        return;
      }

      if (!user) {
        setIsPremiumLocked(true);
        setCheckingPremium(false);
        return;
      }

      try {
        const subscription = await checkSubscriptionStatus(user.id);
        setIsPremiumLocked(!subscription);
      } catch {
        setIsPremiumLocked(true);
      }
      setCheckingPremium(false);
    };

    checkPremium();
  }, [groupId, user]);

  if (!groupId) {
    return (
      <div className="flex items-center justify-center h-screen text-center text-xl text-white bg-dark">
        Grupo não encontrado.
      </div>
    );
  }

  const groupName = "Chat Group";

  return (
    <ChatRoom
      roomId={roomId}
      groupId={groupId}
      groupName={groupName}
      isPremiumLocked={!checkingPremium && isPremiumLocked}
      onPremiumUnlocked={() => setIsPremiumLocked(false)}
    />
  );
}

export default Chat;
