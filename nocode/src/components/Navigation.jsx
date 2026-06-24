import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight, Home, LayoutGrid, LineChart, Menu, Search, User, Video } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import NotificationPanel from '@/components/NotificationPanel';

const Navigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchText(params.get('q') || '');
  }, [location.search]);

  const submitSearch = () => {
    const params = new URLSearchParams(location.search);
    if (searchText.trim()) {
      params.set('q', searchText.trim());
    } else {
      params.delete('q');
    }
    params.set('page', '0');
    navigate({ pathname: '/', search: params.toString() });
  };

  const navItems = [
    { path: '/', label: '首页', icon: Home, match: (pathname) => pathname === '/' },
    { path: '/category', label: '分区', icon: LayoutGrid, match: (pathname) => pathname.startsWith('/category') },
    { path: '/week/1', label: '每周必看', icon: Calendar, match: (pathname) => pathname.startsWith('/week/') },
    { path: '/statistics', label: '数据中心', icon: LineChart, match: (pathname) => pathname === '/statistics' },
  ];

  const getCurrentContext = () => {
    if (location.pathname === '/category') {
      return {
        path: '/category',
        label: '全部分区',
        helper: '当前分区',
        icon: LayoutGrid,
      };
    }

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
    <nav className="sticky top-0 z-40 border-b border-[#f1f2f3] bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1580px] items-center justify-between gap-3 px-4 sm:h-20 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fb7299] text-base font-bold text-white shadow-[0_8px_20px_rgba(251,114,153,0.28)] sm:h-12 sm:w-12 sm:text-xl">
              B
            </div>
            <div className="min-w-0">
              <div className="text-[16px] font-bold tracking-tight text-[#18191c] sm:text-[20px]">视频管理系统</div>
              <div className="hidden text-xs text-[#9499a0] sm:block">移动版内容流</div>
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
            <input
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  submitSearch();
                }
              }}
              className="min-w-0 flex-1 bg-transparent px-4 text-[15px] text-[#334155] outline-none placeholder:text-[#a0a7b8]"
              placeholder="搜索视频、UP主、BVID 或推荐语"
            />
            <button type="button" onClick={submitSearch} className="rounded-full bg-[#0f172a] px-4 py-2 text-sm text-white">
              搜索
            </button>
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

          <NotificationPanel />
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f6f7f8] text-[#61666d] md:hidden"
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

      <div className="border-t border-[#f6f7f8] bg-white px-4 py-2 md:hidden">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.match(location.pathname);

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                  isActive ? 'bg-[#ffe8ef] text-[#fb7299]' : 'bg-[#f6f7f8] text-[#61666d]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
          <Link to={`/?q=${encodeURIComponent(searchText)}`} className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f6f7f8] px-3 py-1.5 text-xs font-medium text-[#61666d]">
            <Search className="h-3.5 w-3.5" />
            搜索
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
