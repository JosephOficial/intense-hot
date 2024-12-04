import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Smile, Mic, Send, Paperclip } from "lucide-react";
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
}

export function ChatInput({ groupId, onSendMessage, replyTo }: ChatInputProps) {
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
    <div className="fixed bottom-0 left-0 right-0 bg-dark p-2">
      <div className="flex items-center space-x-2 rounded-full bg-dark-lighter p-1">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="chat-action-button text-gray-400 rounded-full"
            >
              <Smile className="h-6 w-6" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" className="w-auto p-0">
            <Picker data={data} onEmojiSelect={handleEmojiSelect} />
          </PopoverContent>
        </Popover>

        <MediaUploadHandler 
          groupId={groupId}
          onSendMessage={onSendMessage}
        />

        <Button
          variant="ghost"
          size="icon"
          className="chat-action-button text-gray-400 rounded-full"
        >
          <Paperclip className="h-6 w-6" />
        </Button>

        <Input
          value={message}
          onChange={handleMessageChange}
          placeholder={replyTo ? "Type your reply..." : "Message"}
          className="flex-1 bg-transparent text-white border-0 focus:ring-0"
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
        />

        {message.trim() ? (
          <Button
            onClick={handleSendMessage}
            variant="ghost"
            size="icon"
            className="chat-action-button text-gray-400 rounded-full"
          >
            <Send className="h-6 w-6" />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              "chat-action-button rounded-full",
              isRecording ? "bg-primary text-white" : "text-gray-400"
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