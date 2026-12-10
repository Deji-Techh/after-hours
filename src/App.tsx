import React from 'react';
import { HashRouter, Route, Routes } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ErrorBoundary from './components/ErrorBoundary';
import Layout from './components/Layout';
import Radar from './pages/Radar';
import Asset from './pages/Asset';
import Agent from './pages/Agent';
import Method from './pages/Method';
import NotFound from './pages/NotFound';
import { WalletProvider } from './lib/wallet';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
  },
});

export default function App() {
  React.useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <WalletProvider>
          <HashRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<Radar />} />
                <Route path="asset/:id" element={<Asset />} />
                <Route path="agent" element={<Agent />} />
                <Route path="method" element={<Method />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </HashRouter>
        </WalletProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
