import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { fetchNotifications, fetchNotificationUnreadCount, markAllNotificationsRead, markNotificationRead } from '@/features/videos/videoApi';

const NotificationPanel = () => {
  const queryClient = useQueryClient();

  const unreadQuery = useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: fetchNotificationUnreadCount,
  });

  const notificationsQuery = useQuery({
    queryKey: ['notifications', 'list'],
    queryFn: () => fetchNotifications(0, 20),
  });

  const markReadMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  const unreadCount = unreadQuery.data ?? 0;
  const notifications = notificationsQuery.data?.data ?? [];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <button type="button" className="relative flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#475569] shadow-[0_10px_24px_rgba(148,163,184,0.16)]">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 ? (
            <span className="absolute right-1.5 top-1.5 min-w-[18px] rounded-full bg-[#fb7299] px-1.5 text-[10px] font-semibold leading-[18px] text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          ) : null}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[92vw] max-w-md overflow-y-auto border-l border-[#eef2ff] bg-[#fbfcff] px-5">
        <SheetHeader className="mt-5 text-left">
          <div className="flex items-center justify-between gap-3">
            <div>
              <SheetTitle>消息通知</SheetTitle>
              <SheetDescription>每周导入、未读提示和消息历史。</SheetDescription>
            </div>
            <button
              type="button"
              onClick={() => markAllReadMutation.mutate()}
              className="inline-flex items-center gap-1 rounded-full bg-[#f3f6fc] px-3 py-2 text-xs font-medium text-[#334155]"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              全部已读
            </button>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-3">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => !item.isRead && markReadMutation.mutate(item.id)}
              className={`w-full rounded-3xl border px-4 py-4 text-left transition ${
                item.isRead ? 'border-[#edf1f5] bg-white text-[#64748b]' : 'border-[#ffd8e4] bg-[#fff5f8] text-[#0f172a]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">{item.title}</div>
                <span className={`rounded-full px-2 py-1 text-[10px] ${item.isRead ? 'bg-[#f3f4f6]' : 'bg-[#fb7299] text-white'}`}>
                  {item.isRead ? '已读' : '未读'}
                </span>
              </div>
              <div className="mt-2 text-sm leading-6">{item.content}</div>
              <div className="mt-3 text-xs text-[#94a3b8]">{item.createdAt?.replace('T', ' ') ?? ''}</div>
            </button>
          ))}

          {notifications.length === 0 ? <div className="rounded-3xl bg-white p-6 text-sm text-[#64748b]">暂无消息</div> : null}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default NotificationPanel;
