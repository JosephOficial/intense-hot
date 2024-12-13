import { Send, Mic, Paperclip, Smile } from "lucide-react";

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
    <div className="p-4">
      <div className="flex items-center space-x-2">
        <button className="text-[#8696A0] hover:text-[#E9EDEF] transition-colors p-2">
          <Smile className="h-6 w-6" />
        </button>
        <button className="text-[#8696A0] hover:text-[#E9EDEF] transition-colors p-2">
          <Paperclip className="h-6 w-6" />
        </button>
        <input
          type="text"
          value={messageInput}
          onChange={(e) => setMessageInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Digite uma mensagem"
          className="flex-1 bg-[#2A3942] text-[#E9EDEF] px-4 py-3 rounded-lg placeholder-[#8696A0] focus:outline-none"
        />
        {messageInput.trim() ? (
          <button
            onClick={handleSend}
            className="text-[#8696A0] hover:text-[#E9EDEF] transition-colors p-2"
          >
            <Send className="h-6 w-6" />
          </button>
        ) : (
          <button className="text-[#8696A0] hover:text-[#E9EDEF] transition-colors p-2">
            <Mic className="h-6 w-6" />
          </button>
        )}
      </div>
    </div>
  );
}