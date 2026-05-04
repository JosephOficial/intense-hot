import { useRef } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FileUploadHandler } from "./FileUploadHandler";
import { TemporaryMediaSelector } from "./TemporaryMediaSelector";

interface MediaUploadHandlerProps {
  groupId: string;
  onSendMessage: (content: string, type: string, fileUrl?: string, isTemporary?: boolean) => Promise<void>;
}

export function MediaUploadHandler({ groupId, onSendMessage }: MediaUploadHandlerProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const temporaryImageInputRef = useRef<HTMLInputElement>(null);
  const temporaryVideoInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (file: File, type: "image" | "video", isTemporary = false) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");
      const fileExt = file.name.split('.').pop();
      const tempSegment = isTemporary ? '/temporary' : '';
      const filePath = `${user.id}/${groupId}${tempSegment}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-media')
        .upload(filePath, file, { contentType: file.type, upsert: false });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('chat-media')
        .getPublicUrl(filePath);

      // Use temporary prefix for message type when isTemporary is true
      const messageType = isTemporary ? `temporary_${type}` : type;
      await onSendMessage(publicUrl, messageType, undefined, isTemporary);
    } catch (error: any) {
      toast({
        title: "Erro no upload",
        description: error?.message || "Failed to upload file",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <TemporaryMediaSelector
        onImageSelect={() => imageInputRef.current?.click()}
        onVideoSelect={() => videoInputRef.current?.click()}
        onTemporaryImageSelect={() => temporaryImageInputRef.current?.click()}
        onTemporaryVideoSelect={() => temporaryVideoInputRef.current?.click()}
      />
      <FileUploadHandler
        ref={imageInputRef}
        onFileSelect={(file) => handleFileUpload(file, "image")}
        accept="image/*"
      />
      <FileUploadHandler
        ref={videoInputRef}
        onFileSelect={(file) => handleFileUpload(file, "video")}
        accept="video/*"
      />
      <FileUploadHandler
        ref={temporaryImageInputRef}
        onFileSelect={(file) => handleFileUpload(file, "image", true)}
        accept="image/*"
      />
      <FileUploadHandler
        ref={temporaryVideoInputRef}
        onFileSelect={(file) => handleFileUpload(file, "video", true)}
        accept="video/*"
      />
    </>
  );
}