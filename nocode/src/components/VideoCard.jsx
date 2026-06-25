import { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Star, ThumbsUp, UserRound } from 'lucide-react';

const DEFAULT_THUMBNAIL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="824" height="464" viewBox="0 0 824 464"><rect width="824" height="464" rx="18" fill="%23f1f2f5"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%239499a0" font-family="sans-serif" font-size="28">Video Cover</text></svg>';

const formatWan = (value, fallback) => {
  const number = Number(value || 0);

  if (!number) {
    return fallback;
  }

  if (number >= 10000) {
    return `${(number / 10000).toFixed(number >= 100000 ? 1 : 2).replace(/\.0$/, '')}万`;
  }

  return `${number}`;
};

const VideoCard = ({ video, onStatusUpdate, onCategorySelect, onVideoOpen, index = 0 }) => {
  const [imgError, setImgError] = useState(false);

  const viewText = formatWan(video.views, `${(32 + index * 6.3).toFixed(1)}万`);
  const likeText = formatWan(video.likes, `${1600 + index * 137}`);
  const weeklyHint = String(video.remdReason ?? '').trim() || '本周热门推荐';

  const handlePlayClick = () => {
    if (onVideoOpen) {
      try {
        onVideoOpen(video);
      } catch {
        // Click tracking should never block navigation.
      }
    }

    if (video.url) {
      window.open(video.url, '_blank', 'noopener,noreferrer');
    }
  };

  const toggleWatched = (event) => {
    event.stopPropagation();
    onStatusUpdate(video.id, { watched: !video.watched });
  };

  const toggleNotInterested = (event) => {
    event.stopPropagation();
    onStatusUpdate(video.id, { notInterested: !video.notInterested });
  };

  const toggleFavorite = (event) => {
    event.stopPropagation();
    onStatusUpdate(video.id, { interestState: video.favorite ? 'INTERESTED' : 'FAVORITED' });
  };

  const handleCategorySelect = (event) => {
    event.stopPropagation();

    if (video.primaryGroup && onCategorySelect) {
      onCategorySelect(video.primaryGroup);
    }
  };

  return (
    <motion.article
      className="group cursor-pointer"
      onClick={handlePlayClick}
      variants={{
        hidden: { opacity: 0, y: 12 },
        show: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.24,
            delay: index * 0.012,
          },
        },
      }}
    >
      <div className="overflow-hidden rounded-[16px] bg-white transition-transform duration-200 group-hover:-translate-y-0.5">
        <div className="relative overflow-hidden rounded-[16px] bg-[#f1f2f5]">
          <img
            src={imgError ? DEFAULT_THUMBNAIL : video.thumbnail || DEFAULT_THUMBNAIL}
            alt={video.title}
            className="aspect-[16/9] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            onError={() => setImgError(true)}
            referrerPolicy="no-referrer"
          />

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent px-3 pb-2 pt-8">
            <div className="flex items-center justify-start text-xs text-white">
              <span>{video.favorite ? '已收藏' : video.watched ? '已观看' : video.notInterested ? '不感兴趣' : '待处理'}</span>
            </div>
          </div>
        </div>

        <div className="px-1 pb-2 pt-3">
          <p className="line-clamp-2 min-h-[42px] text-[15px] font-medium leading-[21px] text-[#18191c]">
            {video.title}
          </p>

          <div className="mt-1.5 flex items-center text-[13px] text-[#9499a0]">
            <UserRound className="mr-1 h-4 w-4" />
            <span className="truncate">{video.upMaster || '未知 UP 主'}</span>
          </div>

          <div className="mt-1 flex items-center gap-4 text-[13px] text-[#9499a0]">
            <span className="inline-flex items-center gap-1">
              <Play className="h-4 w-4" />
              {viewText}
            </span>
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-4 w-4" />
              {likeText}
            </span>
          </div>

          <div className="mt-2 flex items-center gap-2 text-[12px] text-[#fb7299]">
            {video.primaryGroup ? (
              <button
                type="button"
                onClick={handleCategorySelect}
                className="inline-flex h-5 items-center rounded-full bg-[#fff1f5] px-2 text-[#fb7299]"
              >
                {video.primaryGroup}
              </button>
            ) : null}
            <span className="line-clamp-1 text-[#61666d]">{video.secondaryCategory || weeklyHint}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-hover:opacity-100">
            <span className="rounded-full bg-[#f5f7fa] px-3 py-1 text-xs text-[#61666d]">已点开 {video.clickCount || 0} 次</span>
            <button
              type="button"
              onClick={toggleWatched}
              className={`rounded-full px-3 py-1 text-xs ${
                video.watched ? 'bg-[#e8f3ff] text-[#00aeec]' : 'bg-[#f6f7f8] text-[#61666d]'
              }`}
            >
              {video.watched ? '取消已看' : '标记已看'}
            </button>
            <button
              type="button"
              onClick={toggleFavorite}
              className={`rounded-full px-3 py-1 text-xs ${
                video.favorite ? 'bg-[#fff7d6] text-[#c27a00]' : 'bg-[#f6f7f8] text-[#61666d]'
              }`}
            >
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5" />
                {video.favorite ? '已收藏' : '收藏'}
              </span>
            </button>
            <button
              type="button"
              onClick={toggleNotInterested}
              className={`rounded-full px-3 py-1 text-xs ${
                video.notInterested ? 'bg-[#fff1f5] text-[#fb7299]' : 'bg-[#f6f7f8] text-[#61666d]'
              }`}
            >
              {video.notInterested ? '恢复推荐' : '不感兴趣'}
            </button>
            <span className="rounded-full bg-[#eef6ff] px-3 py-1 text-xs text-[#2563eb]">兴趣分 {Math.round(video.interestScore || 0)}</span>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default VideoCard;
