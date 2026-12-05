'use client';

// Client-only context wrapper. QueryClient is created once at module load.

import { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

export function Providers({ children }) {
  useEffect(() => {
    const onPrompt = e => { e.preventDefault(); window.__installPrompt = e; window.dispatchEvent(new Event('edubridge-install')); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    if (process.env.NODE_ENV === 'production' && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => window.removeEventListener('beforeinstallprompt', onPrompt);
  }, []);
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
