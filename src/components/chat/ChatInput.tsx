import { useState, useRef, memo, useCallback, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Mic, Send, X, Settings, Music2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Message } from "./types";
import { MediaUploadHandler } from "./MediaUploadHandler";
import { EmojiGifPremiumPicker, PremiumEmoticon } from "./EmojiGifPremiumPicker";
import { MSNEmoticon } from "./MSNEmoticons";
import { AudioRecorder } from "./AudioRecorder";
import {
  Drawer,
  DrawerContent,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { usePresence } from "./usePresence";
import { useSession } from "@supabase/auth-helpers-react";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { AdminColorSettings } from "@/components/admin/AdminColorSettings";
import { CouplePresentationDialog } from "./CouplePresentationDialog";
import { SpotifySearchDialog } from "./SpotifySearchDialog";
import { Heart } from "lucide-react";
import { HighlightBar } from "./HighlightBar";

interface ChatInputProps {
  groupId: string;
  onSendMessage: (content: string, type: string, fileUrl?: string, isTemporary?: boolean, highlightPeppers?: number) => Promise<void>;
  replyTo?: Message | null;
  onCancelReply?: () => void;
  /** Mostra a opção de destacar com pimentas (só nas salas). */
  canHighlight?: boolean;
}

export const ChatInput = memo(function ChatInput({ groupId, onSendMessage, replyTo, onCancelReply, canHighlight = false }: ChatInputProps) {
  const draftKey = `intense:draft:${groupId}`;
  const [message, setMessage] = useState(() => {
    try { return localStorage.getItem(draftKey) || ""; } catch { return ""; }
  });
  useEffect(() => {
    try { setMessage(localStorage.getItem(draftKey) || ""); } catch { /* ignore */ }
  }, [draftKey]);
  useEffect(() => {
    try {
      if (message) localStorage.setItem(draftKey, message);
      else localStorage.removeItem(draftKey);
    } catch { /* ignore */ }
  }, [message, draftKey]);
  const [highlight, setHighlight] = useState<number | null>(null);
  useEffect(() => setHighlight(null), [groupId]);
  // O destaque vale para uma mensagem só: desmarca antes de enviar para não cobrar duas vezes.
  const send = async (content: string, type: string, fileUrl?: string, isTemporary?: boolean) => {
    const peppers = canHighlight ? highlight : null;
    setHighlight(null);
    await onSendMessage(content, type, fileUrl, isTemporary, peppers ?? undefined);
  };
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showPresentation, setShowPresentation] = useState(false);
  const [showSpotify, setShowSpotify] = useState(false);
  const [hasPremiumAccess, setHasPremiumAccess] = useState(false); // TODO: Conectar com sistema de pagamento
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const { updateTypingStatus, updateRecordingStatus } = usePresence(groupId);
  
  const session = useSession();
  const userId = session?.user?.id || "";
  const { data: adminInfo } = useAdminCheck(userId);
  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    updateTypingStatus(true);
    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 1500);
    
    // Auto-resize textarea
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px';
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    if (/^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}|\s)+$/u.test(message)) {
      await send(message, "emoji");
    } else {
      await send(message, "text");
    }
    setMessage("");
    if (inputRef.current) inputRef.current.style.height = "auto";
    updateTypingStatus(false);
    setShowEmojiPicker(false);
  };

  // Lida com seleção de emoji via Picker
  const handleEmojiSelect = (emoji: any) => {
    const emojiChar = emoji?.native || emoji?.emoji || "";
    setMessage(prev => prev + emojiChar);
  };

  // Lida com seleção de GIF
  const handleGifSelect = async (gifUrl: string) => {
    await send(gifUrl, "gif");
    setShowEmojiPicker(false);
  };

  // Lida com seleção de emoticon premium
  const handlePremiumEmoticonSelect = async (emoticon: PremiumEmoticon) => {
    await send(emoticon.url, "premium_emoticon");
    setShowEmojiPicker(false);
  };

  // Lida com seleção de figurinha personalizada
  const handleCustomStickerSelect = async (stickerUrl: string) => {
    await send(stickerUrl, "custom_sticker");
    setShowEmojiPicker(false);
  };

  const handleMSNEmoticonSelect = async (emoticon: MSNEmoticon) => {
    await send(emoticon.id, "msn_emoticon");
    setShowEmojiPicker(false);
  };

  // Lida com upload de imagem/vídeo via MediaUploadHandler
  const handleMediaUpload = async (url: string, type: string, fileUrl?: string, isTemporary?: boolean) => {
    await send(url, type, fileUrl, isTemporary);
  };

  // Áudio (com gravação/upload já corretos usando groupId)
  const startRecording = async () => {
    try {
      const constraints = {
        audio: {
          channelCount: 1,
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true,
        } as MediaTrackConstraints,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (typeof MediaRecorder === "undefined") {
        toast.error("Seu navegador não suporta gravação de áudio.");
        stream.getTracks().forEach(t => t.stop());
        return;
      }

      const candidates = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/ogg;codecs=opus",
        "audio/ogg",
        "audio/mp4",
      ];
      const supported = (MediaRecorder as any).isTypeSupported
        ? candidates.find((t) => {
            try { return (MediaRecorder as any).isTypeSupported(t); } catch { return false; }
          })
        : undefined;

      const recorder = supported
        ? new MediaRecorder(stream, { mimeType: supported })
        : new MediaRecorder(stream);

      // Usar ref para chunks ao invés de state
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
      };

      recorder.onerror = (e: any) => {
        console.error("[AudioRecord] Erro no MediaRecorder:", e);
        toast.error("Erro ao gravar áudio. Tente novamente.");
        cancelRecording();
      };

      // Coletar chunks a cada 1 segundo para garantir captura
      recorder.start(1000);
      
      setMediaRecorder(recorder);
      audioChunksRef.current = [];
      setIsRecording(true);
      setIsPaused(false);
      updateRecordingStatus(true);
    } catch (error: any) {
      console.error("[AudioRecord] Erro ao iniciar gravação:", error);
      if (error?.name === "NotAllowedError" || error?.name === "NotFoundError") {
        toast.error("Acesso ao microfone negado. Permita o acesso e tente novamente.");
      } else {
        toast.error("Não foi possível iniciar a gravação.");
      }
    }
  };

  const pauseRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.pause();
      setIsPaused(true);
    }
  };

  const resumeRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'paused') {
      mediaRecorder.resume();
      setIsPaused(false);
    }
  };

  const cancelRecording = () => {
    if (mediaRecorder) {
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
      setMediaRecorder(null);
    }
    audioChunksRef.current = [];
    setIsRecording(false);
    setIsPaused(false);
    updateRecordingStatus(false);
  };

  const sendRecording = async () => {
    if (!mediaRecorder) {
      console.error("[AudioRecord] Nenhum mediaRecorder ativo");
      toast.error("Nenhuma gravação ativa.");
      return;
    }

    // Parar a gravação se ainda estiver ativa
    if (mediaRecorder.state === "recording" || mediaRecorder.state === "paused") {
      // Solicitar último chunk
      if (mediaRecorder.state === "recording") {
        mediaRecorder.requestData();
      }
      
      mediaRecorder.stop();
      mediaRecorder.stream.getTracks().forEach((track) => track.stop());
      
      // Aguardar o evento onstop processar os chunks
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    if (!audioChunksRef.current || audioChunksRef.current.length === 0) {
      console.error("[AudioRecord] Nenhum chunk de áudio disponível");
      toast.error("Nenhum áudio gravado. Tente novamente.");
      cancelRecording();
      return;
    }

    const mime = mediaRecorder.mimeType || "audio/webm";
    const ext = mime.includes("ogg") ? "ogg" : mime.includes("mp4") ? "m4a" : "webm";

    const audioBlob = new Blob(audioChunksRef.current, { type: mime });

    if (audioBlob.size === 0) {
      console.error("[AudioRecord] Blob vazio!");
      toast.error("Áudio vazio. Tente gravar novamente.");
      cancelRecording();
      return;
    }

    const file = new File([audioBlob], `audio-message.${ext}`, { type: mime });
    const supabase = (await import("@/integrations/supabase/client")).supabase;
    const { data: { user: _u } } = await supabase.auth.getUser();
    if (!_u) { toast.error("Não autenticado"); cancelRecording(); return; }
    const filePath = `${_u.id}/${groupId}/${crypto.randomUUID()}.${ext}`;

    try {

      const { error: uploadError } = await supabase
        .storage
        .from("chat-media")
        .upload(filePath, file);

      if (uploadError) {
        console.error("[AudioRecord] Erro no upload:", uploadError);
        toast.error("Falha ao enviar áudio. Tente novamente.");
        cancelRecording();
        return;
      }

      const { data: { publicUrl } } = supabase
        .storage
        .from("chat-media")
        .getPublicUrl(filePath);

      await send(publicUrl, "audio");

      setMediaRecorder(null);
      audioChunksRef.current = [];
      setIsRecording(false);
      setIsPaused(false);
      updateRecordingStatus(false);
      toast.success("Áudio enviado!");
    } catch (err) {
      console.error("[AudioRecord] Erro ao enviar áudio:", err);
      toast.error("Erro ao enviar áudio. Tente novamente.");
      cancelRecording();
    }
  };

  // handler para upload disparado por botão
  const handleDirectFileSelect = async (event: React.ChangeEvent<HTMLInputElement>, type: "image" | "video" | "audio") => {
    const file = event.target.files?.[0];
    if (!file) return;
    const fileExt = file.name.split('.').pop();
    const supabase = (await import("@/integrations/supabase/client")).supabase;
    const { data: { user: _u } } = await supabase.auth.getUser();
    if (!_u) return;
    const filePath = `${_u.id}/${groupId}/${crypto.randomUUID()}.${fileExt}`;
    const { error: uploadError } = await supabase
      .storage
      .from('chat-media')
      .upload(filePath, file);
    if (uploadError) return;

    const { data: { publicUrl } } = supabase
      .storage
      .from('chat-media')
      .getPublicUrl(filePath);

    await send(publicUrl, type);
    // Limpar input para permitir reenvio se usuário quiser o mesmo arquivo
    event.target.value = "";
  };

  return (
    <>
      <AudioRecorder
        isRecording={isRecording}
        isPaused={isPaused}
        onPause={pauseRecording}
        onResume={resumeRecording}
        onCancel={cancelRecording}
        onSend={sendRecording}
        audioStream={mediaRecorder?.stream || null}
      />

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

      {canHighlight && <HighlightBar value={highlight} onChange={setHighlight} />}

      <div className="flex items-center space-x-1 sm:space-x-2 [&_button]:w-8 sm:[&_button]:w-10">
        {/* Apresentação do casal */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowPresentation(true)}
          className="text-pink-400 hover:text-pink-300 shrink-0"
          aria-label="Apresentação do casal"
        >
          <Heart className="h-5 w-5" />
        </Button>

        {/* Engrenagem de configurações de cores para ADM */}
        {adminInfo?.isAdmin && userId && (
          <AdminColorSettings userId={userId}>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-primary shrink-0"
              aria-label="Configurações de cores do ADM"
            >
              <Settings className="h-5 w-5" />
            </Button>
          </AdminColorSettings>
        )}
        
        <Textarea
          ref={inputRef}
          value={message}
          onChange={handleMessageChange}
          placeholder="Mensagem"
          rows={1}
          className="flex-1 bg-white/5 border-0 text-white placeholder-gray-400 rounded-2xl focus:ring-0 resize-none min-h-[40px] max-h-[120px] py-2 px-4"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
            // Shift+Enter = nova linha (comportamento padrão do textarea)
          }}
        />

        {/* IMAGEM / VÍDEO */}
        <MediaUploadHandler
          groupId={groupId}
          onSendMessage={handleMediaUpload}
        />

        {/* MÚSICA (Spotify) */}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowSpotify(true)}
          className="text-emerald-400 hover:text-emerald-300 shrink-0"
          aria-label="Buscar música no Spotify"
        >
          <Music2 className="h-6 w-6" />
        </Button>


        {/* EMOJI + GIF + PREMIUM - TUDO EM UM */}
        <Drawer 
          open={showEmojiPicker} 
          onOpenChange={(open) => {
            setShowEmojiPicker(open);
            // Fechar teclado quando drawer abre (comportamento WhatsApp)
            if (open && inputRef.current) {
              inputRef.current.blur();
            }
          }}
        >
          <DrawerTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "text-gray-400 hover:text-primary relative",
                showEmojiPicker && "bg-white/10"
              )}
              aria-label="Emojis, GIFs e Premium"
            >
              <Sparkles className="h-6 w-6" />
              {hasPremiumAccess && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full animate-pulse" />
              )}
            </Button>
          </DrawerTrigger>
          <DrawerContent className="p-0 h-[50vh] sm:h-[60vh] max-h-[70vh]">
            <div className="p-3 overflow-y-auto h-full">
              <EmojiGifPremiumPicker
                onEmojiSelect={handleEmojiSelect}
                onGifSelect={handleGifSelect}
                onPremiumEmoticonSelect={handlePremiumEmoticonSelect}
                onCustomStickerSelect={handleCustomStickerSelect}
                onMSNEmoticonSelect={handleMSNEmoticonSelect}
                onClose={() => setShowEmojiPicker(false)}
                hasPremiumAccess={hasPremiumAccess}
              />
            </div>
          </DrawerContent>
        </Drawer>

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
          <>
            <Button
              variant="ghost"
              size="icon"
              className="text-primary hover:text-primary-hover"
              onClick={() => {
                const hasGetUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
                const hasMediaRecorder = typeof MediaRecorder !== 'undefined';
                if (!hasGetUserMedia || !hasMediaRecorder) {
                  audioFileInputRef.current?.click();
                  return;
                }
                startRecording();
              }}
              aria-label="Gravar áudio"
            >
              <Mic className="h-6 w-6" />
            </Button>
            <input
              ref={audioFileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => handleDirectFileSelect(e, "audio")}
            />
          </>
        )}
        </div>
      </div>

      <CouplePresentationDialog
        open={showPresentation}
        onOpenChange={setShowPresentation}
        groupId={groupId}
        userId={userId}
        onSend={async (content, type) => {
          await send(content, type);
        }}
      />

      <SpotifySearchDialog
        open={showSpotify}
        onOpenChange={setShowSpotify}
        onSend={async (content, type) => {
          await send(content, type);
        }}
      />
    </>

  );
});
