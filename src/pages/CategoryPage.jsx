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
import { DEFAULT_PAGE_SIZE } from '@/features/videos/videoMappers';

const CategoryPage = () => {
  const { categoryName } = useParams();
  const decodedCategoryName = decodeURIComponent(categoryName || '');
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const page = Math.max(0, Number(searchParams.get('page') ?? 0) || 0);

  const videosQuery = useQuery({
    queryKey: ['videos-by-category', decodedCategoryName, page],
    queryFn: () => fetchVideos({ category: decodedCategoryName, page, size: DEFAULT_PAGE_SIZE }),
    enabled: Boolean(decodedCategoryName),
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
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06, duration: 0.36 }}
      >
        <div className="space-y-3">
          <Link
            to={`/?category=${encodeURIComponent(decodedCategoryName)}`}
            className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm transition-colors hover:text-blue-900"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            返回首页筛选
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">{decodedCategoryName} 分类</h1>
            <p className="mt-2 text-slate-600">分类页只负责聚合展示这个分类下的全部视频。</p>
          </div>
        </div>
        <div className="soft-ring w-full rounded-[24px] bg-white/75 px-5 py-4 backdrop-blur md:w-auto">
          <div className="text-sm text-slate-500">分类视频数</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{total}</div>
        </div>
      </motion.div>

      <motion.div
        className="glass-panel rounded-[28px] p-5 md:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.38 }}
      >
        {videos.length === 0 ? (
          <EmptyState title="该分类下暂无视频" description="当前分类没有匹配到任何视频数据。" />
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
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 0}
                className="interactive-lift rounded-full bg-slate-900 px-5 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                上一页
              </button>
              <span className="self-center rounded-full bg-white/80 px-4 py-2 text-sm text-slate-600 shadow-sm">
                第 {page + 1} / {totalPages} 页
              </span>
              <button
                type="button"
                onClick={() => handlePageChange(page + 1)}
                disabled={page + 1 >= totalPages}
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

export default CategoryPage;
