import { useState } from "react";
import { Send, Mic } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (content: string, type?: string, fileUrl?: string) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  replyTo: any;
  onCancelReply: () => void;
}

export function MessageInput({ 
  onSendMessage, 
  onTyping,
  replyTo,
  onCancelReply
}: MessageInputProps) {
  const [messageInput, setMessageInput] = useState("");

  const handleSend = async () => {
    if (!messageInput.trim()) return;
    await onSendMessage(messageInput);
    setMessageInput("");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    onTyping(e.target.value.length > 0);
  };

  return (
    <div className="border-t border-[#232E3C] p-4">
      <div className="flex items-center space-x-2">
        {replyTo && (
          <div className="flex items-center space-x-2 bg-dark-lighter rounded p-2 mb-2">
            <span className="text-sm text-gray-400">Replying to message</span>
            <button 
              onClick={onCancelReply}
              className="text-gray-400 hover:text-white"
            >
              ×
            </button>
          </div>
        )}
        <input
          type="text"
          value={messageInput}
          onChange={handleChange}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Digite uma mensagem"
          className="flex-1 bg-[#242F3D] text-white px-4 py-2 rounded-lg placeholder-[#6C7883] focus:outline-none focus:ring-1 focus:ring-[#6C7883]"
        />
        <button
          onClick={handleSend}
          className="text-[#6C7883] hover:text-white transition-colors"
        >
          <Send className="h-5 w-5" />
        </button>
        <button className="text-[#6C7883] hover:text-white transition-colors">
          <Mic className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}