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
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.addEventListener('loadeddata', () => {
        setIsLoading(false);
      });

      audioRef.current.addEventListener('error', (e) => {
        console.error('Audio loading error:', e);
        toast({
          title: "Erro",
          description: "Não foi possível carregar o áudio",
          variant: "destructive",
        });
        setIsLoading(false);
      });

      // Preload the audio
      audioRef.current.load();
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, [toast, message.content]);

  const togglePlayback = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation when clicking play/pause
    
    if (!audioRef.current || isLoading) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              setIsPlaying(true);
            })
            .catch(error => {
              console.error("Error playing audio:", error);
              toast({
                title: "Erro",
                description: "Não foi possível reproduzir o áudio",
                variant: "destructive",
              });
              setIsPlaying(false);
            });
        }
      }
    } catch (error) {
      console.error("Playback error:", error);
      toast({
        title: "Erro",
        description: "Erro ao reproduzir o áudio",
        variant: "destructive",
      });
      setIsPlaying(false);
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

  return (
    <div 
      className="flex items-center space-x-2 cursor-pointer" 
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

      <div className="w-32">
        <Progress value={progress} />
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