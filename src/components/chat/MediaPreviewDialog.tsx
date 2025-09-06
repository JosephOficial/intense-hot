import { useState, useRef, useEffect } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { X, Send, Loader2, Eye, EyeOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface MediaPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  media: File | null;
  onSend: (content: string, type: string, fileUrl?: string, isDisappearing?: boolean) => void;
}

export function MediaPreviewDialog({ 
  open, 
  onOpenChange, 
  media, 
  onSend 
}: MediaPreviewDialogProps) {
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isDisappearing, setIsDisappearing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (media && open) {
      const url = URL.createObjectURL(media);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [media, open]);

  const uploadMedia = async (): Promise<string> => {
    if (!media) throw new Error('No media selected');

    const fileExt = media.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `chat-media/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('chat-media')
      .upload(filePath, media);

    if (uploadError) throw uploadError;

    const { data: { publicUrl } } = supabase.storage
      .from('chat-media')
      .getPublicUrl(filePath);

    return publicUrl;
  };

  const handleSend = async () => {
    if (!media) return;

    setUploading(true);
    try {
      const fileUrl = await uploadMedia();
      const type = media.type.startsWith('video/') ? 'video' : 'image';
      
      onSend(caption, type, fileUrl, isDisappearing);
      
      // Reset state
      setCaption("");
      setIsDisappearing(false);
      onOpenChange(false);
    } catch (error) {
      console.error('Error uploading media:', error);
      toast({
        title: "Erro",
        description: "Falha ao enviar mídia",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setCaption("");
    setIsDisappearing(false);
    onOpenChange(false);
  };

  if (!media) return null;

  const isVideo = media.type.startsWith('video/');

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg bg-[#1A1F2C] border-white/10 p-0">
        <div className="relative">
          {/* Close Button */}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="absolute top-2 right-2 z-10 bg-black/50 hover:bg-black/70 text-white rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>

          {/* Media Preview */}
          <div className="relative bg-black rounded-t-lg overflow-hidden">
            {isVideo ? (
              <video
                ref={videoRef}
                src={previewUrl}
                controls
                className="w-full h-64 object-contain"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Preview"
                className="w-full h-64 object-contain"
              />
            )}

            {/* Disappearing Media Indicator */}
            {isDisappearing && (
              <div className="absolute top-2 left-2 bg-primary/80 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
                <Eye className="h-3 w-3" />
                Visualização única
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="p-4 space-y-4">
            {/* Disappearing Toggle */}
            <div className="flex items-center justify-between">
              <Label htmlFor="disappearing" className="text-white flex items-center gap-2">
                {isDisappearing ? (
                  <Eye className="h-4 w-4 text-primary" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
                Visualização única
              </Label>
              <Switch
                id="disappearing"
                checked={isDisappearing}
                onCheckedChange={setIsDisappearing}
              />
            </div>

            {isDisappearing && (
              <p className="text-xs text-gray-400">
                A mídia será apagada após ser visualizada uma vez
              </p>
            )}

            {/* Caption Input */}
            <div className="space-y-2">
              <Input
                placeholder="Adicione uma legenda..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="bg-[#262B38] border-white/10 text-white"
                maxLength={1024}
              />
              <p className="text-xs text-gray-400 text-right">
                {caption.length}/1024
              </p>
            </div>

            {/* Send Button */}
            <Button
              onClick={handleSend}
              disabled={uploading}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Enviar
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}