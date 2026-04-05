import { Link, useLocation } from 'react-router-dom';
import { Bell, Calendar, ChevronRight, Home, LayoutGrid, LineChart, Menu, Search, User, Video } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: '首页', icon: Home, match: (pathname) => pathname === '/' },
    { path: '/category/全部分区', label: '分区', icon: LayoutGrid, match: (pathname) => pathname.startsWith('/category/') },
    { path: '/week/1', label: '每周必看', icon: Calendar, match: (pathname) => pathname.startsWith('/week/') },
    { path: '/statistics', label: '数据中心', icon: LineChart, match: (pathname) => pathname === '/statistics' },
  ];

  const getCurrentContext = () => {
    if (location.pathname.startsWith('/category/')) {
      const categoryName = decodeURIComponent(location.pathname.replace('/category/', ''));
      return {
        path: location.pathname,
        label: categoryName || '分类页',
        helper: '当前分区',
        icon: LayoutGrid,
      };
    }

    if (location.pathname.startsWith('/week/')) {
      const weekId = decodeURIComponent(location.pathname.replace('/week/', ''));
      return {
        path: location.pathname,
        label: `第${weekId}期`,
        helper: '当前周页',
        icon: Calendar,
      };
    }

    return null;
  };

  const currentContext = getCurrentContext();

  return (
    <nav className="sticky top-0 z-40 border-b border-white/60 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-20 w-full max-w-[1580px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ff6f96] text-xl font-bold text-white shadow-[0_10px_30px_rgba(255,111,150,0.35)]">
              B
            </div>
            <div className="min-w-0">
              <div className="text-[18px] font-extrabold tracking-tight text-[#ff5d8f] sm:text-[20px]">视频管理系统</div>
            </div>
          </Link>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.match(location.pathname);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-[15px] font-semibold transition ${
                  isActive
                    ? 'bg-[#ff6f96] text-white shadow-[0_10px_24px_rgba(255,111,150,0.28)]'
                    : 'text-[#374151] hover:bg-[#f5f7fb]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="hidden min-w-0 flex-1 justify-center px-6 xl:flex">
          <div className="flex h-14 w-full max-w-[620px] items-center rounded-full border border-[#d9dde7] bg-[#f7f8fc] px-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65)]">
            <Search className="h-5 w-5 text-[#97a0b2]" />
            <div className="min-w-0 flex-1 px-4 text-[15px] text-[#a0a7b8]">搜索视频、UP主或者番剧</div>
          </div>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {currentContext ? (
            <Link
              to={currentContext.path}
              className="inline-flex items-center gap-2 rounded-full border border-[#e3e8f3] bg-white px-4 py-2 text-sm font-medium text-[#475569] shadow-[0_8px_20px_rgba(148,163,184,0.12)]"
            >
              <currentContext.icon className="h-4 w-4" />
              <span>{currentContext.helper}</span>
              <ChevronRight className="h-4 w-4" />
              <span className="max-w-[180px] truncate">{currentContext.label}</span>
            </Link>
          ) : null}

          <button type="button" className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#475569] shadow-[0_10px_24px_rgba(148,163,184,0.16)]">
            <Bell className="h-5 w-5" />
          </button>
          <button type="button" className="flex items-center gap-3 rounded-full bg-white px-4 py-3 text-sm font-semibold text-[#334155] shadow-[0_10px_24px_rgba(148,163,184,0.16)]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff1f5] text-[#ff6f96]">
              <User className="h-4 w-4" />
            </span>
            用户
          </button>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-[#334155] shadow-[0_8px_20px_rgba(148,163,184,0.16)] md:hidden"
              aria-label="打开导航菜单"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>

          <SheetContent side="right" className="w-[85vw] max-w-sm border-l border-[#eef2ff] bg-[#fbfcff] px-5">
            <SheetHeader className="mt-6 text-left">
              <SheetTitle>视频管理系统</SheetTitle>
              <SheetDescription>切换首页、分区、每周必看和数据中心。</SheetDescription>
            </SheetHeader>

            <div className="mt-8 space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.match(location.pathname);

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#ff6f96] text-white'
                        : 'bg-white text-[#334155] hover:bg-[#f3f6fc]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                );
              })}

              {currentContext ? (
                <Link
                  to={currentContext.path}
                  className="flex items-center justify-between rounded-2xl border border-[#e8edf7] bg-white px-4 py-3 text-sm font-medium text-[#334155]"
                >
                  <span className="flex items-center gap-3">
                    <currentContext.icon className="h-4 w-4" />
                    {currentContext.label}
                  </span>
                  <span className="text-xs text-[#64748b]">{currentContext.helper}</span>
                </Link>
              ) : null}
            </div>

            <div className="mt-6 rounded-3xl bg-white p-4 shadow-[0_18px_40px_rgba(148,163,184,0.16)]">
              <div className="flex items-center gap-3 text-[#334155]">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff1f5] text-[#ff6f96]">
                  <Video className="h-4 w-4" />
                </span>
                <div>
                  <div className="font-semibold">内容总览</div>
                  <div className="text-xs text-[#64748b]">快速进入视频管理首页</div>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
};

export default Navigation;
