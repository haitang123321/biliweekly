import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Clock3, Eye, MessageCircleMore, Play, ThumbsUp, XCircle } from 'lucide-react';

const DEFAULT_THUMBNAIL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%23f2f2f2"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23606060" font-family="sans-serif" font-size="28">No Preview</text></svg>';

const VideoCard = ({ video, onStatusUpdate, index = 0 }) => {
  const [imgError, setImgError] = useState(false);

  const commentPreview = String(video.remdReason ?? '').trim();
  const tags = Array.isArray(video.tags) ? video.tags : [];
  const statText = `${video.views.toLocaleString()} 次观看 · ${video.likes.toLocaleString()} 点赞`;

  const handlePlayClick = () => {
    if (video.url) {
      window.open(video.url, '_blank', 'noopener,noreferrer');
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
            duration: 0.26,
            delay: index * 0.015,
          },
        },
      }}
    >
      <div className="relative overflow-hidden rounded-2xl bg-[#f2f2f2]">
        <img
          src={imgError ? DEFAULT_THUMBNAIL : video.thumbnail || DEFAULT_THUMBNAIL}
          alt={video.title}
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          onError={() => setImgError(true)}
          referrerPolicy="no-referrer"
        />

        <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/10" />

        <div className="absolute bottom-3 right-3 rounded-md bg-black/80 px-2 py-1 text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1">
            <Play className="h-3 w-3 fill-current" />
            立即播放
          </span>
        </div>

        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          {video.watched ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-xs font-medium text-[#065f46]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              已观看
            </span>
          ) : null}
          {!video.watched && video.notInterested ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-1 text-xs font-medium text-[#991b1b]">
              <XCircle className="h-3.5 w-3.5" />
              不感兴趣
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex gap-3 px-1 py-3">
        <div className="mt-0.5 hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0f0f0f] text-sm font-semibold text-white sm:flex">
          {(video.upMaster || 'UP').slice(0, 1)}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="line-clamp-2 text-[15px] font-semibold leading-6 text-[#0f0f0f]">{video.title}</h3>
              <div className="mt-1 text-sm text-[#606060]">{video.upMaster || '未知 UP 主'}</div>
              <div className="mt-1 text-sm text-[#606060]">{statText}</div>
            </div>

            {video.weekId ? (
              <Link
                to={`/week/${encodeURIComponent(video.weekId)}`}
                onClick={(event) => event.stopPropagation()}
                className="hidden shrink-0 rounded-full bg-[#f2f2f2] px-3 py-1 text-xs font-medium text-[#0f0f0f] md:inline-flex"
              >
                第{video.weekId}期
              </Link>
            ) : null}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {video.category ? (
              <Link
                to={`/category/${encodeURIComponent(video.category)}`}
                onClick={(event) => event.stopPropagation()}
                className="pill-pop rounded-full border border-[#e5e5e5] bg-[#f8f8f8] px-3 py-1 text-xs font-medium text-[#0f0f0f]"
              >
                {video.category}
              </Link>
            ) : null}

            {tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full bg-[#f2f2f2] px-3 py-1 text-xs text-[#606060]">
                {tag}
              </span>
            ))}

            {tags.length > 3 ? <span className="text-xs text-[#606060]">+{tags.length - 3}</span> : null}
          </div>

          {commentPreview ? (
            <div className="mt-3 rounded-2xl bg-[#f8f8f8] p-3">
              <div className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-[#606060]">
                <MessageCircleMore className="h-3.5 w-3.5" />
                推荐理由
              </div>
              <p className="line-clamp-3 text-sm leading-6 text-[#0f0f0f]">{commentPreview}</p>
            </div>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-[#606060]">
            <span className="inline-flex items-center gap-1">
              <Eye className="h-3.5 w-3.5" />
              {video.views.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5" />
              {video.likes.toLocaleString()}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock3 className="h-3.5 w-3.5" />
              列表内快速标记
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onStatusUpdate(video.id, { watched: !video.watched });
              }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                video.watched
                  ? 'bg-[#0f0f0f] text-white'
                  : 'bg-[#f2f2f2] text-[#0f0f0f] hover:bg-[#e5e5e5]'
              }`}
            >
              {video.watched ? '已加入已看' : '标记已看'}
            </button>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onStatusUpdate(video.id, { notInterested: !video.notInterested });
              }}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                video.notInterested
                  ? 'bg-[#7f1d1d] text-white'
                  : 'bg-[#f2f2f2] text-[#0f0f0f] hover:bg-[#e5e5e5]'
              }`}
            >
              不感兴趣
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default VideoCard;
