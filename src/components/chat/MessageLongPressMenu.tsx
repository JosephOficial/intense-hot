import { useState } from "react";
import { Drawer, DrawerContent, DrawerOverlay, DrawerPortal } from "@/components/ui/drawer";
import { Reply, Forward, Trash2, Pencil, Flag, Plus, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { MessageScope, useMessageActions } from "@/hooks/chat/useMessageActions";
import { useRecentEmojis } from "@/hooks/chat/useRecentEmojis";
import { useMessageReactions } from "@/hooks/chat/useMessageReactions";
import { ForwardMessageDialog } from "./ForwardMessageDialog";
import { EditMessageDialog } from "./EditMessageDialog";

interface MessageLongPressMenuProps {
  message: Message;
  isOwnMessage: boolean;
  scope: MessageScope;
  open: boolean;
  onClose: () => void;
  onReply?: (m: Message) => void;
}

const ALL_EMOJIS = [
  "❤️","😂","😍","😮","😢","😡","👍","👎","🙏","🔥","🎉","💯","👏","🤔","😎","🤩",
  "🥰","😘","😅","🤣","😭","😱","😴","🤤","😋","🤗","🙄","😏","🥺","💔","💕","💖",
];

export function MessageLongPressMenu({
  message,
  isOwnMessage,
  scope,
  open,
  onClose,
  onReply,
}: MessageLongPressMenuProps) {
  const { recent, pushEmoji } = useRecentEmojis();
  const { toggleReaction } = useMessageReactions(message.id, scope);
  const { deleteMessage, editMessage, reportMessage } = useMessageActions(scope);
  const [forwardOpen, setForwardOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleReact = async (emoji: string) => {
    pushEmoji(emoji);
    await toggleReaction(emoji);
    onClose();
  };

  const canEdit =
    isOwnMessage &&
    (message.type === "text" || message.type === "emoji" ||
     message.type === "image" || message.type === "video");

  return (
    <>
      <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
        <DrawerPortal>
          <DrawerOverlay className="bg-black/60" />
          <DrawerContent
            className="bg-transparent border-0 p-0 max-h-[85vh] focus:outline-none [&>div:first-child]:hidden"
          >
            <div className="flex flex-col items-stretch gap-3 px-3 pb-6">
              {/* Card flutuante: reações rápidas (em cima, estilo WhatsApp) */}
              <div className="mx-auto w-full max-w-md bg-dark/95 backdrop-blur-md rounded-full shadow-2xl border border-white/10 px-3 py-2">
                <div className="flex items-center gap-1 overflow-x-auto">
                  {recent.map((e) => (
                    <button
                      key={e}
                      onClick={() => handleReact(e)}
                      className="text-2xl shrink-0 h-11 w-11 flex items-center justify-center rounded-full hover:bg-white/10 transition-transform active:scale-125"
                    >
                      {e}
                    </button>
                  ))}
                  <button
                    onClick={() => setPickerOpen((p) => !p)}
                    className={cn(
                      "h-11 w-11 shrink-0 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-white/80",
                      pickerOpen && "bg-white/10"
                    )}
                    aria-label="Mais reações"
                  >
                    <Plus className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {pickerOpen && (
                <div className="mx-auto w-full max-w-md bg-dark/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/10 p-3">
                  <div className="grid grid-cols-8 gap-1 max-h-48 overflow-y-auto">
                    {ALL_EMOJIS.map((e) => (
                      <button
                        key={e}
                        onClick={() => handleReact(e)}
                        className="text-2xl h-10 w-10 flex items-center justify-center rounded-lg hover:bg-white/10"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Card flutuante: ações (responder, encaminhar, etc) — separado das reações */}
              <div className="mx-auto w-full max-w-md bg-dark/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
                {onReply && (
                  <Action
                    icon={<Reply className="h-5 w-5" />}
                    label="Responder"
                    onClick={() => { onReply(message); onClose(); }}
                  />
                )}
                {isOwnMessage && (message.type === "text" || message.type === "emoji") && (
                  <Action
                    icon={<Copy className="h-5 w-5" />}
                    label="Copiar"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(message.content || "");
                        toast.success("Mensagem copiada");
                      } catch {
                        toast.error("Não foi possível copiar");
                      }
                      onClose();
                    }}
                  />
                )}
                <Action
                  icon={<Forward className="h-5 w-5" />}
                  label="Encaminhar"
                  onClick={() => setForwardOpen(true)}
                />
                {canEdit && (
                  <Action
                    icon={<Pencil className="h-5 w-5" />}
                    label="Editar"
                    onClick={() => setEditOpen(true)}
                  />
                )}
                {isOwnMessage && (
                  <Action
                    icon={<Trash2 className="h-5 w-5" />}
                    label="Apagar"
                    danger
                    onClick={() => {
                      if (confirm("Apagar esta mensagem para todos?")) {
                        deleteMessage(message);
                        onClose();
                      }
                    }}
                  />
                )}
                {!isOwnMessage && (
                  <Action
                    icon={<Flag className="h-5 w-5" />}
                    label="Denunciar"
                    danger
                    onClick={async () => {
                      const reason = prompt("Por que está denunciando esta mensagem? (opcional)") || "";
                      await reportMessage(message, reason);
                      onClose();
                    }}
                  />
                )}
              </div>
            </div>
          </DrawerContent>
        </DrawerPortal>
      </Drawer>

      <ForwardMessageDialog
        message={forwardOpen ? message : null}
        open={forwardOpen}
        onClose={() => { setForwardOpen(false); onClose(); }}
      />
      <EditMessageDialog
        message={editOpen ? message : null}
        onClose={() => { setEditOpen(false); onClose(); }}
        onSave={(content) => editMessage(message, content)}
      />
    </>
  );
}

function Action({
  icon, label, onClick, danger,
}: { icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-5 py-3.5 text-left hover:bg-white/5 transition-colors border-b border-white/5 last:border-b-0",
        danger ? "text-red-400" : "text-white"
      )}
    >
      <span className="opacity-80">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}
