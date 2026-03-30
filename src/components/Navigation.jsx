import { Link, useLocation } from 'react-router-dom';
import { BarChart3, Calendar, ChevronRight, Home, Menu, Shapes } from 'lucide-react';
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
    <nav className="sticky top-0 z-40 border-b border-white/60 bg-white/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="min-w-0">
          <Link to="/" className="block">
            <div className="text-base font-black tracking-tight text-slate-900 sm:text-lg">视频管理系统</div>
            <div className="hidden text-xs text-slate-500 sm:block">桌面和手机统一入口</div>
          </Link>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-white/80 text-slate-600 shadow-sm hover:bg-slate-100 hover:text-slate-900'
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
              className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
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
              className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-white md:hidden"
              aria-label="打开导航菜单"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>

          <SheetContent side="right" className="w-[85vw] max-w-sm border-l border-slate-200 bg-white/95 px-5">
            <SheetHeader className="mt-6 text-left">
              <SheetTitle>页面导航</SheetTitle>
              <SheetDescription>手机端使用抽屉菜单切换首页、统计页和当前上下文页面。</SheetDescription>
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
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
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
                  className="flex items-center justify-between rounded-2xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700"
                >
                  <span className="flex items-center gap-3">
                    <currentContext.icon className="h-4 w-4" />
                    {currentContext.label}
                  </span>
                  <span className="text-xs text-blue-500">{currentContext.helper}</span>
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
