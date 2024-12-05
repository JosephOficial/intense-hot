import { ReactNode } from "react";

interface ChatBackgroundProps {
  backgroundImage: string;
  children: ReactNode;
}

export function ChatBackground({ backgroundImage, children }: ChatBackgroundProps) {
  return (
    <div className="flex flex-col h-[100dvh] bg-dark relative">
      <div 
        className="absolute inset-0 z-0 opacity-20"
        style={{ 
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      <div className="relative z-10 flex flex-col h-full">
        {children}
      </div>
    </div>
  );
}