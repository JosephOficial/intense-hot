import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./components/auth/AuthProvider";
import { ProtectedRoutes } from "./components/routing/ProtectedRoutes";
import { ThemeProvider } from "./components/theme/theme-provider";
import { FloatingPlayButton } from "./components/chat/FloatingPlayButton";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { InstallAppPromo } from "./components/common/InstallAppPromo";
import { NetworkStatus } from "./components/common/NetworkStatus";
import { memo, useMemo } from "react";
import { CACHE_CONFIG, API_CONFIG } from "./lib/constants";

const App = memo(function App() {
  // Memoize QueryClient to prevent recreation on every render
  const queryClient = useMemo(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: CACHE_CONFIG.STALE_TIME,
        gcTime: CACHE_CONFIG.GC_TIME,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        retry: (failureCount, error: any) => {
          // Don't retry on 404s or auth errors
          if (error?.status === 404 || error?.status === 401) return false;
          return failureCount < API_CONFIG.RETRY_ATTEMPTS;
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
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter>
                <NetworkStatus />
                <ProtectedRoutes />
                <FloatingPlayButton />
                <InstallAppPromo />
              </BrowserRouter>
            </TooltipProvider>
          </AuthProvider>
        </ThemeProvider>
        {/* React Query DevTools - apenas em desenvolvimento */}
        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </ErrorBoundary>
  );
});

export default App;
