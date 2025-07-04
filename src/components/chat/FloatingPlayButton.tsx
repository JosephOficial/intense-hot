
import { useRef, useState, useEffect } from "react";
import { Play, StopCircle, Radio, Music, Guitar } from "lucide-react";
import { useToast } from "../ui/use-toast";

interface RadioStation {
  id: string;
  name: string;
  url: string;
  icon: typeof Radio;
}

const RADIO_STATIONS: RadioStation[] = [
  {
    id: "eletronica",
    name: "Radio Eletrônica",
    url: "https://hts01.brascast.com:9752/live",
    icon: Radio
  },
  {
    id: "rock",
    name: "Radio Rock",
    url: "https://streaming.rcs.revma.com/aw9uqyxy2tzuv", // Exemplo de URL Rock
    icon: Guitar
  },
  {
    id: "sertanejo",
    name: "Radio Sertanejo",
    url: "https://streaming.rcs.revma.com/k9v73p0mztzuv", // Exemplo de URL Sertanejo
    icon: Music
  }
];

export function FloatingPlayButton() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [showRadioList, setShowRadioList] = useState(false);
  const [selectedRadio, setSelectedRadio] = useState<RadioStation>(RADIO_STATIONS[0]);
  const { toast } = useToast();

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.radio-dropdown')) {
        setShowRadioList(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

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
          console.log(`Tocando: ${selectedRadio.name}`);
        })
        .catch((e) => {
          setPlaying(false);
          console.error("Falha ao tentar tocar a música:", e);
          toast({
            title: "Falha ao tocar música",
            description: "O navegador pode ter bloqueado o autoplay ou a fonte do áudio não é suportada.",
            variant: "destructive",
          });
        });
    }
  };

  const handleRadioSelect = (radio: RadioStation) => {
    const wasPlaying = playing;
    
    // Parar áudio atual se estiver tocando
    if (playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
    }
    
    setSelectedRadio(radio);
    setShowRadioList(false);
    
    // Se estava tocando, iniciar a nova rádio
    if (wasPlaying && audioRef.current) {
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.src = radio.url;
          audioRef.current.load();
          audioRef.current.volume = 0.2;
          audioRef.current.play()
            .then(() => {
              setPlaying(true);
              console.log(`Tocando: ${radio.name}`);
            })
            .catch((e) => {
              console.error("Erro ao trocar rádio:", e);
              toast({
                title: "Erro ao trocar rádio",
                description: "Não foi possível tocar a rádio selecionada.",
                variant: "destructive",
              });
            });
        }
      }, 100);
    }
  };

  return (
    <div className="radio-dropdown">
      <audio ref={audioRef} src={selectedRadio.url} loop />
      
      {/* Botão principal */}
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
        title={`${playing ? "Parar" : "Tocar"} - ${selectedRadio.name}`}
        onClick={() => setShowRadioList(!showRadioList)}
      >
        {playing ? (
          <StopCircle size={28} className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)]" />
        ) : (
          <Play size={28} className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)]" />
        )}
      </button>

      {/* Lista de rádios */}
      {showRadioList && (
        <div 
          className={`
            fixed top-20 right-4 z-40
            min-w-48 rounded-lg bg-white/20 backdrop-blur-lg border border-white/30 shadow-2xl
            transition-all duration-300 animate-fade-in
            overflow-hidden
          `}
        >
          {RADIO_STATIONS.map((radio) => {
            const IconComponent = radio.icon;
            const isSelected = selectedRadio.id === radio.id;
            
            return (
              <button
                key={radio.id}
                onClick={() => handleRadioSelect(radio)}
                className={`
                  w-full px-4 py-3 text-left text-white
                  flex items-center gap-3
                  transition-all duration-200
                  hover:bg-white/30
                  ${isSelected ? 'bg-white/20 border-l-2 border-white' : ''}
                  ${radio.id !== RADIO_STATIONS[RADIO_STATIONS.length - 1].id ? 'border-b border-white/20' : ''}
                `}
              >
                <IconComponent size={20} className="text-white/80" />
                <span className="text-sm font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.5)]">
                  {radio.name}
                </span>
                {isSelected && playing && (
                  <div className="ml-auto">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Botão de play/pause separado */}
      {showRadioList && (
        <button
          onClick={toggleAudio}
          className={`
            fixed top-4 right-20 z-50
            w-12 h-12 rounded-full bg-white/20 backdrop-blur-lg border border-white/30 shadow-xl
            transition-all duration-200
            hover:bg-white/40 hover:scale-105
            flex items-center justify-center
          `}
        >
          {playing ? (
            <StopCircle size={20} className="text-white" />
          ) : (
            <Play size={20} className="text-white" />
          )}
        </button>
      )}
    </div>
  );
}

/**
 * NOTA IMPORTANTE:
 * O player HTML5 só reproduz links diretos para streams MP3/AAC. Endereços de sites inteiros ou arquivos protegidos/CORS restrito NÃO vão funcionar.
 * Teste clicando no Play acima. Caso funcione com o novo link, e você tenha um link de stream da EletronicaMix, envie para eu trocar.
 */
