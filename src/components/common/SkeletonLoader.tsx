import { memo } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface SkeletonLoaderProps {
  variant?: "card" | "list" | "profile" | "message";
  count?: number;
  className?: string;
}

export const SkeletonLoader = memo(function SkeletonLoader({ 
  variant = "card", 
  count = 3,
  className 
}: SkeletonLoaderProps) {
  
  const renderSkeleton = () => {
    switch (variant) {
      case "card":
        return (
          <div className={cn("space-y-4", className)}>
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border bg-card p-4">
                <div className="flex gap-4">
                  <Skeleton className="h-16 w-16 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      
      case "list":
        return (
          <div className={cn("space-y-3", className)}>
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        );
      
      case "profile":
        return (
          <div className={cn("space-y-6", className)}>
            <div className="flex flex-col items-center gap-4">
              <Skeleton className="h-32 w-32 rounded-full" />
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/6" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Skeleton className="h-24 rounded-lg" />
              <Skeleton className="h-24 rounded-lg" />
              <Skeleton className="h-24 rounded-lg" />
            </div>
          </div>
        );
      
      case "message":
        return (
          <div className={cn("space-y-4", className)}>
            {Array.from({ length: count }).map((_, i) => (
              <div key={i} className={cn("flex gap-3", i % 2 === 0 ? "justify-start" : "justify-end")}>
                {i % 2 === 0 && <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />}
                <div className={cn("space-y-2", i % 2 === 0 ? "items-start" : "items-end")}>
                  <Skeleton className="h-16 w-64 rounded-lg" />
                  <Skeleton className="h-3 w-24" />
                </div>
                {i % 2 !== 0 && <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />}
              </div>
            ))}
          </div>
        );
      
      default:
        return null;
    }
  };

  return renderSkeleton();
});
