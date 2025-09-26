import { memo } from "react";

interface OptimizedLoaderProps {
  text?: string;
  className?: string;
}

export const OptimizedLoader = memo(function OptimizedLoader({ 
  text = "Carregando...", 
  className = "" 
}: OptimizedLoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center min-h-[200px] ${className}`}>
      <div className="relative">
        {/* Spinner otimizado com CSS puro */}
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        
        {/* Glow effect */}
        <div className="absolute inset-0 w-12 h-12 border-4 border-transparent border-t-primary/60 rounded-full animate-spin animate-pulse" />
      </div>
      
      <p className="mt-4 text-sm text-muted-foreground animate-pulse">
        {text}
      </p>
    </div>
  );
});