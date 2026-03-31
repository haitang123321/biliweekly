import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { useSearchParams } from 'react-router-dom';
import FilterBar from '@/components/FilterBar';
import VideoCard from '@/components/VideoCard';
import VideoCardDensityShowcase from '@/components/VideoCardDensityShowcase';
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
  const showcaseVideo = videos[0];

  return (
    <motion.div
      className="mx-auto space-y-6 px-4 py-5 sm:px-6 sm:py-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
    >
      <motion.div
        className="rounded-[24px] border border-[#e5e5e5] bg-white px-5 py-5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04, duration: 0.22 }}
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="inline-flex items-center rounded-full bg-[#ff0000] px-3 py-1 text-xs font-semibold text-white">
              推荐流
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0f0f0f] sm:text-4xl">首页推荐</h1>
            <p className="mt-2 max-w-2xl text-sm text-[#606060] sm:text-base">
              改成更接近 YouTube 的内容流布局，重点是刷卡效率、信息密度和视频优先级。
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:w-auto">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#f8f8f8] px-4 py-3">
                <div className="text-xs text-[#606060]">当前结果</div>
                <div className="mt-1 text-2xl font-bold text-[#0f0f0f]">{total}</div>
              </div>
              <div className="rounded-2xl bg-[#f8f8f8] px-4 py-3">
                <div className="text-xs text-[#606060]">当前分页</div>
                <div className="mt-1 text-2xl font-bold text-[#0f0f0f]">
                  {filters.page + 1}/{totalPages}
                </div>
              </div>
            </div>

            <div className="flex justify-start lg:justify-end">
              <WeeklyImportPanel onImport={(rawText) => importMutation.mutate(rawText)} isImporting={importMutation.isPending} />
            </div>
          </div>
        </div>
      </motion.div>

      <FilterBar
        filters={filters}
        onFilterChange={applyFilterChange}
        weeks={weeksQuery.data}
        categories={categoriesQuery.data}
        disabled={markMutation.isPending || importMutation.isPending}
      />

      <VideoCardDensityShowcase video={showcaseVideo} />

      <motion.div
        className="rounded-[24px] border border-[#e5e5e5] bg-white p-4 md:p-5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.24 }}
      >
        <div className="mb-5 flex flex-col gap-3 border-b border-[#f0f0f0] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#0f0f0f] sm:text-xl">为你整理的视频</h2>
            <p className="mt-1 text-sm text-[#606060]">按缩略图优先展示，状态操作保留在列表内。</p>
          </div>
          <span className="w-fit rounded-full bg-[#f2f2f2] px-4 py-2 text-sm text-[#0f0f0f]">
            共 {total} 条
          </span>
        </div>

        {videos.length === 0 ? (
          <EmptyState title="暂无视频数据" description="试试放宽筛选条件，或者切换到分类页和每周页浏览。" />
        ) : (
          <>
            <motion.div
              className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,340px),1fr))] gap-4 xl:gap-5"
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

            <div className="mt-8 flex flex-col items-stretch justify-center gap-2 border-t border-[#f0f0f0] pt-5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => handlePageChange(filters.page - 1)}
                disabled={filters.page === 0}
                className="rounded-full bg-[#0f0f0f] px-5 py-2 text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#d3d3d3]"
              >
                上一页
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(filters.page + 1)}
                disabled={filters.page >= totalPages - 1}
                className="rounded-full bg-[#0f0f0f] px-5 py-2 text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#d3d3d3]"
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
