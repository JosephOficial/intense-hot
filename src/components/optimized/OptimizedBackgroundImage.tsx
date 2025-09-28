import { memo, useEffect, useState } from "react";

interface OptimizedBackgroundImageProps {
  src: string;
  className?: string;
  children?: React.ReactNode;
  overlay?: boolean;
  quality?: number;
}

const convertToWebP = (src: string, quality = 80): string => {
  if (src.includes('.webp')) return src;
  
  if (src.startsWith('http')) {
    const url = new URL(src);
    url.searchParams.set('fm', 'webp');
    url.searchParams.set('q', quality.toString());
    return url.toString();
  }
  
  return src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
};

export const OptimizedBackgroundImage = memo(function OptimizedBackgroundImage({
  src,
  className = "",
  children,
  overlay = true,
  quality = 80
}: OptimizedBackgroundImageProps) {
  const [optimizedSrc, setOptimizedSrc] = useState(convertToWebP(src, quality));
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setIsLoaded(true);
    img.onerror = () => {
      // Fallback to original if WebP fails
      if (optimizedSrc !== src) {
        setOptimizedSrc(src);
      }
    };
    img.src = optimizedSrc;
  }, [src, optimizedSrc]);

  const backgroundStyle = {
    backgroundImage: `url('${optimizedSrc}')`,
    backgroundSize: "cover",
    backgroundPosition: "center center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
    minHeight: "100vh",
    minWidth: "100vw"
  };

  return (
    <div 
      className={`relative ${className}`}
      style={backgroundStyle}
    >
      {overlay && (
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-black/30" />
      )}
      {!isLoaded && (
        <div className="absolute inset-0 bg-muted animate-pulse" />
      )}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
});