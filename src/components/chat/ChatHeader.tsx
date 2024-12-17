import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChevronLeft, MoreVertical, Phone, Video, Mic, TextCursor } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ChatHeaderProps {
  groupName: string;
  onlineUsers: Set<string>;
  messageCount: number;
  onClearMessages: () => void;
  avatarUrl?: string | null;
  userStatus?: { isTyping?: boolean; isRecording?: boolean };
}

export function ChatHeader({ 
  groupName, 
  onlineUsers,
  userStatus,
  avatarUrl
}: ChatHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between bg-dark p-2 shadow-md">
      <div className="flex items-center space-x-3">
        <Button 
          variant="ghost" 
          size="icon"
          className="text-gray-400"
          onClick={() => navigate(-1)}
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>

        <Avatar className="h-10 w-10" onClick={() => navigate(`/profile/${groupName}`)}>
          <AvatarImage src={avatarUrl || ''} />
          <AvatarFallback>{groupName[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        
        <div>
          <h2 className="text-base font-semibold text-white">{groupName}</h2>
          <div className="flex items-center space-x-2">
            <span className="text-xs text-gray-400">
              {onlineUsers.size} online
            </span>
            {userStatus?.isTyping && (
              <div className="flex items-center text-primary">
                <TextCursor className="h-3 w-3 mr-1" />
                <span className="text-xs">typing...</span>
              </div>
            )}
            {userStatus?.isRecording && (
              <div className="flex items-center text-primary">
                <Mic className="h-3 w-3 mr-1" />
                <span className="text-xs">recording...</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Button variant="ghost" size="icon" className="text-gray-400">
          <Video className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-gray-400">
          <Phone className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-gray-400">
          <MoreVertical className="h-5 w-5" />
        </Button>
      </div>
    </div>
  );
}