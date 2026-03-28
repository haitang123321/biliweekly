import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchAllVideos } from '../services/videoService';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Loader2, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const StatisticsPage = () => {
  const { data: videos = [], isLoading } = useQuery({
    queryKey: ['videos-all'],
    queryFn: () => fetchAllVideos(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        <span className="ml-2 text-gray-600">加载中...</span>
      </div>
    );
  }

  // 统计数据计算
  const totalVideos = videos.length;
  const watchedVideos = videos.filter((video) => video.isWatched).length;
  const notInterestedVideos = videos.filter((video) => video.isNotInterested).length;

  // 分类统计
  const categoryStats = videos.reduce((acc, video) => {
    const category = video.category || '未知';
    acc[category] = (acc[category] || 0) + 1;
    return acc;
  }, {});

  const categoryData = Object.entries(categoryStats).map(([name, value]) => ({
    name,
    value,
    percentage: ((value / totalVideos) * 100).toFixed(1)
  }));

  // UP 主统计
  const upMasterStats = videos.reduce((acc, video) => {
    const upMaster = video.upMaster || '未知';
    acc[upMaster] = (acc[upMaster] || 0) + 1;
    return acc;
  }, {});

  const upMasterData = Object.entries(upMasterStats)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // 期数统计
  const weekStats = videos.reduce((acc, video) => {
    const week = video.weekId || 0;
    acc[week] = (acc[week] || 0) + 1;
    return acc;
  }, {});

  const weekData = Object.entries(weekStats)
    .map(([week, count]) => ({ week: `第${week}期`, count }))
    .sort((a, b) => parseInt(a.week.match(/\d+/)[0]) - parseInt(b.week.match(/\d+/)[0]));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  const statCards = [
    { title: '总视频数', value: totalVideos, tone: 'text-blue-600' },
    { title: '已观看', value: watchedVideos, tone: 'text-emerald-600' },
    { title: '未观看', value: totalVideos - watchedVideos, tone: 'text-amber-600' },
    { title: '不感兴趣', value: notInterestedVideos, tone: 'text-rose-600' },
  ];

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
            <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">数据统计</h1>
            <p className="mt-2 text-slate-600">用更轻快的视图查看视频数据分布与活跃度。</p>
          </div>
        </div>
        <div className="soft-ring rounded-[24px] bg-white/75 px-5 py-4 backdrop-blur">
          <div className="text-sm text-slate-500">已纳入分析</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{totalVideos}</div>
        </div>
      </motion.div>

      {/* 概览统计 */}
      <motion.div
        className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4"
        initial="hidden"
        animate="show"
        variants={{
          hidden: {},
          show: {
            transition: {
              staggerChildren: 0.07,
            },
          },
        }}
      >
        {statCards.map((card) => (
          <motion.div
            key={card.title}
            className="glass-panel interactive-lift rounded-[24px] p-6"
            variants={{
              hidden: { opacity: 0, y: 16 },
              show: { opacity: 1, y: 0, transition: { duration: 0.34 } },
            }}
          >
            <h3 className="mb-2 text-base font-semibold text-slate-700">{card.title}</h3>
            <p className={`text-4xl font-black ${card.tone}`}>{card.value}</p>
          </motion.div>
        ))}
      </motion.div>

      {/* 图表区域 */}
      <motion.div
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.38 }}
      >
        <div className="glass-panel rounded-[28px] p-6">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">分类占比</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percentage }) => `${name} ${percentage}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-panel rounded-[28px] p-6">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">每周视频数量</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        className="glass-panel rounded-[28px] p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.38 }}
      >
        <h3 className="mb-4 text-lg font-semibold text-slate-800">最常见 UP 主</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={upMasterData} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={100} />
            <Tooltip />
            <Bar dataKey="value" fill="#82ca9d" />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </motion.div>
  );
};

export default StatisticsPage;
