import React from 'react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchAllVideos, updateVideoStatus } from '../services/videoService';
import VideoCard from '../components/VideoCard';
import { Loader2, ArrowLeft } from 'lucide-react';

const CategoryPage = () => {
  const { categoryName } = useParams();
  const decodedCategoryName = decodeURIComponent(categoryName || '');

  const { data: videos = [], isLoading: videosLoading, refetch } = useQuery({
    queryKey: ['videos-all', { category: decodedCategoryName }],
    queryFn: () => fetchAllVideos({ category: decodedCategoryName }),
    enabled: Boolean(decodedCategoryName),
  });

  const handleStatusUpdate = async (videoId, status) => {
    try {
      await updateVideoStatus(videoId, status);
      refetch();
    } catch (error) {
      console.error('更新状态失败:', error);
    }
  };

  if (videosLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">加载中...</span>
      </div>
    );
  }

  return (
    <motion.div
      className="space-y-6 px-4 py-6 md:px-6"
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
          <Link to="/" className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm transition-colors hover:text-blue-900">
            <ArrowLeft className="mr-1 h-4 w-4" />
            返回首页
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">{decodedCategoryName} 分类</h1>
            <p className="mt-2 text-slate-600">聚合展示这个分类下的所有视频内容。</p>
          </div>
        </div>
        <div className="soft-ring rounded-[24px] bg-white/75 px-5 py-4 backdrop-blur">
          <div className="text-sm text-slate-500">分类视频数</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{videos.length}</div>
        </div>
      </motion.div>

      <motion.div
        className="glass-panel rounded-[28px] p-5 md:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.38 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-800">
            {decodedCategoryName} 视频 ({videos.length})
          </h2>
        </div>

        {videos.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-slate-200 bg-white/50 py-16 text-center">
            <p className="text-slate-500">该分类下暂无视频</p>
          </div>
        ) : (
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
                onStatusUpdate={handleStatusUpdate}
                index={index}
              />
            ))}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default CategoryPage;
