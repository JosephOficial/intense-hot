import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Send, 
  Smile, 
  Paperclip, 
  Mic, 
  Camera, 
  Image as ImageIcon,
  File
} from "lucide-react";
import { GifPicker } from "./GifPicker";
import { MediaUploadHandler } from "./MediaUploadHandler";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import EmojiPicker from '@emoji-mart/react';
import data from '@emoji-mart/data';

interface WhatsAppChatInputProps {
  onSendMessage: (content: string, type?: string, fileUrl?: string) => Promise<void>;
  conversationId: string;
}

export function WhatsAppChatInput({ onSendMessage, conversationId }: WhatsAppChatInputProps) {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachments, setShowAttachments] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handleSend = async () => {
    if (message.trim()) {
      await onSendMessage(message.trim());
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleEmojiSelect = (emoji: any) => {
    setMessage(prev => prev + emoji.native);
    setShowEmojiPicker(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'file') => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Aqui você implementaria o upload do arquivo
    // Por enquanto, vamos simular
    console.log('Uploading file:', file.name);
    setShowAttachments(false);
  };

  const handleVoiceRecord = () => {
    if (isRecording) {
      // Parar gravação
      setIsRecording(false);
      // Implementar lógica de parar gravação e enviar áudio
    } else {
      // Iniciar gravação
      setIsRecording(true);
      // Implementar lógica de iniciar gravação
    }
  };

  return (
    <div className="whatsapp-input-container p-4">
      {/* Hidden file inputs */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFileUpload(e, 'image')}
      />
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        onChange={(e) => handleFileUpload(e, 'file')}
      />

      <div className="flex items-end gap-2">
        {/* Attachments menu */}
        <Popover open={showAttachments} onOpenChange={setShowAttachments}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground flex-shrink-0"
            >
              <Paperclip className="h-5 w-5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" className="w-48 p-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="ghost"
                size="sm"
                className="flex flex-col gap-2 h-auto p-3"
                onClick={() => imageInputRef.current?.click()}
              >
                <ImageIcon className="w-6 h-6 text-primary" />
                <span className="text-xs">Galeria</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="flex flex-col gap-2 h-auto p-3"
                onClick={() => {/* Implementar câmera */}}
              >
                <Camera className="w-6 h-6 text-primary" />
                <span className="text-xs">Câmera</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="flex flex-col gap-2 h-auto p-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <File className="w-6 h-6 text-primary" />
                <span className="text-xs">Arquivo</span>
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                className="flex flex-col gap-2 h-auto p-3"
                onClick={() => {/* GIF picker */}}
              >
                <div className="w-6 h-6 text-primary font-bold text-xs flex items-center justify-center border border-primary rounded">
                  GIF
                </div>
                <span className="text-xs">GIF</span>
              </Button>
            </div>
          </PopoverContent>
        </Popover>

        {/* Main input area */}
        <div className="flex-1 flex items-end gap-2">
          <div className="flex-1 relative">
            {/* Emoji picker */}
            <Popover open={showEmojiPicker} onOpenChange={setShowEmojiPicker}>
              <PopoverTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute left-2 bottom-1 text-muted-foreground hover:text-foreground z-10"
                >
                  <Smile className="h-5 w-5" />
                </Button>
              </PopoverTrigger>
              <PopoverContent side="top" className="w-auto p-0">
                <EmojiPicker
                  data={data}
                  onEmojiSelect={handleEmojiSelect}
                  theme="dark"
                  locale="pt"
                  previewPosition="none"
                />
              </PopoverContent>
            </Popover>

            {/* Text input */}
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Digite uma mensagem..."
              className="whatsapp-input pl-12 pr-4 py-3 min-h-[48px] resize-none"
              style={{ 
                minHeight: '48px',
                maxHeight: '120px'
              }}
            />
          </div>
        </div>

        {/* Voice/Send button */}
        {message.trim() ? (
          <Button
            onClick={handleSend}
            className="whatsapp-send-btn"
            size="icon"
          >
            <Send className="h-5 w-5" />
          </Button>
        ) : (
          <Button
            onClick={handleVoiceRecord}
            className={`whatsapp-send-btn ${isRecording ? 'bg-red-500 hover:bg-red-600' : ''}`}
            size="icon"
          >
            <Mic className={`h-5 w-5 ${isRecording ? 'animate-pulse' : ''}`} />
          </Button>
        )}
      </div>

      {/* Recording indicator */}
      {isRecording && (
        <div className="mt-2 flex items-center gap-2 text-sm text-red-500">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
          Gravando áudio... Toque para parar
        </div>
      )}
    </div>
  );
}