import { Suspense, lazy } from 'react';
import { Toaster } from '@/components/ui/sonner';
import LoadingState from '@/components/states/LoadingState';
import Navigation from '@/components/Navigation';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter, Route, Routes } from 'react-router-dom';

const IndexPage = lazy(() => import('./pages/Index.jsx'));
const StatisticsPage = lazy(() => import('./pages/StatisticsPage.jsx'));
const WeeklyPage = lazy(() => import('./pages/WeeklyPage.jsx'));
const CategoryPage = lazy(() => import('./pages/CategoryPage.jsx'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <HashRouter>
        <div className="min-h-screen">
          <Navigation />
          <main className="mx-auto w-full max-w-[1580px]">
            <Suspense fallback={<LoadingState label="页面加载中..." />}>
              <Routes>
                <Route path="/" element={<IndexPage />} />
                <Route path="/statistics" element={<StatisticsPage />} />
                <Route path="/week/:weekId" element={<WeeklyPage />} />
                <Route path="/category" element={<CategoryPage />} />
                <Route path="/category/:categoryName" element={<CategoryPage />} />
              </Routes>
            </Suspense>
          </main>
        </div>
      </HashRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
