import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EventAudioPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => () => audioRef.current?.pause(), []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) await audio.play(); else audio.pause();
  };

  return (
    <div className="flex items-center gap-3 rounded-md bg-secondary p-3">
      <audio ref={audioRef} src={src} preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onTimeUpdate={(event) => {
        const audio = event.currentTarget;
        setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
      }} />
      <Button size="icon" onClick={toggle} className="h-10 w-10 shrink-0 rounded-full" aria-label={playing ? "Pausar recado" : "Ouvir recado"}>
        {playing ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
      </Button>
      <div className="min-w-0 flex-1">
        <div className="mb-1.5 flex items-center gap-2 text-sm font-medium"><Volume2 className="h-4 w-4 text-primary" /> Recado em áudio</div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-[width]" style={{ width: `${progress}%` }} /></div>
      </div>
    </div>
  );
}
