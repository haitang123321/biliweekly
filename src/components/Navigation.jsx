import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Calendar, ChevronRight, Home, Menu, PlaySquare, Shapes } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';

const Navigation = () => {
  const location = useLocation();

  const navItems = [
    { path: '/', label: '首页', icon: Home },
    { path: '/statistics', label: '统计', icon: BarChart3 },
  ];

  const getCurrentContext = () => {
    if (location.pathname.startsWith('/category/')) {
      const categoryName = decodeURIComponent(location.pathname.replace('/category/', ''));
      return {
        path: location.pathname,
        label: categoryName || '分类页',
        helper: '当前分类',
        icon: Shapes,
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
    <nav className="sticky top-0 z-40 border-b border-[#e5e5e5] bg-white">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[#ff0000] text-white">
              <PlaySquare className="h-4 w-4 fill-current" />
            </div>
            <div className="min-w-0">
              <div className="text-base font-bold tracking-tight text-[#0f0f0f] sm:text-lg">VideoTube</div>
            </div>
          </Link>
        </div>

        <div className="hidden flex-1 justify-center px-6 lg:flex">
          <div className="flex w-full max-w-xl items-center rounded-full border border-[#d3d3d3] bg-white shadow-sm">
            <div className="min-w-0 flex-1 px-4 text-sm text-[#606060]">搜索视频、分类、期数</div>
            <div className="border-l border-[#e5e5e5] bg-[#f8f8f8] px-5 py-2 text-sm text-[#0f0f0f]">搜索</div>
          </div>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'yt-chip-active'
                    : 'yt-chip'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {currentContext ? (
            <Link
              to={currentContext.path}
              className="inline-flex items-center gap-2 rounded-full border border-[#e5e5e5] bg-[#f8f8f8] px-4 py-2 text-sm font-medium text-[#0f0f0f]"
            >
              <currentContext.icon className="h-4 w-4" />
              <span>{currentContext.helper}</span>
              <ChevronRight className="h-4 w-4" />
              <span className="max-w-[180px] truncate">{currentContext.label}</span>
            </Link>
          ) : null}
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#f2f2f2] text-[#0f0f0f] md:hidden"
              aria-label="打开导航菜单"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>

          <SheetContent side="right" className="w-[85vw] max-w-sm border-l border-[#e5e5e5] bg-white px-5">
            <SheetHeader className="mt-6 text-left">
              <SheetTitle>页面导航</SheetTitle>
              <SheetDescription>切换首页、统计页和当前上下文页面。</SheetDescription>
            </SheetHeader>

            <div className="mt-8 space-y-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#0f0f0f] text-white'
                        : 'bg-[#f8f8f8] text-[#0f0f0f] hover:bg-[#ececec]'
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
                  className="flex items-center justify-between rounded-2xl border border-[#e5e5e5] bg-[#f8f8f8] px-4 py-3 text-sm font-medium text-[#0f0f0f]"
                >
                  <span className="flex items-center gap-3">
                    <currentContext.icon className="h-4 w-4" />
                    {currentContext.label}
                  </span>
                  <span className="text-xs text-[#606060]">{currentContext.helper}</span>
                </Link>
              ) : null}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
};

export default Navigation;
