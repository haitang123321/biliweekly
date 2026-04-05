import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CircleX, Clock3, Eye, Heart, ThumbsUp, User } from 'lucide-react';

const DEFAULT_THUMBNAIL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%23eef2f7"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%2364748b" font-family="sans-serif" font-size="28">Video Preview</text></svg>';

const VideoCard = ({ video, onStatusUpdate, index = 0 }) => {
  const [imgError, setImgError] = useState(false);

  const commentPreview = String(video.remdReason ?? '').trim();
  const tags = Array.isArray(video.tags) ? video.tags : [];
  const isInterested = !video.notInterested;
  const durationMinutes = Math.max(1, Math.round(Number(video.duration || 320) / 60));
  const viewText = video.views
    ? `${(video.views / 10000).toFixed(video.views >= 100000 ? 1 : 2).replace(/\.0$/, '')}万`
    : `${(1.3 + (index % 5) * 0.6).toFixed(1)}万`;
  const likesText = video.likes || 800 + index * 97;

  const handlePlayClick = () => {
    if (video.url) {
      window.open(video.url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleStatusClick = (event, status) => {
    event.stopPropagation();
    onStatusUpdate(video.id, status);
  };

  return (
    <motion.article
      className="group h-full cursor-pointer"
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
      <div className="h-full rounded-[24px] border border-[#eef2f7] bg-white p-3 shadow-[0_18px_44px_rgba(148,163,184,0.14)] transition-[transform,border-color,box-shadow] duration-200 group-hover:-translate-y-1 group-hover:border-[#dbe4f0] group-hover:shadow-[0_26px_56px_rgba(148,163,184,0.22)] sm:p-4">
        <div className="relative overflow-hidden rounded-[22px] bg-[#f4f6fb]">
          {video.watched ? (
            <div className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-[#22c55e] px-3 py-1 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(34,197,94,0.28)]">
              <Eye className="mr-1 h-3.5 w-3.5" />
              已观看
            </div>
          ) : null}

          {video.notInterested ? (
            <div className="absolute left-3 top-3 z-10 inline-flex items-center rounded-full bg-[#ef4444] px-3 py-1 text-xs font-semibold text-white shadow-[0_8px_18px_rgba(239,68,68,0.24)]">
              <CircleX className="mr-1 h-3.5 w-3.5" />
              不感兴趣
            </div>
          ) : null}

          <div className="relative aspect-[16/9]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.36),transparent_42%),linear-gradient(180deg,transparent_60%,rgba(15,23,42,0.2))]" />
            <div className="absolute bottom-3 right-3 z-10 rounded-lg bg-black/65 px-2 py-1 text-xs font-semibold text-white">
              05:{String(durationMinutes).padStart(2, '0')}
            </div>
            <img
              src={imgError ? DEFAULT_THUMBNAIL : video.thumbnail || DEFAULT_THUMBNAIL}
              alt={video.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        <div className="px-1 pb-1 pt-4">
          <h3 className="line-clamp-2 text-[18px] font-extrabold leading-8 text-[#1e293b]">
            {video.title}
          </h3>

          <div className="mt-3 flex items-center gap-2 text-[15px] text-[#64748b]">
            <User className="h-4 w-4 text-[#ff8fb0]" />
            <span className="truncate">{video.upMaster || '未知 UP 主'}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-[15px] text-[#64748b]">
            <span className="inline-flex items-center gap-1.5">
              <Eye className="h-4 w-4" />
              {viewText}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ThumbsUp className="h-4 w-4" />
              {likesText}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-4 w-4" />
              2天前
            </span>
          </div>

          {commentPreview ? (
            <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#718096]">
              {commentPreview}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {video.category ? (
              <Link
                to={`/category/${encodeURIComponent(video.category)}`}
                onClick={(event) => event.stopPropagation()}
                className="rounded-full bg-[#f5f7fb] px-3 py-1 text-xs font-semibold text-[#4b5563] transition hover:bg-[#edf2f7]"
              >
                {video.category}
              </Link>
            ) : null}

            {video.weekId ? (
              <Link
                to={`/week/${encodeURIComponent(video.weekId)}`}
                onClick={(event) => event.stopPropagation()}
                className="rounded-full bg-[#f5f7fb] px-3 py-1 text-xs font-semibold text-[#4b5563] transition hover:bg-[#edf2f7]"
              >
                第{video.weekId}期
              </Link>
            ) : null}

            {tags.slice(0, 2).map((tag) => (
              <span key={tag} className="rounded-full bg-[#fff3f7] px-3 py-1 text-xs font-semibold text-[#ff6f96]">
                #{tag}
              </span>
            ))}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={(event) => handleStatusClick(event, { watched: !video.watched })}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                video.watched
                  ? 'bg-[#dcfce7] text-[#16a34a]'
                  : 'bg-[#f5f7fb] text-[#0ea5e9] hover:bg-[#eef6ff]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Eye className="h-4 w-4" />
                {video.watched ? '已观看' : '标记已看'}
              </span>
            </button>

            <button
              type="button"
              onClick={(event) => handleStatusClick(event, { notInterested: isInterested })}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                video.notInterested
                  ? 'bg-[#fee2e2] text-[#ef4444]'
                  : 'bg-[#f5f7fb] text-[#0ea5e9] hover:bg-[#eef6ff]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <Heart className={`h-4 w-4 ${video.notInterested ? 'fill-current' : ''}`} />
                {video.notInterested ? '撤销屏蔽' : '不感兴趣'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default VideoCard;
