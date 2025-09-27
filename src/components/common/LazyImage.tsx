import { memo, useState } from "react";
import { cn } from "@/lib/utils";
import { OptimizedImage } from "@/components/optimized/OptimizedImage";

interface LazyImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholder?: string;
}

export const LazyImage = memo(function LazyImage({ 
  src, 
  alt, 
  className,
  placeholder = "https://via.placeholder.com/400x300?text=Loading..."
}: LazyImageProps) {
  return (
    <OptimizedImage 
      src={src}
      alt={alt}
      className={className}
      width={400}
      height={300}
      quality={80}
      placeholder={placeholder}
    />
  );
});