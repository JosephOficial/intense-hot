import { useState } from 'react';
import { cn } from '@/lib/utils';

interface CoupleAvatarDisplayProps {
  primaryAvatar: string | null;
  partnerAvatar: string | null;
  primaryName: string;
  partnerName: string | null;
  className?: string;
}

export function CoupleAvatarDisplay({
  primaryAvatar,
  partnerAvatar,
  primaryName,
  partnerName,
  className
}: CoupleAvatarDisplayProps) {
  const [isSwapped, setIsSwapped] = useState(false);
  
  const handleSwap = () => setIsSwapped(!isSwapped);
  
  const mainAvatarSrc = isSwapped ? partnerAvatar : primaryAvatar;
  const smallAvatarSrc = isSwapped ? primaryAvatar : partnerAvatar;
  const mainAvatarAlt = isSwapped ? partnerName || '' : primaryName;
  const smallAvatarAlt = isSwapped ? primaryName : partnerName || '';
  
  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {/* Foto principal (fundo) */}
      <img 
        src={mainAvatarSrc || ''} 
        alt={mainAvatarAlt}
        className="absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out"
        loading="eager"
        onError={(e) => {
          const target = e.currentTarget;
          if (mainAvatarSrc && !mainAvatarSrc.includes('retry=1')) {
            try {
              const url = new URL(mainAvatarSrc);
              url.searchParams.set('retry', '1');
              target.src = url.toString();
            } catch {
              target.src = `${mainAvatarSrc}?retry=1`;
            }
          } else {
            target.style.display = 'none';
          }
        }}
      />
      
      {/* Gradiente de sobreposição */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
      
      {/* Foto menor (clicável) com efeito neon vermelho - quadrado e centralizado */}
      {partnerAvatar && (
        <div 
          onClick={handleSwap}
          className={cn(
            "absolute left-1/2 -translate-x-1/2",
            "w-28 h-28 sm:w-32 sm:h-32 md:w-40 md:h-40 lg:w-44 lg:h-44",
            "bottom-6 sm:bottom-8 md:bottom-10 lg:bottom-12",
            "rounded-xl overflow-hidden",
            "ring-4 ring-red-500/60",
            "shadow-[0_0_20px_rgba(239,68,68,0.7),0_0_40px_rgba(239,68,68,0.4)]",
            "hover:shadow-[0_0_30px_rgba(239,68,68,0.9),0_0_50px_rgba(239,68,68,0.6)]",
            "hover:ring-red-500/80",
            "hover:scale-105",
            "transition-all duration-300 ease-out",
            "cursor-pointer z-20",
            "backdrop-blur-sm"
          )}
          title={`Clique para alternar para ${smallAvatarAlt}`}
        >
          <img 
            src={smallAvatarSrc || ''} 
            alt={smallAvatarAlt}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={(e) => {
              const target = e.currentTarget;
              if (smallAvatarSrc && !smallAvatarSrc.includes('retry=1')) {
                try {
                  const url = new URL(smallAvatarSrc);
                  url.searchParams.set('retry', '1');
                  target.src = url.toString();
                } catch {
                  target.src = `${smallAvatarSrc}?retry=1`;
                }
              } else {
                target.style.display = 'none';
              }
            }}
          />
        </div>
      )}
    </div>
  );
}
