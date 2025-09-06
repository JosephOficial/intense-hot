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
    if (audioRef.current) {
      audioRef.current.addEventListener('loadeddata', () => {
        setIsLoading(false);
        setDuration(audioRef.current?.duration || 0);
      });

      audioRef.current.addEventListener('error', () => {
        toast({
          title: "Erro",
          description: "Não foi possível carregar o áudio",
          variant: "destructive",
        });
        setIsLoading(false);
      });

      audioRef.current.addEventListener('ended', () => {
        setIsPlaying(false);
        setProgress(0);
      });
    }
  }, [toast]);

  const togglePlayback = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(error => {
            console.error("Error playing audio:", error);
            toast({
              title: "Erro",
              description: "Não foi possível reproduzir o áudio",
              variant: "destructive",
            });
          });
        }
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleProfileClick = () => {
    if (message.profile?.user_id) {
      navigate(`/perfil/${message.profile.user_id}`);
    }
  };

  const updateProgress = () => {
    if (audioRef.current) {
      const value = (audioRef.current.currentTime / audioRef.current.duration) * 100;
      setProgress(value);
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      className="flex items-center space-x-4 cursor-pointer" 
      onClick={handleProfileClick}
    >
      <Button
        variant="ghost"
        size="icon"
        onClick={togglePlayback}
        className="text-current hover:text-primary"
        disabled={isLoading}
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
        src={message.content}
        onTimeUpdate={updateProgress}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}