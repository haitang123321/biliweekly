import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock3,
  Eye,
  MessageCircleMore,
  Play,
  ThumbsUp,
  XCircle,
} from 'lucide-react';

const DEFAULT_THUMBNAIL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%23f2f2f2"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23606060" font-family="sans-serif" font-size="28">Video Demo</text></svg>';

const openVideo = (url) => {
  if (url) {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};

const formatCount = (value) => Number(value || 0).toLocaleString();

const StatusBadge = ({ video }) => {
  if (video.watched) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        已观看
      </span>
    );
  }

  if (video.notInterested) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-medium text-rose-700">
        <XCircle className="h-3.5 w-3.5" />
        不感兴趣
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
      <Clock3 className="h-3.5 w-3.5" />
      待处理
    </span>
  );
};

const DemoShell = ({ title, summary, children, accentClass = 'bg-[#0f0f0f]' }) => (
  <article className="rounded-[28px] border border-[#e5e5e5] bg-white p-4 shadow-[0_16px_40px_rgba(15,15,15,0.05)]">
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <div className="text-base font-semibold text-[#0f0f0f]">{title}</div>
        <p className="mt-1 max-w-xl text-sm leading-6 text-[#606060]">{summary}</p>
      </div>
      <span className={`inline-flex h-2.5 w-2.5 rounded-full ${accentClass}`} />
    </div>
    {children}
  </article>
);

const CompactRailCard = ({ video }) => (
  <button
    type="button"
    onClick={() => openVideo(video.url)}
    className="group w-full rounded-[24px] border border-[#ececec] bg-[#fcfcfc] p-3 text-left transition hover:border-[#d8d8d8] hover:bg-white"
  >
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative w-full overflow-hidden rounded-2xl bg-[#f3f3f3] sm:w-[228px] sm:shrink-0">
        <img
          src={video.thumbnail || DEFAULT_THUMBNAIL}
          alt={video.title}
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-2 right-2 rounded-full bg-black/80 px-2.5 py-1 text-[11px] font-medium text-white">
          16:9 封面
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge video={video} />
          {video.category ? (
            <span className="rounded-full bg-[#f2f2f2] px-2.5 py-1 text-[11px] font-medium text-[#0f0f0f]">
              {video.category}
            </span>
          ) : null}
        </div>

        <h3 className="mt-3 line-clamp-2 text-[17px] font-semibold leading-6 text-[#0f0f0f]">{video.title}</h3>
        <div className="mt-1 text-sm text-[#606060]">{video.upMaster || '未知 UP 主'}</div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#606060]">
          <span className="inline-flex items-center gap-1">
            <Eye className="h-3.5 w-3.5" />
            {formatCount(video.views)}
          </span>
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="h-3.5 w-3.5" />
            {formatCount(video.likes)}
          </span>
          {video.weekId ? <span>第 {video.weekId} 期</span> : null}
        </div>

        {video.remdReason ? (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#303030]">{video.remdReason}</p>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-[#0f0f0f] px-3 py-1.5 text-xs font-medium text-white">播放</span>
          <span className="rounded-full bg-[#f2f2f2] px-3 py-1.5 text-xs font-medium text-[#0f0f0f]">标记已看</span>
          <span className="rounded-full bg-[#f2f2f2] px-3 py-1.5 text-xs font-medium text-[#0f0f0f]">不感兴趣</span>
        </div>
      </div>
    </div>
  </button>
);

const MetaFirstCard = ({ video }) => (
  <button
    type="button"
    onClick={() => openVideo(video.url)}
    className="group w-full rounded-[24px] border border-[#ececec] bg-[#fffdf8] p-4 text-left transition hover:border-[#e4dac4]"
  >
    <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#7a6a52]">
          <span className="rounded-full bg-[#f4ead7] px-2.5 py-1 font-medium text-[#5b4420]">信息优先</span>
          <StatusBadge video={video} />
          {video.weekId ? <span>第 {video.weekId} 期</span> : null}
        </div>

        <h3 className="mt-3 line-clamp-2 text-[18px] font-semibold leading-7 text-[#1f1408]">{video.title}</h3>

        <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-[#6c5b45] sm:grid-cols-4">
          <div className="rounded-2xl bg-white px-3 py-2">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#b09a78]">UP</div>
            <div className="mt-1 line-clamp-1 font-medium text-[#1f1408]">{video.upMaster || '未知 UP 主'}</div>
          </div>
          <div className="rounded-2xl bg-white px-3 py-2">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#b09a78]">Views</div>
            <div className="mt-1 font-medium text-[#1f1408]">{formatCount(video.views)}</div>
          </div>
          <div className="rounded-2xl bg-white px-3 py-2">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#b09a78]">Likes</div>
            <div className="mt-1 font-medium text-[#1f1408]">{formatCount(video.likes)}</div>
          </div>
          <div className="rounded-2xl bg-white px-3 py-2">
            <div className="text-[11px] uppercase tracking-[0.14em] text-[#b09a78]">Tags</div>
            <div className="mt-1 line-clamp-1 font-medium text-[#1f1408]">
              {video.tags?.slice(0, 2).join(' / ') || '待补充'}
            </div>
          </div>
        </div>

        {video.remdReason ? (
          <div className="mt-3 rounded-2xl bg-white px-3 py-3">
            <div className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-[#8b7557]">
              <MessageCircleMore className="h-3.5 w-3.5" />
              推荐理由压成摘要
            </div>
            <p className="line-clamp-2 text-sm leading-6 text-[#2e2112]">{video.remdReason}</p>
          </div>
        ) : null}
      </div>

      <div className="flex w-full gap-3 lg:w-[280px] lg:flex-col">
        <div className="relative min-w-0 flex-1 overflow-hidden rounded-2xl bg-[#efe7da]">
          <img
            src={video.thumbnail || DEFAULT_THUMBNAIL}
            alt={video.title}
            className="aspect-video w-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
          <div className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-medium text-[#1f1408]">
            <Play className="h-3.5 w-3.5 fill-current" />
            缩略图退到次要区
          </div>
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          <span className="rounded-full bg-[#1f1408] px-3 py-1.5 text-xs font-medium text-white">播放</span>
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#1f1408]">已看</span>
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#1f1408]">跳过</span>
        </div>
      </div>
    </div>
  </button>
);

const UltraDenseCard = ({ video }) => (
  <button
    type="button"
    onClick={() => openVideo(video.url)}
    className="group w-full rounded-[22px] border border-[#ececec] bg-[#fafafa] p-3 text-left transition hover:border-[#d7d7d7] hover:bg-white"
  >
    <div className="flex items-start gap-3">
      <div className="relative w-[148px] shrink-0 overflow-hidden rounded-xl bg-[#f1f1f1]">
        <img
          src={video.thumbnail || DEFAULT_THUMBNAIL}
          alt={video.title}
          className="aspect-video w-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-[15px] font-semibold leading-5 text-[#111111]">{video.title}</h3>
            <div className="mt-1 line-clamp-1 text-xs text-[#606060]">
              {video.upMaster || '未知 UP 主'} · {formatCount(video.views)} 播放 · {formatCount(video.likes)} 点赞
            </div>
          </div>
          <StatusBadge video={video} />
        </div>

        {video.remdReason ? (
          <p className="mt-2 line-clamp-1 text-xs leading-5 text-[#555555]">{video.remdReason}</p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {(video.tags || []).slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full bg-[#ededed] px-2 py-1 text-[11px] text-[#555]">
              {tag}
            </span>
          ))}
          <span className="rounded-full bg-[#0f0f0f] px-2.5 py-1 text-[11px] font-medium text-white">播放</span>
          <span className="rounded-full bg-[#ededed] px-2.5 py-1 text-[11px] font-medium text-[#0f0f0f]">已看</span>
        </div>
      </div>
    </div>
  </button>
);

const ActionPill = ({ active, children }) => (
  <span
    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
      active ? 'bg-[#0f0f0f] text-white' : 'bg-[#ededed] text-[#7a7a7a]'
    }`}
  >
    {children}
  </span>
);

const DemoDCard = ({ video }) => (
  <button
    type="button"
    onClick={() => openVideo(video.url)}
    className="group w-full rounded-[22px] border border-[#ececec] bg-[#fafafa] p-3 text-left transition hover:border-[#d7d7d7] hover:bg-white"
  >
    <div className="flex items-start gap-4">
      <div className="relative w-[176px] shrink-0 overflow-hidden rounded-2xl bg-[#f1f1f1]">
        <img
          src={video.thumbnail || DEFAULT_THUMBNAIL}
          alt={video.title}
          className="aspect-video w-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="w-[176px] min-w-0 flex-1">
        <h3 className="text-[15px] font-semibold leading-5 text-[#111111]">{video.title}</h3>
        <div className="mt-1 text-xs leading-5 text-[#606060]">
          {video.upMaster || '未知 UP 主'} · {formatCount(video.views)} 播放 · {formatCount(video.likes)} 点赞
        </div>

        {video.remdReason ? (
          <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#555555]">{video.remdReason}</p>
        ) : null}

        <div className="mt-2 flex flex-wrap items-center gap-2">
          {video.weekId ? (
            <span className="rounded-full bg-[#ededed] px-2.5 py-1 text-[11px] font-medium text-[#333333]">
              第 {video.weekId} 期
            </span>
          ) : null}
          {video.category ? (
            <span className="rounded-full bg-[#ededed] px-2.5 py-1 text-[11px] font-medium text-[#333333]">
              {video.category}
            </span>
          ) : null}
          {(video.tags || []).slice(0, 2).map((tag) => (
            <span key={tag} className="rounded-full bg-[#ededed] px-2.5 py-1 text-[11px] font-medium text-[#555555]">
              {tag}
            </span>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <ActionPill active={Boolean(video.watched)}>已看</ActionPill>
          <ActionPill active={!video.notInterested}>感兴趣</ActionPill>
        </div>
      </div>
    </div>
  </button>
);

const buildFallbackVideo = () => ({
  id: 'demo-video',
  title: '把推荐视频卡片压缩成更高密度的浏览列表，同时保留筛选与快速标记能力',
  upMaster: 'BiliWeekly Demo',
  thumbnail: DEFAULT_THUMBNAIL,
  views: 284300,
  likes: 16342,
  watched: false,
  notInterested: false,
  weekId: 427,
  category: '产品设计',
  tags: ['高信息密度', '列表优化', '卡片重构'],
  remdReason: '重点不是把元素硬塞进去，而是把主决策信息放到首屏可扫区域，让封面只承担识别而不是占位。',
  url: '',
});

const VideoCardDensityShowcase = ({ video }) => {
  const sample = video || buildFallbackVideo();

  return (
    <motion.section
      className="rounded-[30px] border border-[#e5e5e5] bg-[linear-gradient(180deg,#ffffff_0%,#fafafa_100%)] p-4 md:p-5"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.08, duration: 0.24 }}
    >
      <div className="mb-5 flex flex-col gap-3 border-b border-[#efefef] pb-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center rounded-full bg-[#0f0f0f] px-3 py-1 text-xs font-medium text-white">
            视频卡片 Demo
          </div>
          <h2 className="mt-3 text-xl font-semibold text-[#0f0f0f] sm:text-2xl">更省空间的 3 个方向</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[#606060]">
            用同一条视频演示 3 种压缩方式。重点分别是横向铺开、信息前置、极致列表化。现有正式列表暂时不变。
          </p>
        </div>
        <div className="rounded-2xl bg-white px-4 py-3 text-sm text-[#606060]">
          当前问题：封面太大、说明块太高、按钮常驻导致每张卡片高度失控
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <DemoShell
          title="Demo A: 横向紧凑卡"
          summary="最接近视频平台常见的双栏内容卡。封面仍然重要，但总高度明显下降，适合首页主流推荐流。"
          accentClass="bg-[#0f0f0f]"
        >
          <CompactRailCard video={sample} />
        </DemoShell>

        <DemoShell
          title="Demo B: 信息优先卡"
          summary="把标题、UP 主、数据和理由提到前面，缩略图退到侧栏。适合你这种有“推荐理由”和筛选维度的内容库。"
          accentClass="bg-[#9a7b45]"
        >
          <MetaFirstCard video={sample} />
        </DemoShell>

        <DemoShell
          title="Demo C: 超密度列表卡"
          summary="一屏塞更多条目，适合刷得快、标记快。缺点是视觉冲击会弱很多，更像工具而不是内容消费页面。"
          accentClass="bg-[#6b7280]"
        >
          <UltraDenseCard video={sample} />
        </DemoShell>

        <DemoShell
          title="Demo D: 超密度交互卡"
          summary="基于 Demo C 调整为更明确的双态操作，补上标签和期数按钮，同时把右侧介绍区拉宽到接近缩略图宽度。"
          accentClass="bg-[#111827]"
        >
          <DemoDCard video={sample} />
        </DemoShell>
      </div>
    </motion.section>
  );
};

export default VideoCardDensityShowcase;
