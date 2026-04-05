import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarDays, Grid2x2, List, RefreshCw, Sparkles, TrendingUp } from 'lucide-react';
import FilterBar from '@/components/FilterBar';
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
import { fetchAllWeeks, fetchCategories, fetchVideos, importWeeklyVideos, updateVideoStatus } from '@/features/videos/videoApi';

const Index = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersCollapsed, setFiltersCollapsed] = useState(false);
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
      toast.success(
        `第${result.week.number}期导入完成：新增 ${result.imported}，更新 ${result.updated}，共 ${result.total}`
      );
    },
    onError: (error) => {
      toast.error(error.message || '导入失败');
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

  const resetFilters = () => {
    setSearchParams(
      writeFiltersToSearchParams(searchParams, {
        page: 0,
        size: filters.size || DEFAULT_PAGE_SIZE,
        category: '',
        weekId: '',
        watched: undefined,
        notInterested: undefined,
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
  const selectedCategoryLabel = filters.category || '全部分类';
  const selectedWeekLabel = filters.weekId ? `第${filters.weekId}期` : '全部期数';
  const currentSelection = [
    filters.category ? `分区 · ${selectedCategoryLabel}` : null,
    filters.weekId ? `期数 · ${selectedWeekLabel}` : null,
    typeof filters.watched === 'boolean' ? `观看 · ${filters.watched ? '已观看' : '未观看'}` : null,
    typeof filters.notInterested === 'boolean' ? `兴趣 · ${filters.notInterested ? '不感兴趣' : '感兴趣'}` : null,
  ].filter(Boolean);

  return (
    <motion.div
      className="mx-auto space-y-6 px-4 py-6 sm:px-6 sm:py-8"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <motion.section
        className="overflow-hidden rounded-[30px] border border-white/70 bg-[linear-gradient(90deg,#f9759c_0%,#748dc9_52%,#0ea5e9_100%)] px-6 py-8 text-white shadow-[0_28px_70px_rgba(79,70,229,0.18)] sm:px-9"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04, duration: 0.22 }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-3">
              <span className="text-5xl">🎬</span>
              <div>
                <h1 className="text-3xl font-black tracking-tight sm:text-5xl">视频管理系统</h1>
                <p className="mt-3 max-w-2xl text-base text-white/90 sm:text-xl">发现和管理你的视频内容</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-lg font-bold">
            <span className="inline-flex items-center gap-2">
              <TrendingUp className="h-6 w-6" />
              热门
            </span>
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="h-6 w-6" />
              最新
            </span>
          </div>
        </div>
      </motion.section>

      <FilterBar
        filters={filters}
        onFilterChange={applyFilterChange}
        weeks={weeksQuery.data}
        categories={categoriesQuery.data}
        disabled={markMutation.isPending || importMutation.isPending}
        collapsed={filtersCollapsed}
        onToggleCollapse={() => setFiltersCollapsed((value) => !value)}
      />

      <motion.section
        className="rounded-[28px] border border-white/70 bg-white/75 p-5 shadow-[0_22px_52px_rgba(148,163,184,0.14)] backdrop-blur-xl"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.24 }}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 text-lg font-bold text-[#ff6f96]">
            <Sparkles className="h-5 w-5 text-[#f5b700]" />
            <span>当前筛选：</span>
            <span className="text-[#0ea5e9]">{currentSelection.length ? currentSelection.join(' / ') : '🌈 全部视频'}</span>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center justify-center gap-2 self-start rounded-full bg-white px-5 py-3 text-base font-semibold text-[#0ea5e9] shadow-[0_12px_30px_rgba(148,163,184,0.16)] transition hover:-translate-y-0.5"
          >
            <RefreshCw className="h-5 w-5" />
            刷新
          </button>
        </div>
      </motion.section>

      <motion.section
        className="rounded-[30px] border border-white/70 bg-white/80 p-5 shadow-[0_26px_64px_rgba(148,163,184,0.16)] backdrop-blur-xl sm:p-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.26 }}
      >
        <div className="mb-6 flex flex-col gap-4 border-b border-[#eef2f7] pb-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-center gap-4">
            <span className="rounded-2xl bg-[#ff6f96] px-5 py-3 text-xl font-black text-white">视频列表</span>
            <span className="text-4xl font-black tracking-tight text-[#334155]">({total})</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-2xl bg-[#f5f7fb] p-1">
              <button type="button" className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#64748b] shadow-sm">
                <Grid2x2 className="h-5 w-5" />
              </button>
              <button type="button" className="flex h-12 w-12 items-center justify-center rounded-xl text-[#64748b]">
                <List className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#d9e2ef] bg-white px-4 py-3 text-lg font-semibold text-[#334155] shadow-[0_8px_22px_rgba(148,163,184,0.08)]">
              🎯 {selectedCategoryLabel}
            </div>
            <div className="rounded-2xl border border-[#d9e2ef] bg-white px-4 py-3 text-lg font-semibold text-[#334155] shadow-[0_8px_22px_rgba(148,163,184,0.08)]">
              📅 {selectedWeekLabel}
            </div>
            <div className="ml-0 xl:ml-2">
              <WeeklyImportPanel onImport={(rawText) => importMutation.mutate(rawText)} isImporting={importMutation.isPending} />
            </div>
          </div>
        </div>

        {videos.length === 0 ? (
          <EmptyState title="暂无视频数据" description="试试放宽筛选条件，或者切换到分类页和每周页浏览。" />
        ) : (
          <>
            <motion.div
              className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: 0.04,
                  },
                },
              }}
            >
              {videos.map((video, index) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onStatusUpdate={(videoId, status) => markMutation.mutate({ videoId, status })}
                  index={index}
                />
              ))}
            </motion.div>

            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 border-t border-[#eef2f7] pt-5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => handlePageChange(filters.page - 1)}
                disabled={filters.page === 0}
                className="rounded-full bg-[#ff6f96] px-6 py-3 text-white transition hover:bg-[#ff5d8f] disabled:cursor-not-allowed disabled:bg-[#d3d3d3]"
              >
                上一页
              </button>
              <div className="rounded-full bg-[#f5f7fb] px-5 py-3 text-sm font-semibold text-[#64748b]">
                第 {filters.page + 1} / {totalPages} 页
              </div>
              <button
                type="button"
                onClick={() => handlePageChange(filters.page + 1)}
                disabled={filters.page >= totalPages - 1}
                className="rounded-full bg-[#ff6f96] px-6 py-3 text-white transition hover:bg-[#ff5d8f] disabled:cursor-not-allowed disabled:bg-[#d3d3d3]"
              >
                下一页
              </button>
            </div>
          </>
        )}
      </motion.section>
    </motion.div>
  );
};

export default Index;
