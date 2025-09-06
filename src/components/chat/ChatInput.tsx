
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { SecureInput } from "@/components/security/SecureInput";
import { Smile, Mic, Send, X, Image, Video, GanttChart } from "lucide-react";
import { sanitizeText } from "@/utils/inputSanitization";
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { MediaUploadHandler } from "./MediaUploadHandler";
import { GifPicker } from "./GifPicker";
import { MediaSelectionMenu } from "./MediaSelectionMenu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePresence } from "./usePresence";

interface ChatInputProps {
  groupId: string;
  onSendMessage: (content: string, type: string, fileUrl?: string) => Promise<void>;
  replyTo?: Message | null;
  onCancelReply?: () => void;
}

export function ChatInput({ groupId, onSendMessage, replyTo, onCancelReply }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showGif, setShowGif] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const { updateTypingStatus, updateRecordingStatus } = usePresence(groupId);

  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const handleMessageChange = (sanitizedValue: string) => {
    setMessage(sanitizedValue);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    updateTypingStatus(true);
    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 1500);
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    // Sanitize message content before sending for security
    const sanitizedMessage = sanitizeText(message);
    
    if (/^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}|\s)+$/u.test(sanitizedMessage)) {
      await onSendMessage(sanitizedMessage, "emoji");
    } else {
      await onSendMessage(sanitizedMessage, "text");
    }
    setMessage("");
    updateTypingStatus(false);
    setShowEmoji(false);
  };

  // Lida com seleção de emoji via Picker
  const handleEmojiSelect = (emoji: any) => {
    // O Picker da versão 1.x retorna o objeto com emoji no campo 'emoji'
    // (https://github.com/missive/emoji-mart#onemojiselect)
    // e não .native (que era na v3).
    const emojiChar = emoji?.native || emoji?.emoji || "";
    setMessage(prev => prev + emojiChar);
  };

  // Lida com seleção de GIF
  const handleGifSelect = async (gifUrl: string) => {
    await onSendMessage(gifUrl, "gif");
    setShowGif(false);
  };

  // Lida com upload de imagem/vídeo via MediaUploadHandler
  const handleMediaUpload = async (url: string, type: "image" | "video") => {
    await onSendMessage(url, type);
  };

  // Áudio (com gravação/upload já corretos usando groupId)
  const handleVoiceRecording = async (action: 'start' | 'stop') => {
    if (action === 'start') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const chunks: BlobPart[] = [];

        recorder.ondataavailable = (e) => chunks.push(e.data);
        recorder.onstop = async () => {
          const audioBlob = new Blob(chunks, { type: 'audio/webm' });
          const file = new File([audioBlob], 'audio-message.webm', { type: 'audio/webm' });
          const filePath = `${groupId}/${crypto.randomUUID()}.webm`;

          const supabase = (await import("@/integrations/supabase/client")).supabase;
          const { error: uploadError } = await supabase
            .storage
            .from('chat-media')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase
            .storage
            .from('chat-media')
            .getPublicUrl(filePath);

          await onSendMessage(publicUrl, "audio");
          updateRecordingStatus(false);
        };

        recorder.start();
        setMediaRecorder(recorder);
        setIsRecording(true);
        updateRecordingStatus(true);
      } catch (error) {
        console.error('Error starting recording:', error);
      }
    } else {
      if (mediaRecorder) {
        mediaRecorder.stop();
        setIsRecording(false);
        updateRecordingStatus(false);
        setMediaRecorder(null);
      }
    }
  };

  // handler para upload disparado por botão
  const handleDirectFileSelect = async (event: React.ChangeEvent<HTMLInputElement>, type: "image" | "video") => {
    const file = event.target.files?.[0];
    if (!file) return;
    const fileExt = file.name.split('.').pop();
    const filePath = `${groupId}/${crypto.randomUUID()}.${fileExt}`;

    // Import dinamicamente o supabase (igual MediaUploadHandler)
    const supabase = (await import("@/integrations/supabase/client")).supabase;
    const { error: uploadError } = await supabase
      .storage
      .from('chat-media')
      .upload(filePath, file);
    if (uploadError) return;

    const { data: { publicUrl } } = supabase
      .storage
      .from('chat-media')
      .getPublicUrl(filePath);

    await onSendMessage(publicUrl, type);
    // Limpar input para permitir reenvio se usuário quiser o mesmo arquivo
    event.target.value = "";
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 p-4">
      {replyTo && (
        <div className="flex items-center justify-between bg-dark-lighter p-2 rounded-lg mb-2">
          <div className="flex-1">
            <span className="text-xs text-gray-400">Respondendo para:</span>
            <p className="text-sm text-white truncate">{sanitizeText(replyTo.content || '')}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancelReply}
            className="text-gray-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}

      <div className="flex items-center space-x-2">
        <SecureInput
          value={message}
          onSecureChange={handleMessageChange}
          sanitationType="text"
          placeholder="Digitar mensagem..."
          className="flex-1 bg-white/5 border-0 text-white placeholder-gray-400 rounded-full focus:ring-0"
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
        />

        {/* Botão selecionador direto para FOTO */}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Enviar foto"
          className="text-gray-400 hover:text-primary"
          onClick={() => imageInputRef.current?.click()}
        >
          <Image className="h-6 w-6" />
        </Button>
        <input
          type="file"
          ref={imageInputRef}
          accept="image/*"
          onChange={(e) => handleDirectFileSelect(e, "image")}
          style={{ display: 'none' }}
        />

        {/* Botão selecionador direto para VÍDEO */}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Enviar vídeo"
          className="text-gray-400 hover:text-primary"
          onClick={() => videoInputRef.current?.click()}
        >
          <Video className="h-6 w-6" />
        </Button>
        <input
          type="file"
          ref={videoInputRef}
          accept="video/*"
          onChange={(e) => handleDirectFileSelect(e, "video")}
          style={{ display: 'none' }}
        />

        {/* GIF */}
        <Popover open={showGif} onOpenChange={setShowGif}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn("text-gray-400 hover:text-primary", showGif && "bg-white/10")}
              aria-label="Escolher GIF"
            >
              <GanttChart className="h-6 w-6" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0">
            <GifPicker onGifSelect={handleGifSelect} onClose={() => setShowGif(false)} />
          </PopoverContent>
        </Popover>

        {/* IMAGEM / VÍDEO */}
        {/* Mantém também o menu/handler existente para garantir compatibilidade! */}
        <MediaUploadHandler
          groupId={groupId}
          onSendMessage={handleMediaUpload}
        />

        {/* EMOJI */}
        <Popover open={showEmoji} onOpenChange={setShowEmoji}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn("text-gray-400 hover:text-primary", showEmoji && "bg-white/10")}
              aria-label="Escolher emoji"
            >
              <Smile className="h-6 w-6" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" className="w-auto bg-white/95 rounded-xl p-0 border-none">
            {data && (
              <Picker
                data={data}
                onEmojiSelect={handleEmojiSelect}
                theme="light"
                autoFocus
                navPosition="top"
                previewPosition="none"
                searchPosition="none"
              />
            )}
          </PopoverContent>
        </Popover>

        {/* ENVIAR */}
        {message.trim() ? (
          <Button
            onClick={handleSendMessage}
            variant="ghost"
            size="icon"
            className="text-primary hover:text-primary-hover"
          >
            <Send className="h-6 w-6" />
          </Button>
        ) : (
          // ÁUDIO (gravador)
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "text-gray-400 hover:text-primary",
              isRecording && "text-primary"
            )}
            onMouseDown={() => handleVoiceRecording('start')}
            onMouseUp={() => handleVoiceRecording('stop')}
            onTouchStart={() => handleVoiceRecording('start')}
            onTouchEnd={() => handleVoiceRecording('stop')}
            aria-label="Gravar áudio"
          >
            <Mic className="h-6 w-6" />
          </Button>
        )}
      </div>
    </div>
  );
}
