import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, RefreshCw } from 'lucide-react';
import FilterBar from '@/components/FilterBar';
import DemoLabPanel from '@/components/DemoLabPanel';
import VideoCard from '@/components/VideoCard';
import WeeklyImportPanel from '@/components/WeeklyImportPanel';
import EmptyState from '@/components/states/EmptyState';
import ErrorState from '@/components/states/ErrorState';
import LoadingState from '@/components/states/LoadingState';
import {
  DEFAULT_PAGE_SIZE,
  readFiltersFromSearchParams,
  writeFiltersToSearchParams,
} from '@/features/videos/videoMappers';
import {
  fetchAllWeeks,
  fetchCategories,
  fetchVideos,
  importWeeklyVideos,
  recordVideoClickThrough,
  updateVideoStatus,
} from '@/features/videos/videoApi';

const Index = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const filters = readFiltersFromSearchParams(searchParams);

  const videosQuery = useQuery({
    queryKey: ['videos', filters],
    queryFn: () => fetchVideos(filters),
  });

  const weeksQuery = useQuery({
    queryKey: ['weeks', 'all'],
    queryFn: fetchAllWeeks,
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const markMutation = useMutation({
    mutationFn: ({ videoId, status }) => updateVideoStatus(videoId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos-all'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-category'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-week'] });
      toast.success('视频状态已更新');
    },
    onError: (error) => {
      toast.error(error.message || '更新状态失败');
    },
  });

  const importMutation = useMutation({
    mutationFn: importWeeklyVideos,
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos-all'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-category'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-week'] });
      queryClient.invalidateQueries({ queryKey: ['weeks'] });
      toast.success(`第${result.week.number}期导入完成：新增 ${result.imported}，更新 ${result.updated}，共 ${result.total}`);
    },
    onError: (error) => {
      toast.error(error.message || '导入失败');
    },
  });

  const clickThroughMutation = useMutation({
    mutationFn: recordVideoClickThrough,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos-all'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-category'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-week'] });
    },
  });

  const applyFilterChange = (nextValues) => {
    const nextFilters = {
      ...filters,
      ...nextValues,
      page: 0,
      size: filters.size || DEFAULT_PAGE_SIZE,
    };

    setSearchParams(writeFiltersToSearchParams(searchParams, nextFilters));
  };

  const handlePageChange = (nextPage) => {
    setSearchParams(
      writeFiltersToSearchParams(searchParams, {
        ...filters,
        page: nextPage,
        size: filters.size || DEFAULT_PAGE_SIZE,
      })
    );
  };

  const handleCategorySelect = (category) => {
    setSearchParams(
      writeFiltersToSearchParams(searchParams, {
        ...filters,
        category,
        page: 0,
        size: filters.size || DEFAULT_PAGE_SIZE,
      })
    );
  };

  if (videosQuery.isLoading || weeksQuery.isLoading || categoriesQuery.isLoading) {
    return <LoadingState />;
  }

  if (videosQuery.isError || weeksQuery.isError || categoriesQuery.isError) {
    const message = videosQuery.error?.message || weeksQuery.error?.message || categoriesQuery.error?.message || '页面数据加载失败。';
    return <ErrorState message={message} onRetry={() => window.location.reload()} />;
  }

  const videos = videosQuery.data.data;
  const total = videosQuery.data.total;
  const totalPages = Math.max(1, Math.ceil(total / filters.size));
  const weeks = weeksQuery.data;
  const currentWeek = weeks.find((week) => String(week.number) === String(filters.weekId || weeks[0]?.number)) || weeks[0];
  const updateDate = new Intl.DateTimeFormat('zh-CN', { month: '2-digit', day: '2-digit' })
    .format(new Date())
    .replace('/', '');

  return (
    <motion.div
      className="mx-auto max-w-[760px] px-3 py-4 sm:max-w-[1580px] sm:px-6 sm:py-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <section className="rounded-[18px] bg-white px-3 py-4 shadow-[0_2px_10px_rgba(0,0,0,0.04)] sm:px-5 sm:py-5">
        <div className="flex flex-col gap-4 border-b border-[#f1f2f3] pb-4 sm:pb-5 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full bg-[#f6f7f8] px-3 py-2 text-[18px] font-semibold leading-none text-[#18191c] sm:px-4 sm:text-[22px]"
              >
                <span>第{currentWeek?.number || '--'}期({updateDate}更新)</span>
                <ChevronDown className="h-4 w-4 text-[#61666d]" />
              </button>
            </div>
            <div className="mt-2 text-xs text-[#9499a0] sm:mt-3 sm:text-sm">每周五晚 18:00 更新</div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchParams(
                  writeFiltersToSearchParams(searchParams, {
                    page: 0,
                    size: filters.size || DEFAULT_PAGE_SIZE,
                    q: '',
                    category: '',
                    weekId: currentWeek?.number || '',
                    watched: undefined,
                    notInterested: undefined,
                  })
                );
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#f6f7f8] px-3 py-2 text-xs text-[#61666d] transition hover:bg-[#eceef1] sm:px-4 sm:text-sm"
            >
              <RefreshCw className="h-4 w-4" />
              重置筛选
            </button>

                  <WeeklyImportPanel onImport={(rawText) => importMutation.mutate(rawText)} isImporting={importMutation.isPending} />
          </div>
        </div>

        {filters.q ? (
          <div className="mt-4 rounded-2xl bg-[#f8fafc] px-4 py-3 text-sm text-[#475569]">
            当前搜索：<span className="font-semibold text-[#0f172a]">{filters.q}</span>
          </div>
        ) : null}

        <div className="mt-4 sm:mt-5">
          <FilterBar
            filters={filters}
            onFilterChange={applyFilterChange}
            weeks={weeks}
            categories={categoriesQuery.data}
            disabled={markMutation.isPending || importMutation.isPending}
            compact
          />
        </div>

        <div className="mt-5">
          <DemoLabPanel />
        </div>

        <div className="mt-5 sm:mt-6">
          {videos.length === 0 ? (
            <EmptyState title="暂无视频数据" description="试试切换期数、分类或者放宽筛选条件。" />
          ) : (
            <>
              <motion.div
                className="grid grid-cols-1 gap-y-6 sm:gap-x-4 sm:gap-y-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.03 } },
                }}
              >
                {videos.map((video, index) => (
                  <VideoCard
                    key={video.id}
                    video={video}
                    index={index}
                    onStatusUpdate={(videoId, status) => markMutation.mutate({ videoId, status })}
                    onCategorySelect={handleCategorySelect}
                    onVideoOpen={(item) => {
                      if (item?.id) {
                        clickThroughMutation.mutate(item.id);
                      }
                    }}
                  />
                ))}
              </motion.div>

              <div className="mt-8 flex flex-col items-center gap-4">
                <div className="text-xs text-[#9499a0] sm:text-sm">共 {total} 条内容，第 {filters.page + 1} / {totalPages} 页</div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <button
                    type="button"
                    onClick={() => handlePageChange(filters.page - 1)}
                    disabled={filters.page === 0}
                    className="rounded-full bg-[#f6f7f8] px-4 py-2 text-xs text-[#61666d] transition hover:bg-[#eceef1] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm"
                  >
                    上一页
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePageChange(filters.page + 1)}
                    disabled={filters.page >= totalPages - 1}
                    className="rounded-full bg-[#00aeec] px-4 py-2 text-xs text-white transition hover:bg-[#00a1d6] disabled:cursor-not-allowed disabled:bg-[#c9ccd1] sm:px-5 sm:text-sm"
                  >
                    下一页
                  </button>
                </div>
                <div className="text-xs text-[#9499a0] sm:text-sm">到底了</div>
              </div>
            </>
          )}
        </div>
      </section>
    </motion.div>
  );
};

export default Index;
