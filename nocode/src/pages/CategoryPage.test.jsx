import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CategoryPage from './CategoryPage';

vi.mock('@/features/videos/videoApi', () => ({
  fetchVideos: vi.fn(),
  updateVideoStatus: vi.fn(),
}));

vi.mock('sonner', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const { fetchVideos } = await import('@/features/videos/videoApi');

const renderPage = (initialEntry) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/category" element={<CategoryPage />} />
          <Route path="/category/:categoryName" element={<CategoryPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe('CategoryPage', () => {
  beforeEach(() => {
    fetchVideos.mockResolvedValue({ data: [], total: 0 });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the unfiltered category view without passing sentinel category', async () => {
    renderPage('/category');

    await waitFor(() => expect(fetchVideos).toHaveBeenCalledWith({ category: '', page: 0, size: 50 }));
    expect(screen.getByText('全部分区 分类')).toBeInTheDocument();
  });

  it('normalizes sentinel category routes before querying videos', async () => {
    renderPage('/category/%E5%85%A8%E9%83%A8%E5%88%86%E5%8C%BA');

    await waitFor(() => expect(fetchVideos).toHaveBeenCalledWith({ category: '', page: 0, size: 50 }));
  });
});
