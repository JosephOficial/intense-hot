
import { Suspense, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface LazyPageLoaderProps {
  children: ReactNode;
}

export function LazyPageLoader({ children }: LazyPageLoaderProps) {
  return (
    <Suspense 
      fallback={
        <div className="flex h-screen items-center justify-center bg-dark">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
