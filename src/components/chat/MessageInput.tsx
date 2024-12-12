import { Send, Mic } from "lucide-react";

interface MessageInputProps {
  messageInput: string;
  setMessageInput: (value: string) => void;
  handleSend: () => void;
}

export function MessageInput({ 
  messageInput, 
  setMessageInput, 
  handleSend 
}: MessageInputProps) {
  return (
    <div className="border-t border-[#232E3C] p-4">
      <div className="flex items-center space-x-2">
        <input
          type="text"
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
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