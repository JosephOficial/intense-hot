
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Smile, Mic, Send, X, GanttChart } from "lucide-react";
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Message } from "./types";
import { MediaUploadHandler } from "./MediaUploadHandler";
import { GifPicker } from "./GifPicker";
import { MediaSelectionMenu } from "./MediaSelectionMenu";
import { AudioRecorder } from "./AudioRecorder";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { usePresence } from "./usePresence";

interface ChatInputProps {
  groupId: string;
  onSendMessage: (content: string, type: string, fileUrl?: string, isTemporary?: boolean) => Promise<void>;
  replyTo?: Message | null;
  onCancelReply?: () => void;
}

export function ChatInput({ groupId, onSendMessage, replyTo, onCancelReply }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showGif, setShowGif] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const { updateTypingStatus, updateRecordingStatus } = usePresence(groupId);
  const handleMessageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(e.target.value);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    updateTypingStatus(true);
    typingTimeoutRef.current = setTimeout(() => {
      updateTypingStatus(false);
    }, 1500);
  };

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    console.log("[ChatInput] Enviando mensagem de texto:", message.substring(0, 50));
    
    if (/^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}|\s)+$/u.test(message)) {
      await onSendMessage(message, "emoji");
    } else {
      await onSendMessage(message, "text");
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
  const handleMediaUpload = async (url: string, type: string, fileUrl?: string, isTemporary?: boolean) => {
    await onSendMessage(url, type, fileUrl, isTemporary);
  };

  // Áudio (com gravação/upload já corretos usando groupId)
  const startRecording = async () => {
    try {
      console.log("[AudioRecord] Iniciando gravação...");
      
      const constraints = {
        audio: {
          channelCount: 1,
          noiseSuppression: true,
          echoCancellation: true,
          autoGainControl: true,
        } as MediaTrackConstraints,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log("[AudioRecord] Stream obtido:", stream.getAudioTracks());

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

      console.log("[AudioRecord] MIME type suportado:", supported || "padrão");

      const recorder = supported
        ? new MediaRecorder(stream, { mimeType: supported })
        : new MediaRecorder(stream);

      // Usar ref para chunks ao invés de state
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        console.log("[AudioRecord] Chunk recebido:", e.data.size, "bytes");
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        console.log("[AudioRecord] Gravação parada. Total de chunks:", audioChunksRef.current.length);
      };

      recorder.onerror = (e: any) => {
        console.error("[AudioRecord] Erro no MediaRecorder:", e);
        toast.error("Erro ao gravar áudio. Tente novamente.");
        cancelRecording();
      };

      // Coletar chunks a cada 1 segundo para garantir captura
      recorder.start(1000);
      console.log("[AudioRecord] Gravação iniciada");
      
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

    console.log("[AudioRecord] Preparando para enviar. Estado:", mediaRecorder.state);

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

    console.log("[AudioRecord] Chunks disponíveis:", audioChunksRef.current.length);

    if (!audioChunksRef.current || audioChunksRef.current.length === 0) {
      console.error("[AudioRecord] Nenhum chunk de áudio disponível");
      toast.error("Nenhum áudio gravado. Tente novamente.");
      cancelRecording();
      return;
    }

    const mime = mediaRecorder.mimeType || "audio/webm";
    const ext = mime.includes("ogg") ? "ogg" : mime.includes("mp4") ? "m4a" : "webm";

    const audioBlob = new Blob(audioChunksRef.current, { type: mime });
    console.log("[AudioRecord] Blob criado:", audioBlob.size, "bytes, tipo:", mime);

    if (audioBlob.size === 0) {
      console.error("[AudioRecord] Blob vazio!");
      toast.error("Áudio vazio. Tente gravar novamente.");
      cancelRecording();
      return;
    }

    const file = new File([audioBlob], `audio-message.${ext}`, { type: mime });
    const filePath = `${groupId}/${crypto.randomUUID()}.${ext}`;

    try {
      console.log("[AudioRecord] Fazendo upload para:", filePath);
      const supabase = (await import("@/integrations/supabase/client")).supabase;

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

      console.log("[AudioRecord] Upload bem-sucedido. URL:", publicUrl);
      console.log("[AudioRecord] Enviando mensagem de áudio...");

      await onSendMessage(publicUrl, "audio");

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
    </>
  );
}
