import { memo } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface OptimizedAvatarProps {
  src?: string | null;
  alt?: string;
  fallback: string;
  className?: string;
  size?: number;
}

const convertAvatarToWebP = (src: string, size = 64): string => {
  if (!src || src.includes('.webp')) return src;
  
  if (src.startsWith('http')) {
    const url = new URL(src);
    url.searchParams.set('fm', 'webp');
    url.searchParams.set('q', '85');
    url.searchParams.set('w', size.toString());
    url.searchParams.set('h', size.toString());
    url.searchParams.set('fit', 'crop');
    url.searchParams.set('crop', 'face');
    return url.toString();
  }
  
  return src.replace(/\.(jpg|jpeg|png)$/i, '.webp');
};

export const OptimizedAvatar = memo(function OptimizedAvatar({
  src,
  alt,
  fallback,
  className,
  size = 64
}: OptimizedAvatarProps) {
  const optimizedSrc = src ? convertAvatarToWebP(src, size) : undefined;

  return (
    <Avatar className={cn(className)}>
      <AvatarImage 
        src={optimizedSrc} 
        alt={alt}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        style={{
          aspectRatio: '1/1',
          objectFit: 'cover'
        }}
      />
      <AvatarFallback>{fallback}</AvatarFallback>
    </Avatar>
  );
});