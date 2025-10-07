import { useState, useEffect, useRef } from "react";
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
  audioStream?: MediaStream | null;
}

const MAX_RECORDING_TIME = 240; // 4 minutos em segundos

export function AudioRecorder({
  isRecording,
  isPaused,
  onPause,
  onResume,
  onCancel,
  onSend,
  audioStream,
}: AudioRecorderProps) {
  const [time, setTime] = useState(0);
  const [volumeLevels, setVolumeLevels] = useState<number[]>(new Array(40).fill(20));
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animationFrameRef = useRef<number | null>(null);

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
      setVolumeLevels(new Array(40).fill(20));
    }
  }, [isRecording]);

  // Configurar análise de volume do áudio
  useEffect(() => {
    if (isRecording && !isPaused && audioStream) {
      try {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        const source = audioContextRef.current.createMediaStreamSource(audioStream);
        
        analyserRef.current.fftSize = 256;
        analyserRef.current.smoothingTimeConstant = 0.8;
        source.connect(analyserRef.current);

        const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);

        const updateVolume = () => {
          if (analyserRef.current && !isPaused) {
            analyserRef.current.getByteFrequencyData(dataArray);
            
            // Calcular volume médio
            const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
            const normalizedVolume = (average / 255) * 100;
            
            // Gerar novos níveis baseados no volume real
            setVolumeLevels(prev => {
              const newLevels = [...prev];
              newLevels.shift();
              newLevels.push(Math.max(20, Math.min(100, normalizedVolume + Math.random() * 20)));
              return newLevels;
            });
          }
          animationFrameRef.current = requestAnimationFrame(updateVolume);
        };

        updateVolume();
      } catch (error) {
        console.error('Erro ao configurar análise de áudio:', error);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, [isRecording, isPaused, audioStream]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };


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
          
          {/* Waveform animado com volume real */}
          <div className="flex items-center space-x-1 flex-1 justify-center px-4 h-24">
            {volumeLevels.map((height, idx) => (
              <div
                key={idx}
                className={cn(
                  "w-1 rounded-full transition-all duration-75 ease-out",
                  isPaused ? "bg-gray-600" : "bg-primary"
                )}
                style={{
                  height: `${isPaused ? 20 : height}%`,
                  boxShadow: !isPaused ? `0 0 8px hsl(var(--primary) / 0.5)` : 'none',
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
