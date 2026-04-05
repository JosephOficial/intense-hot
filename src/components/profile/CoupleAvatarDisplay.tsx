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
  const backgroundAvatarSrc = primaryAvatar || partnerAvatar || '';
  const backgroundAvatarAlt = primaryAvatar ? primaryName : partnerName || primaryName;
  
  return (
    <div className={cn("relative w-full h-full overflow-hidden", className)}>
      {backgroundAvatarSrc ? (
        <img 
          src={backgroundAvatarSrc} 
          alt={backgroundAvatarAlt}
          className="absolute inset-0 w-full h-full object-cover transition-all duration-500 ease-in-out"
          loading="eager"
          onError={(e) => {
            const target = e.currentTarget;
            if (backgroundAvatarSrc && !backgroundAvatarSrc.includes('retry=1')) {
              try {
                const url = new URL(backgroundAvatarSrc);
                url.searchParams.set('retry', '1');
                target.src = url.toString();
              } catch {
                target.src = `${backgroundAvatarSrc}?retry=1`;
              }
            } else {
              target.style.display = 'none';
            }
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-muted to-background" />
      )}
      
      {/* Gradiente de sobreposição */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black/80" />
    </div>
  );
}
