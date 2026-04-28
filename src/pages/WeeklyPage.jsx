import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, ChevronDown, Search } from 'lucide-react';
import { toast } from 'sonner';
import { Link, useNavigate, useParams } from 'react-router-dom';
import VideoCard from '@/components/VideoCard';
import EmptyState from '@/components/states/EmptyState';
import ErrorState from '@/components/states/ErrorState';
import LoadingState from '@/components/states/LoadingState';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { fetchAllWeeks, fetchVideosByWeek, updateVideoStatus } from '@/features/videos/videoApi';

const ALL_WEEK_VIDEOS_SIZE = 10000;

const WeeklyPage = () => {
  const { weekId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [weekSelectOpen, setWeekSelectOpen] = useState(false);

  const videosQuery = useQuery({
    queryKey: ['videos-by-week', weekId, 'all'],
    queryFn: () => fetchVideosByWeek(weekId, 0, ALL_WEEK_VIDEOS_SIZE),
    enabled: Boolean(weekId),
  });

  const weeksQuery = useQuery({
    queryKey: ['weeks', 'all'],
    queryFn: fetchAllWeeks,
  });

  const markMutation = useMutation({
    mutationFn: ({ videoId, status }) => updateVideoStatus(videoId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videos'] });
      queryClient.invalidateQueries({ queryKey: ['videos-by-week'] });
      toast.success('视频状态已更新');
    },
    onError: (error) => {
      toast.error(error.message || '更新状态失败');
    },
  });

  const sortedWeeks = useMemo(() => {
    const weeks = Array.isArray(weeksQuery.data) ? weeksQuery.data : [];

    return [...weeks].sort((a, b) => Number(a.number) - Number(b.number));
  }, [weeksQuery.data]);

  if (videosQuery.isLoading || weeksQuery.isLoading) {
    return <LoadingState />;
  }

  if (videosQuery.isError || weeksQuery.isError) {
    const message = videosQuery.error?.message || weeksQuery.error?.message || '周页数据加载失败。';
    return <ErrorState message={message} onRetry={() => window.location.reload()} />;
  }

  const videos = videosQuery.data.data;
  const total = videosQuery.data.total;
  const currentWeekIndex = sortedWeeks.findIndex((week) => String(week.number) === String(weekId));
  const currentWeek = currentWeekIndex >= 0 ? sortedWeeks[currentWeekIndex] : { number: weekId, name: `第${weekId}期` };
  const previousWeek = currentWeekIndex > 0 ? sortedWeeks[currentWeekIndex - 1] : null;
  const nextWeek = currentWeekIndex >= 0 && currentWeekIndex < sortedWeeks.length - 1 ? sortedWeeks[currentWeekIndex + 1] : null;

  const navigateToWeek = (weekNumber) => {
    setWeekSelectOpen(false);
    navigate(`/week/${encodeURIComponent(weekNumber)}`);
  };

  return (
    <motion.div
      className="mx-auto max-w-[1580px] space-y-6 px-4 py-5 sm:px-6 sm:py-6"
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
            to={`/?weekId=${encodeURIComponent(weekId || '')}`}
            className="inline-flex items-center rounded-full bg-[#f2f2f2] px-4 py-2 text-sm font-medium text-[#0f0f0f] transition-colors hover:bg-[#e5e5e5]"
          >
            <ArrowLeft className="mr-1 h-4 w-4" />
            返回首页筛选
          </Link>

          <div>
            <Popover open={weekSelectOpen} onOpenChange={setWeekSelectOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="h-auto rounded-2xl px-0 py-0 text-left hover:bg-transparent"
                >
                  <span className="inline-flex items-center gap-2 text-3xl font-bold tracking-tight text-[#0f0f0f] md:text-4xl">
                    第{currentWeek?.number || weekId}期 {currentWeek?.subject || currentWeek?.name || '每周推荐'}
                    <ChevronDown className="h-6 w-6 text-[#61666d]" />
                  </span>
                </Button>
              </PopoverTrigger>

              <PopoverContent align="start" className="w-[min(92vw,420px)] rounded-2xl border-[#e5edf7] p-0">
                <Command className="rounded-2xl bg-white">
                  <div className="border-b border-[#f0f4f9] px-3 py-2">
                    <div className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-[#64748b]">
                      <Search className="h-3.5 w-3.5" />
                      选择期数
                    </div>
                    <CommandInput placeholder="搜索期数..." className="h-10 border-0 px-0" />
                  </div>

                  <CommandList className="max-h-80">
                    <CommandEmpty className="py-8 text-sm text-[#64748b]">没有匹配期数</CommandEmpty>
                    <CommandGroup>
                      {sortedWeeks.map((week) => {
                        const isActive = String(week.number) === String(weekId);

                        return (
                          <CommandItem
                            key={week.number}
                            value={`第${week.number}期 ${week.name || ''} ${week.subject || ''}`}
                            onSelect={() => navigateToWeek(week.number)}
                            className="rounded-xl px-3 py-3 text-[#0f172a] data-[selected=true]:bg-[#f5f7fb]"
                          >
                            <div className="flex w-full items-center justify-between gap-3">
                              <div className="min-w-0">
                                <div className="font-medium">第{week.number}期 {week.subject || week.name || '每周推荐'}</div>
                                {week.name || week.subject ? (
                                  <div className="mt-1 truncate text-xs text-[#9499a0]">{week.name}</div>
                                ) : null}
                              </div>
                              {isActive ? <Check className="h-4 w-4 shrink-0 text-[#fb7299]" /> : null}
                            </div>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>

            <p className="mt-2 text-[#606060]">默认展示该周全部视频，切换期数会直接进入对应周。</p>
          </div>
        </div>

        <div className="w-full rounded-2xl bg-[#f8f8f8] px-5 py-4 md:w-auto">
          <div className="text-sm text-[#606060]">本期视频数</div>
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
          <EmptyState title="该期暂无视频" description="当前期数没有返回任何视频数据。" />
        ) : (
          <>
            <motion.div
              className="grid grid-cols-1 gap-y-6 sm:gap-x-4 sm:gap-y-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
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
                onClick={() => previousWeek && navigateToWeek(previousWeek.number)}
                disabled={!previousWeek}
                className="rounded-full bg-[#0f0f0f] px-5 py-2 text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#d3d3d3]"
              >
                上一期
              </button>
              <span className="self-center rounded-full bg-[#f2f2f2] px-4 py-2 text-sm text-[#0f0f0f]">
                第 {currentWeek?.number || weekId} 期
              </span>
              <button
                type="button"
                onClick={() => nextWeek && navigateToWeek(nextWeek.number)}
                disabled={!nextWeek}
                className="rounded-full bg-[#0f0f0f] px-5 py-2 text-white transition hover:bg-black disabled:cursor-not-allowed disabled:bg-[#d3d3d3]"
              >
                下一期
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
};

export default WeeklyPage;
