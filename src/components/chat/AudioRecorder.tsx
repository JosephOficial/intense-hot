import { useState, useEffect } from "react";
import { Trash2, Send, Pause, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AudioRecorderProps {
  isRecording: boolean;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onCancel: () => void;
  onSend: () => void;
}

const MAX_RECORDING_TIME = 240; // 4 minutos em segundos

export function AudioRecorder({
  isRecording,
  isPaused,
  onPause,
  onResume,
  onCancel,
  onSend,
}: AudioRecorderProps) {
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (isRecording && !isPaused) {
      const interval = setInterval(() => {
        setTime((prev) => {
          const newTime = prev + 1;
          // Parar automaticamente ao atingir 4 minutos
          if (newTime >= MAX_RECORDING_TIME) {
            onSend();
            return prev;
          }
          return newTime;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRecording, isPaused, onSend]);

  useEffect(() => {
    if (!isRecording) {
      setTime(0);
    }
  }, [isRecording]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Generate random heights for waveform bars
  const generateWaveform = () => {
    return Array.from({ length: 40 }, () => Math.random() * 100 + 20);
  };

  const [waveformHeights] = useState(generateWaveform());

  if (!isRecording) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-dark via-dark to-dark/95 border-t border-primary/20 p-4 z-50">
      <div className="flex flex-col space-y-4">
        {/* Timer e Waveform */}
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-white text-2xl font-mono font-bold">
              {formatTime(time)}
            </span>
            <span className="text-xs text-gray-400">
              máx: {formatTime(MAX_RECORDING_TIME)}
            </span>
          </div>
          
          {/* Waveform animado */}
          <div className="flex items-center space-x-1 flex-1 justify-center px-4">
            {waveformHeights.map((height, idx) => (
              <div
                key={idx}
                className={cn(
                  "w-1 bg-gray-400 rounded-full transition-all duration-300",
                  !isPaused && "animate-pulse"
                )}
                style={{
                  height: `${isPaused ? 20 : height}%`,
                  animationDelay: `${idx * 50}ms`,
                }}
              />
            ))}
          </div>

          <div className="w-12" />
        </div>

        {/* Botões de controle */}
        <div className="flex items-center justify-between px-4">
          {/* Cancelar (Lixeira) */}
          <Button
            onClick={onCancel}
            variant="ghost"
            size="icon"
            className="text-gray-400 hover:text-white hover:bg-white/10 h-12 w-12"
            aria-label="Cancelar gravação"
          >
            <Trash2 className="h-6 w-6" />
          </Button>

          {/* Pause/Resume (Centro - Vermelho) */}
          <Button
            onClick={isPaused ? onResume : onPause}
            className={cn(
              "h-16 w-16 rounded-full transition-all",
              "bg-primary hover:bg-primary-hover",
              "flex items-center justify-center"
            )}
            aria-label={isPaused ? "Retomar gravação" : "Pausar gravação"}
          >
            {isPaused ? (
              <Circle className="h-8 w-8 text-white fill-white" />
            ) : (
              <Pause className="h-8 w-8 text-white" />
            )}
          </Button>

          {/* Enviar (Verde) */}
          <Button
            onClick={onSend}
            className="h-12 w-12 rounded-full bg-primary hover:bg-primary-hover flex items-center justify-center"
            aria-label="Enviar áudio"
          >
            <Send className="h-6 w-6 text-white" />
          </Button>
        </div>
      </div>
    </div>
  );
}
