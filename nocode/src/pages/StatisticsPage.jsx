import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import EmptyState from '@/components/states/EmptyState';
import ErrorState from '@/components/states/ErrorState';
import LoadingState from '@/components/states/LoadingState';
import {
  fetchAnalyticsCategoryDistribution,
  fetchAnalyticsOverview,
  fetchAnalyticsTopAuthors,
  fetchAnalyticsWeekTrend,
  fetchRawCategories,
} from '@/features/videos/videoApi';

const StatisticsPage = () => {
  const overviewQuery = useQuery({
    queryKey: ['analytics', 'overview'],
    queryFn: fetchAnalyticsOverview,
  });

  const categoriesQuery = useQuery({
    queryKey: ['analytics', 'categories'],
    queryFn: fetchAnalyticsCategoryDistribution,
  });

  const weeksQuery = useQuery({
    queryKey: ['analytics', 'weeks'],
    queryFn: fetchAnalyticsWeekTrend,
  });

  const authorsQuery = useQuery({
    queryKey: ['analytics', 'authors'],
    queryFn: () => fetchAnalyticsTopAuthors(5),
  });

  const rawCategoriesQuery = useQuery({
    queryKey: ['videos', 'raw-categories'],
    queryFn: fetchRawCategories,
  });

  if (overviewQuery.isLoading || categoriesQuery.isLoading || weeksQuery.isLoading || authorsQuery.isLoading || rawCategoriesQuery.isLoading) {
    return <LoadingState />;
  }

  if (overviewQuery.isError || categoriesQuery.isError || weeksQuery.isError || authorsQuery.isError || rawCategoriesQuery.isError) {
    const message = overviewQuery.error?.message
      || categoriesQuery.error?.message
      || weeksQuery.error?.message
      || authorsQuery.error?.message
      || rawCategoriesQuery.error?.message;
    return <ErrorState message={message} onRetry={() => window.location.reload()} />;
  }

  const overview = overviewQuery.data;
  const categoryData = categoriesQuery.data;
  const weekData = weeksQuery.data.map((item) => ({ week: item.label, count: item.value }));
  const upMasterData = authorsQuery.data.map((item) => ({ name: item.label, value: item.value }));
  const rawCategories = rawCategoriesQuery.data;

  if (!overview?.totalVideos) {
    return (
      <div className="mx-auto space-y-6 px-4 py-5 sm:px-6 sm:py-6">
        <Link
          to="/"
          className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm transition-colors hover:text-blue-900"
        >
          <ArrowLeft className="mr-1 h-4 w-4" />
          返回首页
        </Link>
        <EmptyState title="暂无统计数据" description="统计页需要至少一条视频数据才能生成图表。" />
      </div>
    );
  }

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
  const statCards = [
    { title: '总视频数', value: overview.totalVideos, tone: 'text-blue-600' },
    { title: '已观看', value: overview.watchedVideos, tone: 'text-emerald-600' },
    { title: '未观看', value: overview.unwatchedVideos, tone: 'text-amber-600' },
    { title: '不感兴趣', value: overview.notInterestedVideos, tone: 'text-rose-600' },
  ];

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
            to="/"
            className="inline-flex items-center rounded-full bg-white/80 px-4 py-2 text-sm font-medium text-blue-700 shadow-sm transition-colors hover:text-blue-900"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            返回首页
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">数据统计</h1>
            <p className="mt-2 text-slate-600">统计页按需懒加载，只在访问时拉取图表依赖。</p>
          </div>
        </div>
        <div className="soft-ring w-full rounded-[24px] bg-white/75 px-5 py-4 backdrop-blur md:w-auto">
          <div className="text-sm text-slate-500">已纳入分析</div>
          <div className="mt-1 text-3xl font-black text-slate-900">{overview.totalVideos}</div>
        </div>
      </motion.div>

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
            <p className={`text-3xl font-black sm:text-4xl ${card.tone}`}>{card.value}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.38 }}
      >
        <div className="glass-panel rounded-[28px] p-5 sm:p-6">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">分类占比</h3>
          <div className="h-[240px] sm:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" labelLine={false} outerRadius="72%" fill="#8884d8" dataKey="value">
                  {categoryData.map((entry, index) => (
                    <Cell key={entry.label} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {categoryData.map((item, index) => (
              <span
                key={item.label}
                className="rounded-full px-3 py-1 text-xs font-medium text-slate-700"
                style={{ backgroundColor: `${COLORS[index % COLORS.length]}20` }}
              >
                {item.label} {((item.value / overview.totalVideos) * 100).toFixed(1)}%
              </span>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-[28px] p-5 sm:p-6">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">每周视频数量</h3>
          <div className="h-[240px] sm:h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} tickMargin={8} />
                <YAxis tick={{ fontSize: 12 }} width={32} />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </motion.div>

      <motion.div
        className="glass-panel rounded-[28px] p-5 sm:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.38 }}
      >
        <h3 className="mb-4 text-lg font-semibold text-slate-800">最常见 UP 主</h3>
        <div className="h-[260px] sm:h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={upMasterData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis dataKey="name" type="category" width={72} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="value" fill="#82ca9d" radius={[0, 10, 10, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        className="glass-panel rounded-[28px] p-5 sm:p-6"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.22, duration: 0.38 }}
      >
        <h3 className="mb-4 text-lg font-semibold text-slate-800">原始分类明细</h3>
        <div className="flex flex-wrap gap-2">
          {rawCategories.map((item) => (
            <span key={item} className="rounded-full bg-[#f8fafc] px-3 py-1 text-xs text-[#475569]">
              {item}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default StatisticsPage;
