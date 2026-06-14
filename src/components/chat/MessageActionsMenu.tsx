import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Reply, Trash2, Forward } from "lucide-react";
import { Message } from "./types";
import { useMessageActions, MessageScope } from "@/hooks/chat/useMessageActions";
import { ForwardMessageDialog } from "./ForwardMessageDialog";

interface MessageActionsMenuProps {
  message: Message;
  isOwnMessage: boolean;
  scope: MessageScope;
  onReply?: (m: Message) => void;
}

export function MessageActionsMenu({ message, isOwnMessage, scope, onReply }: MessageActionsMenuProps) {
  const { deleteMessage } = useMessageActions(scope);
  const [forwardOpen, setForwardOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="h-6 w-6 inline-flex items-center justify-center rounded-full bg-black/30 hover:bg-black/50 text-white/80 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Ações da mensagem"
            onClick={(e) => e.stopPropagation()}
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={isOwnMessage ? "end" : "start"} className="bg-dark border-gray-800">
          {onReply && (
            <DropdownMenuItem onClick={() => onReply(message)} className="text-white">
              <Reply className="h-4 w-4 mr-2" /> Responder
            </DropdownMenuItem>
          )}
          <DropdownMenuItem onClick={() => setForwardOpen(true)} className="text-white">
            <Forward className="h-4 w-4 mr-2" /> Encaminhar
          </DropdownMenuItem>
          {isOwnMessage && (
            <DropdownMenuItem
              onClick={() => {
                if (confirm("Apagar esta mensagem para todos?")) deleteMessage(message);
              }}
              className="text-red-400 focus:text-red-300"
            >
              <Trash2 className="h-4 w-4 mr-2" /> Apagar
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ForwardMessageDialog
        message={forwardOpen ? message : null}
        open={forwardOpen}
        onClose={() => setForwardOpen(false)}
      />
    </>
  );
}
