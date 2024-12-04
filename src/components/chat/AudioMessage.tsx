import { useState, useRef, useEffect } from "react";
import { Play, Pause, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Message } from "./types";
import { useToast } from "../ui/use-toast";
import { useNavigate } from "react-router-dom";

export function AudioMessage({ message }: { message: Message }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (!message.content) {
      console.error('No audio URL provided');
      setError('No audio URL provided');
      setIsLoading(false);
      return;
    }

    console.log('Loading audio from URL:', message.content);

    if (audioRef.current) {
      // Reset audio element
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setProgress(0);
      setError(null);
      setIsLoading(true);

      // Set up event listeners
      const audio = audioRef.current;

      const handleCanPlay = () => {
        console.log('Audio can play');
        setIsLoading(false);
        setError(null);
      };

      const handleError = (e: Event) => {
        const audioError = (e.target as HTMLAudioElement).error;
        console.error('Audio loading error:', audioError);
        setError(audioError?.message || 'Error loading audio');
        setIsLoading(false);
        toast({
          title: "Erro",
          description: "Não foi possível carregar o áudio",
          variant: "destructive",
        });
      };

      audio.addEventListener('canplay', handleCanPlay);
      audio.addEventListener('error', handleError);

      // Set source and load
      audio.src = message.content;
      audio.load();

      return () => {
        audio.removeEventListener('canplay', handleCanPlay);
        audio.removeEventListener('error', handleError);
        audio.pause();
        audio.src = '';
      };
    }
  }, [message.content, toast]);

  const togglePlayback = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent navigation when clicking play/pause
    
    if (!audioRef.current || isLoading || error) return;

    try {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        console.log('Attempting to play audio');
        const playPromise = audioRef.current.play();
        
        if (playPromise !== undefined) {
          await playPromise;
          console.log('Audio playing successfully');
          setIsPlaying(true);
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
        disabled={isLoading || !!error}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : isPlaying ? (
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
        onTimeUpdate={updateProgress}
        onEnded={() => setIsPlaying(false)}
      />
    </div>
  );
}