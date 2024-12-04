import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Smile, Image, Mic, Send } from "lucide-react";
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { cn } from "@/lib/utils";
import { Message } from "./types";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { RealtimeChannel } from "@supabase/supabase-js";

interface ChatInputProps {
  groupId: string;
  onSendMessage: (content: string, type: string, fileUrl?: string) => Promise<void>;
  replyTo?: Message | null;
}

export function ChatInput({ groupId, onSendMessage, replyTo }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const presenceChannel = useRef<RealtimeChannel>();

  useEffect(() => {
    // Initialize presence channel
    presenceChannel.current = supabase.channel(`room_${groupId}`)
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.current?.track({
            user_id: (await supabase.auth.getUser()).data.user?.id,
            online_at: new Date().toISOString(),
            isTyping: false,
            isRecording: false
          });
        }
      });

    return () => {
      presenceChannel.current?.unsubscribe();
    };
  }, [groupId]);

  const updateTypingStatus = async (isTyping: boolean) => {
    await presenceChannel.current?.track({
      user_id: (await supabase.auth.getUser()).data.user?.id,
      online_at: new Date().toISOString(),
      isTyping,
      isRecording: false
    });
  };

  const updateRecordingStatus = async (isRecording: boolean) => {
    await presenceChannel.current?.track({
      user_id: (await supabase.auth.getUser()).data.user?.id,
      online_at: new Date().toISOString(),
      isTyping: false,
      isRecording
    });
  };

  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set typing status to true
    updateTypingStatus(true);

    // Set a timeout to clear typing status after 1.5 seconds of no typing
    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 1500);
  };

  const startRecording = async () => {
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
      toast({
        title: "Error",
        description: "Failed to start recording",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      setIsRecording(false);
      updateRecordingStatus(false);
      setMediaRecorder(null);
    }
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

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${groupId}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError, data } = await supabase.storage
        .from('chat-media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('chat-media')
        .getPublicUrl(filePath);

      await onSendMessage(publicUrl, "image");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload image",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center space-x-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-primary"
            >
              <Smile className="h-6 w-6" />
            </Button>
          </PopoverTrigger>
          <PopoverContent side="top" className="w-auto p-0">
            <Picker data={data} onEmojiSelect={handleEmojiSelect} />
          </PopoverContent>
        </Popover>

        <Button
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-primary"
          onClick={() => fileInputRef.current?.click()}
        >
          <Image className="h-6 w-6" />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageUpload}
          />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-primary"
          onMouseDown={startRecording}
          onMouseUp={stopRecording}
          onTouchStart={startRecording}
          onTouchEnd={stopRecording}
        >
          <Mic className={cn("h-6 w-6", isRecording && "text-primary")} />
        </Button>

        <Input
          value={message}
          onChange={handleMessageChange}
          placeholder={replyTo ? "Type your reply..." : "Type a message..."}
          className="flex-1 bg-dark text-white"
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              handleSendMessage();
            }
          }}
        />

        <Button
          onClick={handleSendMessage}
          variant="ghost"
          size="icon"
          className="text-gray-400 hover:text-primary"
        >
          <Send className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
}
