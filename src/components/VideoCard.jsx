import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, ThumbsUp, MessageCircle, CheckCircle, XCircle, Play } from 'lucide-react'; // ⭐ 添加 Play 图标

const DEFAULT_THUMBNAIL = '/placeholder.svg';

const VideoCard = React.memo(({ video, onStatusUpdate, index = 0 }) => {
  const [imgError, setImgError] = useState(false);

  const safeVideo = {
    id: video?.id ?? video?.bvid ?? '',
    thumbnail: video?.cover ?? video?.thumbnail ?? DEFAULT_THUMBNAIL,
    views: video?.playCount ?? video?.views ?? 0,
    likes: video?.likeCount ?? video?.likes ?? 0,
    upMaster: video?.author ?? video?.upMaster ?? '未知',
    category: video?.categories?.[0] ?? video?.category ?? '',
    weekId: video?.weekNumber ?? video?.weekId ?? '',
    tags: video?.tags ?? [],
    comments: video?.comments ?? [],
    remdReason: video?.remdReason ?? video?.remd_reason ?? video?.reason ?? '',
    title: video?.title ?? '未命名视频',
    url: video?.url ?? '',  // ⭐ 视频播放链接
    isWatched: video?.userMark?.isWatched ?? video?.isWatched ?? false,
    isNotInterested: video?.userMark?.isNotInterested ?? video?.isNotInterested ?? false,
  };

  const categoryLabel = String(safeVideo.category ?? '').trim();
  const commentPreview = String(safeVideo.remdReason ?? '').trim() || (
    typeof safeVideo.comments[0] === 'object'
      ? safeVideo.comments[0]?.content ?? ''
      : safeVideo.comments[0] ?? ''
  );

  // ⭐ 处理播放点击
  const handlePlayClick = () => {
    if (safeVideo.url) {
      window.open(safeVideo.url, '_blank');  // 新标签页打开
    }
  };

  const handleWatchedToggle = (e) => {
    e.stopPropagation();  // ⭐ 阻止事件冒泡
    onStatusUpdate(safeVideo.id, { isWatched: !safeVideo.isWatched });
  };

  const handleInterestToggle = (e) => {
    e.stopPropagation();  // ⭐ 阻止事件冒泡
    onStatusUpdate(safeVideo.id, { isNotInterested: !safeVideo.isNotInterested });
  };

  return (
    <motion.div
      className="interactive-lift group overflow-hidden rounded-[24px] border border-white/70 bg-white/88 shadow-[0_14px_34px_rgba(15,23,42,0.08)] cursor-pointer"
      onClick={handlePlayClick}  // ⭐ 整个卡片可点击
      variants={{
        hidden: { opacity: 0, y: 20, scale: 0.98 },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.38,
            delay: index * 0.02,
            ease: [0.22, 1, 0.36, 1],
          },
        },
      }}
      whileHover={{ y: -8 }}
    >
      <div className="relative overflow-hidden">
        <img 
          src={imgError ? DEFAULT_THUMBNAIL : safeVideo.thumbnail}
          alt={safeVideo.title || '视频封面'}
          className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
          onError={() => setImgError(true)}
          referrerPolicy="no-referrer"
        />
        
        {/* ⭐ 添加播放按钮遮罩层 */}
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/5 transition-all duration-300 group-hover:bg-slate-950/30">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 scale-75 opacity-0">
            <Play className="h-8 w-8 text-white" />
          </div>
        </div>
        
        {categoryLabel && (
          <div className="absolute right-2 top-2 z-20">
            <span className="pill-pop rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white shadow-md">
              {categoryLabel}
            </span>
          </div>
        )}
        {safeVideo.isWatched && (
          <div className="absolute top-2 left-2 z-20">
            <CheckCircle className="h-6 w-6 text-green-500 bg-white rounded-full" />
          </div>
        )}
        {safeVideo.isNotInterested && (
          <div className="absolute top-2 left-2 z-20">
            <XCircle className="h-6 w-6 text-red-500 bg-white rounded-full" />
          </div>
        )}
      </div>
      
      <div className="p-4">
        {/* ⭐ 标题也可点击 */}
        <h3 
          className="mb-2 line-clamp-2 text-base font-semibold leading-6 text-slate-800 transition-colors duration-200 group-hover:text-blue-700"
          onClick={handlePlayClick}
        >
          {safeVideo.title}
        </h3>
        
        <div className="flex flex-wrap gap-1 mb-3">
          {safeVideo.tags.map((tag, index) => (
            <span 
              key={index} 
              className="pill-pop rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
              onClick={(e) => e.stopPropagation()}  // ⭐ 标签点击不触发播放
            >
              {tag}
            </span>
          ))}
        </div>
        
        <div className="mb-3 flex items-center justify-between text-sm text-slate-500">
          <span>UP 主：{safeVideo.upMaster}</span>
          <div className="flex items-center space-x-3">
            <div className="flex items-center">
              <Eye className="h-4 w-4 mr-1" />
              {safeVideo.views.toLocaleString()}
            </div>
            <div className="flex items-center">
              <ThumbsUp className="h-4 w-4 mr-1" />
              {safeVideo.likes}
            </div>
          </div>
        </div>
        
        {commentPreview && (
          <div className="mb-3">
            <div className="mb-1 flex items-center text-sm text-slate-600">
              <MessageCircle className="h-4 w-4 mr-1" />
              热门评论
            </div>
            <div className="rounded-2xl border border-slate-100 bg-slate-50/90 p-3 text-sm text-slate-700">
              {commentPreview}
            </div>
          </div>
        )}
        
        <div className="flex space-x-2">
          <button
            onClick={handleWatchedToggle}
            className={`interactive-lift flex-1 rounded-2xl px-3 py-2 text-sm font-medium ${
              safeVideo.isWatched
                ? 'bg-green-100 text-green-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {safeVideo.isWatched ? '已观看' : '标记已看'}
          </button>
          <button
            onClick={handleInterestToggle}
            className={`interactive-lift flex-1 rounded-2xl px-3 py-2 text-sm font-medium ${
              safeVideo.isNotInterested
                ? 'bg-red-100 text-red-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {safeVideo.isNotInterested ? '不感兴趣' : '不感兴趣'}
          </button>
        </div>
      </div>
    </motion.div>
  );
});

export default VideoCard;
