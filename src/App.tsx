import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./components/auth/AuthProvider";
import { ProtectedRoutes } from "./components/routing/ProtectedRoutes";
import { ThemeProvider } from "./components/theme/theme-provider";
import { FloatingPlayButton } from "./components/chat/FloatingPlayButton";
import { MSNOverlayProvider } from "./components/chat/MSNEmoticons";
import { ErrorBoundary } from "./components/common/ErrorBoundary";
import { InstallAppPromo } from "./components/common/InstallAppPromo";
import { NetworkStatus } from "./components/common/NetworkStatus";
import { UserProfileProvider } from "./contexts/UserProfileContext";
import { memo, useMemo, lazy, Suspense } from "react";
import { CACHE_CONFIG, API_CONFIG } from "./lib/constants";

// Lazy load DevTools only in development
const ReactQueryDevtools = lazy(() =>
  import('@tanstack/react-query-devtools').then(mod => ({
    default: mod.ReactQueryDevtools
  }))
);

const App = memo(function App() {
  // Memoize QueryClient with optimized settings
  const queryClient = useMemo(() => new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: CACHE_CONFIG.STALE_TIME,
        gcTime: CACHE_CONFIG.GC_TIME,
        refetchOnWindowFocus: false, // Reduce unnecessary refetches
        refetchOnReconnect: true,
        retry: (failureCount, error: any) => {
          if (error?.status === 404 || error?.status === 401) return false;
          return failureCount < API_CONFIG.RETRY_ATTEMPTS;
        },
        // Optimize network mode
        networkMode: 'offlineFirst',
      },
      mutations: {
        retry: 1,
        networkMode: 'offlineFirst',
      },
    },
  }), []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider defaultTheme="dark" enableSystem>
          <AuthProvider>
            <UserProfileProvider>
              <TooltipProvider delayDuration={300}>
                <MSNOverlayProvider>
                  <Toaster />
                  <Sonner />
                  <BrowserRouter>
                    <NetworkStatus />
                    <ProtectedRoutes />
                    <FloatingPlayButton />
                    <InstallAppPromo />
                  </BrowserRouter>
                </MSNOverlayProvider>
              </TooltipProvider>
            </UserProfileProvider>
          </AuthProvider>
        </ThemeProvider>
        {/* DevTools only in development - lazy loaded */}
        {import.meta.env.DEV && (
          <Suspense fallback={null}>
            <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
          </Suspense>
        )}
      </QueryClientProvider>
    </ErrorBoundary>
  );
});

export default App;
