import { useRef } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FileUploadHandler } from "./FileUploadHandler";
import { MediaSelectionMenu } from "./MediaSelectionMenu";

interface MediaUploadHandlerProps {
  groupId: string;
  onSendMessage: (content: string, type: string, fileUrl?: string) => Promise<void>;
}

export function MediaUploadHandler({ groupId, onSendMessage }: MediaUploadHandlerProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileUpload = async (file: File, type: "image" | "video") => {
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `${groupId}/${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('chat-media')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('chat-media')
        .getPublicUrl(filePath);

      await onSendMessage(publicUrl, type);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to upload file",
        variant: "destructive",
      });
    }
  };

  return (
    <>
      <MediaSelectionMenu
        onImageSelect={() => imageInputRef.current?.click()}
        onVideoSelect={() => videoInputRef.current?.click()}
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
    </>
  );
}