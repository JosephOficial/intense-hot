import { useParams, Navigate } from "react-router-dom";
import { GroupChat as GroupChatComponent } from "@/components/chat/GroupChat";

export default function GroupChatPage() {
  const { groupId } = useParams();

  if (!groupId) {
    return <Navigate to="/chat" replace />;
  }

  return <GroupChatComponent groupId={groupId} />;
}
