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
      
      {/* Foto menor (clicável) com efeito neon vermelho */}
      {partnerAvatar && (
        <div 
          onClick={handleSwap}
          className={cn(
            "absolute left-1/2 -translate-x-1/2",
            "w-20 h-20 md:w-28 md:h-28 lg:w-32 lg:w-32",
            "bottom-4 md:bottom-6 lg:bottom-8",
            "rounded-full overflow-hidden",
            "ring-2 ring-red-500/50",
            "shadow-[0_0_15px_rgba(239,68,68,0.6)]",
            "hover:shadow-[0_0_25px_rgba(239,68,68,0.8)]",
            "hover:ring-red-500/70",
            "transition-all duration-300",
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
