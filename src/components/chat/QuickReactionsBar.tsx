import { memo, useState } from "react";
import { cn } from "@/lib/utils";
import { useRecentEmojis } from "@/hooks/chat/useRecentEmojis";
import { useMessageReactions } from "@/hooks/chat/useMessageReactions";
import type { MessageScope } from "@/hooks/chat/useMessageActions";
import { Plus, X } from "lucide-react";

const ALL_EMOJIS = [
  "❤️","😂","😍","😮","😢","😡","👍","👎","🙏","🔥","🎉","💯","👏","🤔","😎","🤩",
  "🥰","😘","😅","🤣","😭","😱","😴","🤤","😋","🤗","🙄","😏","🥺","💔","💕","💖",
  "😊","😁","😆","😇","🤠","🤡","👻","💀","👽","🤖","💩","🤡","👹","👺","👿",
];

interface QuickReactionsBarProps {
  messageId: string;
  scope: MessageScope;
  onClose: () => void;
}

export const QuickReactionsBar = memo(function QuickReactionsBar({
  messageId,
  scope,
  onClose,
}: QuickReactionsBarProps) {
  const { recent, pushEmoji } = useRecentEmojis();
  const { toggleReaction } = useMessageReactions(messageId, scope);
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleReact = async (emoji: string) => {
    pushEmoji(emoji);
    await toggleReaction(emoji);
    onClose();
  };

  return (
    <div className="absolute z-50 -top-14 left-1/2 -translate-x-1/2 flex flex-col items-center">
      {/* Barra principal */}
      <div className="flex items-center gap-1 bg-zinc-900/95 backdrop-blur-md rounded-full shadow-2xl border border-white/10 px-2 py-1.5 animate-in fade-in zoom-in duration-150">
        {recent.map((e) => (
          <button
            key={e}
            onClick={() => handleReact(e)}
            className="text-xl shrink-0 h-9 w-9 flex items-center justify-center rounded-full hover:bg-white/10 transition-transform active:scale-125"
            aria-label={`Reagir com ${e}`}
          >
            {e}
          </button>
        ))}
        <button
          onClick={() => setPickerOpen((p) => !p)}
          className={cn(
            "h-9 w-9 shrink-0 flex items-center justify-center rounded-full text-white/70 hover:bg-white/10 transition-colors",
            pickerOpen && "bg-white/10 text-white"
          )}
          aria-label="Mais reações"
        >
          {pickerOpen ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>

      {/* Setinha para baixo */}
      <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-zinc-900/95 -mt-px" />

      {/* Picker expandido */}
      {pickerOpen && (
        <div className="absolute -top-[220px] left-1/2 -translate-x-1/2 bg-zinc-900/95 backdrop-blur-md rounded-2xl shadow-2xl border border-white/10 p-3 w-[280px] animate-in fade-in zoom-in duration-150">
          <div className="grid grid-cols-7 gap-1 max-h-[180px] overflow-y-auto">
            {ALL_EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => handleReact(e)}
                className="text-xl h-9 w-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors"
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});
