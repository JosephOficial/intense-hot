import { useRef, useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { FileUploadHandler } from "./FileUploadHandler";
import { TemporaryMediaSelector } from "./TemporaryMediaSelector";
import { MediaEditorDialog } from "./MediaEditorDialog";
import { encodeMediaContent } from "./mediaCaption";

interface MediaUploadHandlerProps {
  groupId: string;
  onSendMessage: (content: string, type: string, fileUrl?: string, isTemporary?: boolean) => Promise<void>;
}

interface PendingMedia {
  file: File;
  type: "image" | "video";
  isTemporary: boolean;
}

export function MediaUploadHandler({ groupId, onSendMessage }: MediaUploadHandlerProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const temporaryImageInputRef = useRef<HTMLInputElement>(null);
  const temporaryVideoInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [pending, setPending] = useState<PendingMedia | null>(null);

  const isGif = (f: File) =>
    f.type === "image/gif" || /\.gif$/i.test(f.name);

  const uploadDirect = async (file: File, type: "image" | "video", isTemporary: boolean) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");
      const gif = isGif(file);
      // Para GIFs forçamos extensão .gif + content-type image/gif para evitar conversão para JPEG estático
      const fileExt = gif
        ? "gif"
        : (file.name.split(".").pop() || (type === "image" ? "jpg" : "mp4")).toLowerCase();
      const contentType = gif ? "image/gif" : (file.type || (type === "image" ? "image/jpeg" : "video/mp4"));
      const tempSegment = isTemporary ? "/temporary" : "";
      const filePath = `${user.id}/${groupId}${tempSegment}/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("chat-media")
        .upload(filePath, file, { contentType, upsert: false });
      if (uploadError) throw uploadError;
      const { data: { publicUrl } } = supabase.storage.from("chat-media").getPublicUrl(filePath);
      const messageType = gif
        ? "gif"
        : (isTemporary ? `temporary_${type}` : type);
      await onSendMessage(publicUrl, messageType, undefined, isTemporary && !gif);
    } catch (error: any) {
      toast({
        title: "Erro no upload",
        description: error?.message || "Falha ao enviar mídia",
        variant: "destructive",
      });
    }
  };

  const onFilePicked = (file: File, type: "image" | "video", isTemporary = false) => {
    // GIFs vão direto, sem editor (cortar destrói a animação)
    if (type === "image" && isGif(file)) {
      uploadDirect(file, type, isTemporary);
      return;
    }
    setPending({ file, type, isTemporary });
  };

  const handleEditorConfirm = async (editedFile: File, caption: string) => {
    if (!pending) return;
    const { type, isTemporary } = pending;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");
      const fileExt = (editedFile.name.split(".").pop() || (type === "image" ? "jpg" : "mp4")).toLowerCase();
      const tempSegment = isTemporary ? "/temporary" : "";
      const filePath = `${user.id}/${groupId}${tempSegment}/${Date.now()}-${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("chat-media")
        .upload(filePath, editedFile, { contentType: editedFile.type, upsert: false });
      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from("chat-media").getPublicUrl(filePath);

      const messageType = isTemporary ? `temporary_${type}` : type;
      const contentWithCaption = encodeMediaContent(publicUrl, caption);
      await onSendMessage(contentWithCaption, messageType, undefined, isTemporary);
    } catch (error: any) {
      toast({
        title: "Erro no upload",
        description: error?.message || "Falha ao enviar mídia",
        variant: "destructive",
      });
    } finally {
      setPending(null);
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
        onFileSelect={(file) => onFilePicked(file, "image")}
        accept="image/*"
      />
      <FileUploadHandler
        ref={videoInputRef}
        onFileSelect={(file) => onFilePicked(file, "video")}
        accept="video/*"
      />
      <FileUploadHandler
        ref={temporaryImageInputRef}
        onFileSelect={(file) => onFilePicked(file, "image", true)}
        accept="image/*"
      />
      <FileUploadHandler
        ref={temporaryVideoInputRef}
        onFileSelect={(file) => onFilePicked(file, "video", true)}
        accept="video/*"
      />

      <MediaEditorDialog
        file={pending?.file ?? null}
        type={pending?.type ?? "image"}
        onCancel={() => setPending(null)}
        onConfirm={handleEditorConfirm}
      />
    </>
  );
}
