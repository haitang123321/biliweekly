import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchVideos, fetchCategories, fetchAllWeeks, updateVideoStatus } from '../services/videoService';
import VideoCard from '../components/VideoCard';
import FilterBar from '../components/FilterBar';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

const Index = () => {
  const [filters, setFilters] = useState({});
  const [pagination, setPagination] = useState({ page: 0, size: 10 });

  const { data: videoData = { data: [], total: 0 }, isLoading: videosLoading, refetch } = useQuery({
    queryKey: ['videos', filters, pagination],
    queryFn: () => fetchVideos({ ...filters, ...pagination }),
  });

  // 分类列表
  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  // 期数列表 - 一次性加载
  const { data: weeks = [], isLoading: weeksLoading } = useQuery({
    queryKey: ['weeks'],
    queryFn: fetchAllWeeks,
  });

  const videos = videoData.data || [];
  const total = videoData.total || 0;

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 0 })); // 筛选时重置页码
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  const handleStatusUpdate = async (videoId, status) => {
    try {
      await updateVideoStatus(videoId, status);
      refetch();
    } catch (error) {
      console.error('更新状态失败:', error);
    }
  };

  const isLoading = videosLoading || categoriesLoading || weeksLoading;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">加载中...</span>
      </div>
    );
  }

  const totalPages = Math.ceil(total / pagination.size);

  return (
    <motion.div
      className="space-y-6 px-4 py-6 md:px-6"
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
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-white/70 px-4 py-1 text-sm font-medium text-blue-700 shadow-sm backdrop-blur">
          本周趋势速览
        </div>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-900 md:text-5xl">视频管理系统</h1>
        <p className="mx-auto mt-3 max-w-2xl text-base text-slate-600 md:text-lg">
          更顺手地浏览、筛选和标记你关心的视频内容。
        </p>
      </motion.div>

      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        categories={categories}
        weeks={weeks}
      />

      <motion.div
        className="glass-panel rounded-[28px] p-5 md:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14, duration: 0.42 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-slate-800">
            所有视频 (共 {total} 条)
          </h2>
        </div>

        {videos.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">暂无视频数据</p>
          </div>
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
                  onStatusUpdate={handleStatusUpdate}
                  index={index}
                />
              ))}
            </motion.div>
            
            <div className="flex items-center justify-center mt-6 space-x-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 0}
                className="interactive-lift rounded-full bg-slate-900 px-5 py-2 text-white disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                上一页
              </button>
              <span className="rounded-full bg-white/80 px-4 py-2 text-slate-600 shadow-sm">
                第 {pagination.page + 1} / {totalPages} 页
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= totalPages - 1}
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
