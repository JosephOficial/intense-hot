
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./components/auth/AuthProvider";
import { ProtectedRoutes } from "./components/routing/ProtectedRoutes";
import { ThemeProvider } from "./components/theme/theme-provider";
import { FloatingPlayButton } from "./components/chat/FloatingPlayButton";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { InstallAppPromo } from "./components/common/InstallAppPromo";
import { memo, useMemo } from "react";

const App = memo(function App() {
  // Memoize QueryClient to prevent recreation on every render
  const queryClient = useMemo(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60 * 1000, // 5 minutes
        gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: (failureCount, error: any) => {
          // Don't retry on 404s or auth errors
          if (error?.status === 404 || error?.status === 401) return false;
          return failureCount < 2;
        },
      },
      mutations: {
        retry: 1,
      },
    },
  }), []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="dark" enableSystem>
          <BrowserRouter>
            <AuthProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <ProtectedRoutes />
                <FloatingPlayButton />
                <InstallAppPromo />
              </TooltipProvider>
            </AuthProvider>
          </BrowserRouter>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
});

export default App;
