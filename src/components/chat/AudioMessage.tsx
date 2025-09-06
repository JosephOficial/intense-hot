import { useState, useRef, useEffect } from "react";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Message } from "./types";
import { useToast } from "../ui/use-toast";
import { useNavigate } from "react-router-dom";

export function AudioMessage({ message }: { message: Message }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const audioElem = audioRef.current;
    if (!audioElem) return;

    const handleLoadedData = () => {
      setIsLoading(false);
      setDuration(audioElem.duration || 0);
    };

    const handleError = () => {
      toast({
        title: "Erro",
        description: "Não foi possível carregar o áudio",
        variant: "destructive",
      });
      setIsLoading(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };

    audioElem.addEventListener('loadeddata', handleLoadedData);
    audioElem.addEventListener('error', handleError);
    audioElem.addEventListener('ended', handleEnded);

    return () => {
      audioElem.removeEventListener('loadeddata', handleLoadedData);
      audioElem.removeEventListener('error', handleError);
      audioElem.removeEventListener('ended', handleEnded);
    };
  }, [toast]);

  const togglePlayback = (e: React.MouseEvent) => {
    e.stopPropagation();
    const audioElem = audioRef.current;
    if (audioElem) {
      if (isPlaying) {
        audioElem.pause();
        setIsPlaying(false);
      } else {
        const playPromise = audioElem.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            toast({
              title: "Erro",
              description: "Não foi possível reproduzir o áudio",
              variant: "destructive",
            });
          });
        }
        setIsPlaying(true);
      }
    }
  };

  const updateProgress = () => {
    const audioElem = audioRef.current;
    if (audioElem && audioElem.duration) {
      const value = (audioElem.currentTime / audioElem.duration) * 100;
      setProgress(value);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Prefer message.file_url for audio; fallback to .content just in case
  const audioUrl = message.file_url || message.content;

  return (
    <div className="flex items-center space-x-4">
      <Button
        variant="ghost"
        size="icon"
        onClick={togglePlayback}
        className="text-current hover:text-primary"
        disabled={isLoading}
        aria-label={isPlaying ? "Pausar áudio" : "Tocar áudio"}
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Button>

      <div className="flex-1 space-y-1">
        <Progress value={progress} className="h-1" />
        {!isLoading && (
          <div className="text-xs text-gray-400">
            {formatTime(duration)}
          </div>
        )}
      </div>

      <audio
        ref={audioRef}
        src={audioUrl}
        onTimeUpdate={updateProgress}
        preload="auto"
      />
    </div>
  );
}
