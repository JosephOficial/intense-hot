import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Loader2, Mic, TextCursor, Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
  messageCount, 
  onClearMessages,
  avatarUrl,
  userStatus
}: ChatHeaderProps) {
  return (
    <div className="fixed top-0 left-0 right-0 z-10 flex items-center justify-between bg-dark p-4 shadow-md">
      <div className="flex items-center space-x-3">
        <Avatar>
          <AvatarImage src={avatarUrl || ''} />
          <AvatarFallback>{groupName[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        
        <div>
          <h2 className="text-lg font-semibold text-white">{groupName}</h2>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-400">
              {onlineUsers.size} online • {messageCount} messages
            </span>
            {userStatus?.isTyping && (
              <div className="flex items-center text-primary">
                <TextCursor className="h-4 w-4 mr-1" />
                <span className="text-sm">typing...</span>
              </div>
            )}
            {userStatus?.isRecording && (
              <div className="flex items-center text-primary">
                <Mic className="h-4 w-4 mr-1" />
                <span className="text-sm">recording...</span>
              </div>
            )}
          </div>
        </div>
      </div>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" size="icon">
            <Trash2 className="h-5 w-5 text-gray-400" />
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Limpar todas as mensagens?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Todas as mensagens neste chat serão permanentemente excluídas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={onClearMessages}>
              Limpar Mensagens
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}