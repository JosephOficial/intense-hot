
import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { ChatRoom } from "@/components/ChatRoom";
import { useUser } from "@supabase/auth-helpers-react";
import { checkSubscriptionStatus } from "@/services/PaymentService";
import { findRoomGroup } from "@/data/chatRooms";
import { useAdminCheck } from "@/hooks/useAdminCheck";

// Premium group IDs from BASE_CHAT_ROOMS (HOT VIDEOS groups)
const PREMIUM_GROUP_IDS = ["4", "9", "14"];

function Chat() {
  const { roomId, groupId } = useParams();
  const user = useUser();
  const { data: adminInfo } = useAdminCheck(user?.id);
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

      // Admins always have access
      if (adminInfo?.isAdmin) {
        setIsPremiumLocked(false);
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
  }, [groupId, user, adminInfo?.isAdmin]);

  if (!groupId) {
    return (
      <div className="flex items-center justify-center h-screen text-center text-xl text-white bg-dark">
        Grupo não encontrado.
      </div>
    );
  }

  const group = findRoomGroup(groupId);

  return (
    <ChatRoom
      roomId={roomId}
      groupId={groupId}
      groupName={group ? `${group.name} · ${group.roomName}` : "Sala"}
      groupImage={group?.image}
      isPremiumLocked={!checkingPremium && isPremiumLocked}
      onPremiumUnlocked={() => setIsPremiumLocked(false)}
    />
  );
}

export default Chat;
