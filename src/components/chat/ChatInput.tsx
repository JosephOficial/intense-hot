import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Smile, Mic, Send, X } from "lucide-react";
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { cn } from "@/lib/utils";
import { Message } from "./types";
import { MediaUploadHandler } from "./MediaUploadHandler";
import { supabase } from "@/integrations/supabase/client";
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
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const { updateTypingStatus, updateRecordingStatus } = usePresence(groupId);

  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    updateTypingStatus(true);

    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 1500);
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    await onSendMessage(message, "text");
    setMessage("");
    updateTypingStatus(false);
  };

  const handleEmojiSelect = (emoji: any) => {
    setMessage(prev => prev + emoji.native);
  };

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
          
          const { error: uploadError } = await supabase.storage
            .from('chat-media')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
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

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-dark border-t border-gray-800 p-4">
      {replyTo && (
        <div className="flex items-center justify-between bg-dark-lighter p-2 rounded-lg mb-2">
          <div className="flex-1">
            <span className="text-xs text-gray-400">Respondendo para:</span>
            <p className="text-sm text-white truncate">{replyTo.content}</p>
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
        <Input
          value={message}
          onChange={handleMessageChange}
          placeholder="Digitar mensagem..."
          className="flex-1 bg-white/5 border-0 text-white placeholder-gray-400 rounded-full focus:ring-0"
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
        />

        <Button
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-primary"
        >
          GIF
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-primary"
        >
          <Smile className="h-6 w-6" />
        </Button>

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
          >
            <Mic className="h-6 w-6" />
          </Button>
        )}
      </div>
    </div>
  );
}