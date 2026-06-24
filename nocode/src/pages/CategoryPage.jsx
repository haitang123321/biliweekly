import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import VideoCard from '@/components/VideoCard';
import EmptyState from '@/components/states/EmptyState';
import ErrorState from '@/components/states/ErrorState';
import LoadingState from '@/components/states/LoadingState';
import { fetchVideos, updateVideoStatus } from '@/features/videos/videoApi';
import { DEFAULT_PAGE_SIZE, normalizeCategoryFilter } from '@/features/videos/videoMappers';

const CategoryPage = () => {
  const { categoryName } = useParams();
  const decodedCategoryName = normalizeCategoryFilter(decodeURIComponent(categoryName || ''));
  const displayCategoryName = decodedCategoryName || '全部分区';
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const page = Math.max(0, Number(searchParams.get('page') ?? 0) || 0);

  const videosQuery = useQuery({
    queryKey: ['videos-by-category', displayCategoryName, page],
    queryFn: () => fetchVideos({ category: decodedCategoryName, page, size: DEFAULT_PAGE_SIZE }),
  });

  const markMutation = useMutation({
    mutationFn: ({ videoId, status }) => updateVideoStatus(videoId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-category'] });
      toast.success('视频状态已更新');
    },
    onError: (error) => {
      toast.error(error.message || '更新状态失败');
    },
  });

  if (videosQuery.isLoading) {
    return <LoadingState />;
  }

  if (videosQuery.isError) {
    return <ErrorState message={videosQuery.error.message} onRetry={() => videosQuery.refetch()} />;
  }

  const videos = videosQuery.data.data;
  const total = videosQuery.data.total;
  const totalPages = Math.max(1, Math.ceil(total / DEFAULT_PAGE_SIZE));

  const handlePageChange = (nextPage) => {
    const nextSearchParams = new URLSearchParams(searchParams);
    nextSearchParams.set('page', String(nextPage));
    setSearchParams(nextSearchParams);
  };

  return (
    <motion.div
      className="mx-auto space-y-6 px-4 py-5 sm:px-6 sm:py-6"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <motion.div
        className="flex flex-col gap-4 rounded-[24px] border border-[#e5e5e5] bg-white px-5 py-5 md:flex-row md:items-center md:justify-between"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04, duration: 0.22 }}
      >
        <div className="space-y-3">
          <Link
            to={decodedCategoryName ? `/?category=${encodeURIComponent(decodedCategoryName)}` : '/'}
            className="inline-flex items-center rounded-full bg-[#f2f2f2] px-4 py-2 text-sm font-medium text-[#0f0f0f] transition-colors hover:bg-[#e5e5e5]"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            返回首页筛选
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#0f0f0f] md:text-4xl">{displayCategoryName} 分类</h1>
            <p className="mt-2 text-[#606060]">
              {decodedCategoryName ? '分类页改成同一套推荐流视觉，浏览和筛选更统一。' : '当前展示全部分区内容，方便统一浏览和继续细分筛选。'}
            </p>
          </div>
        </div>
        <div className="w-full rounded-2xl bg-[#f8f8f8] px-5 py-4 md:w-auto">
          <div className="text-sm text-[#606060]">分类视频数</div>
          <div className="mt-1 text-3xl font-bold text-[#0f0f0f]">{total}</div>
        </div>
      </motion.div>

      <motion.div
        className="rounded-[24px] border border-[#e5e5e5] bg-white p-4 md:p-5"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.24 }}
      >
        {videos.length === 0 ? (
          <EmptyState title="该分类下暂无视频" description="当前分类没有匹配到任何视频数据。" />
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
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 0}
                className="rounded-full bg-[#0f0f0f] px-5 py-2 text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#d3d3d3]"
              >
                上一页
              </button>
              <span className="self-center rounded-full bg-[#f2f2f2] px-4 py-2 text-sm text-[#0f0f0f]">
                第 {page + 1} / {totalPages} 页
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page + 1 >= totalPages}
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

export default CategoryPage;
