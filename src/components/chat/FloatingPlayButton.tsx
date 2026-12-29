import { useRef, useState, useEffect, memo } from "react";
import { Play, StopCircle, Radio, Music, Guitar, Move, X } from "lucide-react";
import { useLocation } from "react-router-dom";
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
    url: "https://radio.alloldieschannel.com/listen/all_oldies_channel/stream",
    icon: Guitar
  },
  {
    id: "sertanejo",
    name: "Radio Sertanejo",
    url: "https://sc4s.cdn.upx.com:8067/stream",
    icon: Music
  }
];

export const FloatingPlayButton = memo(function FloatingPlayButton() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [showRadioList, setShowRadioList] = useState(false);
  const [selectedRadio, setSelectedRadio] = useState<RadioStation>(RADIO_STATIONS[0]);
  const [isVisible, setIsVisible] = useState(() => {
    const saved = localStorage.getItem('radioVisible');
    return saved === null ? true : saved === 'true';
  });
  const { toast } = useToast();

  // Estados para arrastar
  const { pathname } = useLocation();
  const [savedPosition, setPosition] = useState(() => {
    const saved = localStorage.getItem('radioButtonPosition');
    return saved ? JSON.parse(saved) : { x: window.innerWidth - 68, y: window.innerHeight - 160 };
  });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Dentro de uma conversa o canto de baixo é das mensagens novas: o botão sobe.
  const inConversation = /^\/(chat\/.+|direct\/)/.test(pathname);
  // Na loja de pimentas ele fica no topo, longe do botão de comprar.
  const inPepperShop = pathname === "/pimentas";
  const position = (inConversation || inPepperShop) && savedPosition.y > window.innerHeight - 280
    ? { ...savedPosition, y: inPepperShop ? 14 : 96 }
    : savedPosition;

  // Salvar posição e visibilidade no localStorage
  useEffect(() => {
    localStorage.setItem('radioButtonPosition', JSON.stringify(savedPosition));
  }, [savedPosition]);

  useEffect(() => {
    localStorage.setItem('radioVisible', isVisible.toString());
  }, [isVisible]);

  // Escutar mudanças de visibilidade do toggle de configurações
  useEffect(() => {
    const handleVisibilityChange = (event: CustomEvent) => {
      setIsVisible(event.detail.visible);
    };

    window.addEventListener('radioVisibilityChanged', handleVisibilityChange as EventListener);
    return () => {
      window.removeEventListener('radioVisibilityChanged', handleVisibilityChange as EventListener);
    };
  }, []);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
    }
    setIsVisible(false);
  };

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

  // Handlers de drag
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return; // Apenas botão esquerdo
    setIsDragging(true);
    setDragStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y
    });
    e.preventDefault();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y
    });
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      
      const newX = Math.max(0, Math.min(e.clientX - dragStart.x, window.innerWidth - 56));
      const newY = Math.max(0, Math.min(e.clientY - dragStart.y, window.innerHeight - 56));
      
      setPosition({ x: newX, y: newY });
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      
      const touch = e.touches[0];
      const newX = Math.max(0, Math.min(touch.clientX - dragStart.x, window.innerWidth - 56));
      const newY = Math.max(0, Math.min(touch.clientY - dragStart.y, window.innerHeight - 56));
      
      setPosition({ x: newX, y: newY });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging, dragStart]);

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

  const handleButtonClick = (e: React.MouseEvent) => {
    // Se estava arrastando, não abrir o menu
    if (isDragging) {
      e.preventDefault();
      return;
    }
    setShowRadioList(!showRadioList);
  };

  // Calcular posição do dropdown baseado no botão
  const dropdownPosition = {
    x: position.x,
    y: position.y + 64
  };

  // Ajustar se sair da tela
  if (dropdownPosition.x + 192 > window.innerWidth) {
    dropdownPosition.x = window.innerWidth - 192 - 16;
  }
  if (dropdownPosition.y + 200 > window.innerHeight) {
    dropdownPosition.y = position.y - 200 - 8;
  }

  if (!isVisible) return null;

  return (
    <div className="radio-dropdown">
      <audio ref={audioRef} src={selectedRadio.url} loop />
      
      {/* Botão principal arrastável */}
      <button
        className={`
          fixed z-50 
          rounded-full bg-white/20 backdrop-blur-lg border border-white/30 shadow-2xl
          transition-all duration-200
          hover:bg-white/40 hover:shadow-[0_4px_30px_rgba(0,0,0,0.2)]
          ${isDragging ? 'scale-110 cursor-grabbing' : 'cursor-grab active:scale-95'}
          flex items-center justify-center
          group
        `}
        style={{ 
          width: 56, 
          height: 56,
          left: `${position.x}px`,
          top: `${position.y}px`,
          touchAction: 'none'
        }}
        title={`${playing ? "Parar" : "Tocar"} - ${selectedRadio.name}`}
        onClick={handleButtonClick}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        {playing ? (
          <StopCircle size={28} className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)]" />
        ) : (
          <Play size={28} className="text-white drop-shadow-[0_2px_8px_rgba(255,255,255,0.8)]" />
        )}
        
        {/* Botão X para fechar */}
        <div
          onClick={handleClose}
          className="absolute -top-1 -left-1 bg-destructive/90 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive z-10 cursor-pointer"
          title="Fechar rádio"
        >
          <X size={12} className="text-white" />
        </div>
        
        {/* Ícone de arrastar */}
        <div className="absolute -bottom-1 -right-1 bg-primary/80 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Move size={12} className="text-white" />
        </div>
      </button>

      {/* Lista de rádios */}
      {showRadioList && (
        <div 
          className={`
            fixed z-40
            min-w-48 rounded-lg bg-white/20 backdrop-blur-lg border border-white/30 shadow-2xl
            transition-all duration-300 animate-fade-in
            overflow-hidden
          `}
          style={{
            left: `${dropdownPosition.x}px`,
            top: `${dropdownPosition.y}px`
          }}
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

      {/* Botão de play/pause dentro da lista */}
      {showRadioList && (
        <div 
          className="fixed z-50 flex items-center gap-2"
          style={{
            left: `${Math.max(0, position.x - 68)}px`,
            top: `${position.y + 4}px`
          }}
        >
          <button
            onClick={toggleAudio}
            className={`
              w-12 h-12 rounded-full backdrop-blur-lg border shadow-xl
              transition-all duration-200
              hover:scale-105 active:scale-95
              flex items-center justify-center
              ${playing 
                ? 'bg-red-500/90 border-red-400/50 hover:bg-red-600/90' 
                : 'bg-green-500/90 border-green-400/50 hover:bg-green-600/90'
              }
            `}
            title={playing ? "Parar rádio" : "Tocar rádio"}
          >
            {playing ? (
              <StopCircle size={24} className="text-white drop-shadow-lg" />
            ) : (
              <Play size={24} className="text-white drop-shadow-lg ml-0.5" />
            )}
          </button>
        </div>
      )}
    </div>
  );
});

/**
 * NOTA IMPORTANTE:
 * O player HTML5 só reproduz links diretos para streams MP3/AAC. Endereços de sites inteiros ou arquivos protegidos/CORS restrito NÃO vão funcionar.
 * Teste clicando no Play acima. Caso funcione com o novo link, e você tenha um link de stream da EletronicaMix, envie para eu trocar.
 */
