import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';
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

  return (
    <motion.div
      className="mx-auto space-y-6 px-4 py-5 sm:px-6 sm:py-6"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.4 }}
      >
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-white/70 px-4 py-1 text-xs font-medium text-blue-700 shadow-sm backdrop-blur sm:text-sm">
          本周趋势速览
        </div>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl md:text-5xl">视频管理系统</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base md:text-lg">
          首页只负责筛选列表，分类页和周页负责浏览聚合内容。
        </p>
      </motion.div>

      <WeeklyImportPanel onImport={(rawText) => importMutation.mutate(rawText)} isImporting={importMutation.isPending} />

      <FilterBar
        filters={filters}
        onFilterChange={applyFilterChange}
        weeks={weeksQuery.data}
        categories={categoriesQuery.data}
        disabled={markMutation.isPending || importMutation.isPending}
      />

      <motion.div
        className="glass-panel rounded-[28px] p-5 md:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.42 }}
      >
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-800 sm:text-xl">所有视频 (共 {total} 条)</h2>
          <span className="w-fit rounded-full bg-white/80 px-4 py-2 text-sm text-slate-600 shadow-sm">
            第 {filters.page + 1} / {totalPages} 页
          </span>
        </div>

        {videos.length === 0 ? (
          <EmptyState title="暂无视频数据" description="试试放宽筛选条件，或者切换到分类页和每周页浏览。" />
        ) : (
          <>
            <motion.div
              className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: 0.06,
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

            <div className="mt-6 flex flex-col items-stretch justify-center gap-2 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => handlePageChange(filters.page - 1)}
                disabled={filters.page === 0}
                className="interactive-lift rounded-full bg-slate-900 px-5 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                上一页
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(filters.page + 1)}
                disabled={filters.page >= totalPages - 1}
                className="interactive-lift rounded-full bg-slate-900 px-5 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                下一页
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};

export default Index;
