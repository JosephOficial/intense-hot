
import { useRef, useState } from "react";
import { Play, StopCircle } from "lucide-react";

const AUDIO_URL = "https://streaming04.mtlcast.com:7080/stream"; // Exemplo de stream compatível (ver nota abaixo)

export function FloatingPlayButton() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.volume = 0.2;
      audioRef.current.play().then(() => setPlaying(true)).catch((e) => {
        setPlaying(false);
        // Exibe erro silenciosamente se o navegador bloquear autoplay
      });
    }
  };

  return (
    <>
      <audio ref={audioRef} src={AUDIO_URL} loop />
      <button
        className="fixed top-4 right-4 z-50 rounded-full bg-primary p-3 shadow-lg hover:bg-primary/80 transition-colors"
        style={{ width: 48, height: 48 }}
        title={playing ? "Parar música" : "Tocar música"}
        onClick={toggleAudio}
      >
        {playing ? <StopCircle size={24} className="text-white" /> : <Play size={24} className="text-white" />}
      </button>
    </>
  );
}

/**
 * NOTA IMPORTANTE:
 * Caso haja restrição de CORS no áudio da https://www.eletronicamixbrasil.com.br,
 * alguns navegadores podem não permitir tocar o áudio diretamente. Se precisar de outro URL válido
 * de stream MP3/AAC aberto, substitua o valor de AUDIO_URL.
 */
