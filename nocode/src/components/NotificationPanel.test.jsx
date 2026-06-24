import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import NotificationPanel from './NotificationPanel';

vi.mock('@/components/ui/sheet', () => ({
  Sheet: ({ children }) => <div>{children}</div>,
  SheetTrigger: ({ children }) => <div>{children}</div>,
  SheetContent: ({ children }) => <div>{children}</div>,
  SheetHeader: ({ children }) => <div>{children}</div>,
  SheetTitle: ({ children }) => <div>{children}</div>,
  SheetDescription: ({ children }) => <div>{children}</div>,
}));

vi.mock('@/features/videos/videoApi', () => ({
  fetchNotifications: vi.fn(),
  fetchNotificationUnreadCount: vi.fn(),
  markAllNotificationsRead: vi.fn(),
  markNotificationRead: vi.fn(),
}));

const {
  fetchNotifications,
  fetchNotificationUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} = await import('@/features/videos/videoApi');

const renderPanel = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <NotificationPanel />
    </QueryClientProvider>
  );
};

describe('NotificationPanel', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('shows an empty state when no notifications exist', async () => {
    fetchNotificationUnreadCount.mockResolvedValue(0);
    fetchNotifications.mockResolvedValue({ data: [], total: 0 });

    renderPanel();

    expect(await screen.findByText('暂无消息')).toBeInTheDocument();
    expect(screen.queryByText('99+')).not.toBeInTheDocument();
  });

  it('shows unread count and marks a single notification as read', async () => {
    fetchNotificationUnreadCount.mockResolvedValue(2);
    fetchNotifications.mockResolvedValue({
      data: [{ id: 1, title: '第 365 期每周必看已更新', content: '导入完成', isRead: false, createdAt: '2026-06-24T12:00:00' }],
      total: 1,
    });
    markNotificationRead.mockResolvedValue({});

    renderPanel();

    expect(await screen.findByText('第 365 期每周必看已更新')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();

    fireEvent.click(screen.getByText('第 365 期每周必看已更新'));

    await waitFor(() => expect(markNotificationRead).toHaveBeenCalledWith(1));
  });

  it('marks all notifications as read from the action button', async () => {
    fetchNotificationUnreadCount.mockResolvedValue(1);
    fetchNotifications.mockResolvedValue({
      data: [{ id: 1, title: '第 365 期每周必看已更新', content: '导入完成', isRead: false, createdAt: '2026-06-24T12:00:00' }],
      total: 1,
    });
    markAllNotificationsRead.mockResolvedValue({});

    renderPanel();

    await screen.findByText('第 365 期每周必看已更新');
    fireEvent.click(screen.getByRole('button', { name: /全部已读/i }));

    await waitFor(() => expect(markAllNotificationsRead).toHaveBeenCalled());
  });
});
