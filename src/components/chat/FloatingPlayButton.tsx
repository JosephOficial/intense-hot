
import { useRef, useState } from "react";
import { Play, StopCircle } from "lucide-react";
import { useToast } from "../ui/use-toast";

// Novo link de stream fornecido pelo usuário
const AUDIO_URL = "https://hts01.brascast.com:9752/live"; // EletronicaMix (link atualizado)

export function FloatingPlayButton() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const { toast } = useToast();

  const toggleAudio = () => {
    if (!audioRef.current) {
      toast({
        title: "Erro",
        description: "O reprodutor de áudio não foi inicializado.",
        variant: "destructive",
      });
      return;
    }
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
      console.log("Áudio pausado");
    } else {
      audioRef.current.volume = 0.2;
      audioRef.current.play()
        .then(() => {
          setPlaying(true);
          console.log("Música tocando");
        })
        .catch((e) => {
          setPlaying(false);
          console.error("Falha ao tentar tocar a música:", e);
          toast({
            title: "Falha ao tocar música",
            description: "O navegador pode ter bloqueado o autoplay ou a fonte do áudio não é suportada. Tente um link direto de áudio compatível.",
            variant: "destructive",
          });
        });
    }
  };

  return (
    <>
      <audio ref={audioRef} src={AUDIO_URL} loop />
      <button
        className={`
          fixed top-4 right-4 z-50 
          rounded-full bg-white/20 backdrop-blur-lg border border-white/30 shadow-2xl
          transition-all duration-200
          hover:bg-white/40 hover:shadow-[0_4px_30px_rgba(0,0,0,0.2)]
          active:scale-95
          flex items-center justify-center
        `}
        style={{ width: 56, height: 56 }}
        title={playing ? "Parar música" : "Tocar música"}
        onClick={toggleAudio}
      >
        {playing ? (
          <StopCircle size={28} className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)]" />
        ) : (
          <Play size={28} className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)]" />
        )}
      </button>
    </>
  );
}

/**
 * NOTA IMPORTANTE:
 * O player HTML5 só reproduz links diretos para streams MP3/AAC. Endereços de sites inteiros ou arquivos protegidos/CORS restrito NÃO vão funcionar.
 * Teste clicando no Play acima. Caso funcione com o novo link, e você tenha um link de stream da EletronicaMix, envie para eu trocar.
 */
