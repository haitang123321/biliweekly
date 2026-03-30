import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Eye, MessageCircle, Play, ThumbsUp, XCircle } from 'lucide-react';

const DEFAULT_THUMBNAIL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%23e2e8f0"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23475569" font-family="sans-serif" font-size="28">No Preview</text></svg>';

const VideoCard = ({ video, onStatusUpdate, index = 0 }) => {
  const [imgError, setImgError] = useState(false);

  const commentPreview = String(video.remdReason ?? '').trim() || '';
  const tags = Array.isArray(video.tags) ? video.tags : [];

  const handlePlayClick = () => {
    if (video.url) {
      window.open(video.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.div
      className="interactive-lift group cursor-pointer overflow-hidden rounded-[24px] border border-white/70 bg-white/88 shadow-[0_14px_34px_rgba(15,23,42,0.08)]"
      onClick={handlePlayClick}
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
      <div className="md:hidden">
        <div className="flex gap-3 p-3">
          <div className="relative h-28 w-32 shrink-0 overflow-hidden rounded-[18px]">
            <img
              src={imgError ? DEFAULT_THUMBNAIL : video.thumbnail || DEFAULT_THUMBNAIL}
              alt={video.title}
              className="h-full w-full object-cover"
              onError={() => setImgError(true)}
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/10">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 backdrop-blur">
                <Play className="h-5 w-5 text-slate-900" />
              </div>
            </div>
            {video.watched ? (
              <div className="absolute left-2 top-2 z-20">
                <CheckCircle className="h-5 w-5 rounded-full bg-white text-green-500" />
              </div>
            ) : null}
            {!video.watched && video.notInterested ? (
              <div className="absolute left-2 top-2 z-20">
                <XCircle className="h-5 w-5 rounded-full bg-white text-red-500" />
              </div>
            ) : null}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {video.category ? (
                <Link
                  to={`/category/${encodeURIComponent(video.category)}`}
                  onClick={(event) => event.stopPropagation()}
                  className="pill-pop rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white shadow-md"
                >
                  {video.category}
                </Link>
              ) : null}
              {video.weekId ? (
                <Link
                  to={`/week/${encodeURIComponent(video.weekId)}`}
                  onClick={(event) => event.stopPropagation()}
                  className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                >
                  第{video.weekId}期
                </Link>
              ) : null}
            </div>

            <h3 className="mt-2 line-clamp-2 text-sm font-semibold leading-5 text-slate-800">{video.title}</h3>
            <div className="mt-2 text-xs text-slate-500">UP 主：{video.upMaster}</div>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <div className="flex items-center">
                <Eye className="mr-1 h-3.5 w-3.5" />
                {video.views.toLocaleString()}
              </div>
              <div className="flex items-center">
                <ThumbsUp className="mr-1 h-3.5 w-3.5" />
                {video.likes.toLocaleString()}
              </div>
            </div>
            {tags.length > 0 ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="pill-pop rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-600">
                    {tag}
                  </span>
                ))}
                {tags.length > 4 ? <span className="rounded-full bg-slate-100 px-2 py-1 text-[11px] text-slate-500">+{tags.length - 4}</span> : null}
              </div>
            ) : null}
          </div>
        </div>

        {commentPreview ? (
          <div className="px-3 pb-3">
            <div className="rounded-2xl border border-slate-100 bg-slate-50/90 p-3 text-xs leading-5 text-slate-700">
              <div className="mb-1 flex items-center text-xs font-medium text-slate-600">
                <MessageCircle className="mr-1 h-3.5 w-3.5" />
                推荐理由
              </div>
              {commentPreview}
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2 px-3 pb-3">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onStatusUpdate(video.id, { watched: !video.watched });
            }}
            className={`interactive-lift rounded-2xl px-3 py-2 text-sm font-medium ${
              video.watched ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
            }`}
          >
            {video.watched ? '已观看' : '标记已看'}
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onStatusUpdate(video.id, { notInterested: !video.notInterested });
            }}
            className={`interactive-lift rounded-2xl px-3 py-2 text-sm font-medium ${
              video.notInterested ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
            }`}
          >
            不感兴趣
          </button>
        </div>
      </div>

      <div className="hidden md:block">
        <div className="relative overflow-hidden">
          <img
            src={imgError ? DEFAULT_THUMBNAIL : video.thumbnail || DEFAULT_THUMBNAIL}
            alt={video.title}
            className="h-48 w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
            onError={() => setImgError(true)}
            referrerPolicy="no-referrer"
          />

          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/5 transition-all duration-300 group-hover:bg-slate-950/30">
            <div className="flex scale-75 items-center justify-center rounded-full bg-white/20 opacity-0 backdrop-blur-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100">
              <div className="flex h-16 w-16 items-center justify-center rounded-full">
                <Play className="h-8 w-8 text-white" />
              </div>
            </div>
          </div>

          {video.category ? (
            <div className="absolute right-2 top-2 z-20">
              <Link
                to={`/category/${encodeURIComponent(video.category)}`}
                onClick={(event) => event.stopPropagation()}
                className="pill-pop rounded-full bg-blue-600 px-3 py-1 text-xs font-medium text-white shadow-md"
              >
                {video.category}
              </Link>
            </div>
          ) : null}

          {video.watched ? (
            <div className="absolute left-2 top-2 z-20">
              <CheckCircle className="h-6 w-6 rounded-full bg-white text-green-500" />
            </div>
          ) : null}

          {!video.watched && video.notInterested ? (
            <div className="absolute left-2 top-2 z-20">
              <XCircle className="h-6 w-6 rounded-full bg-white text-red-500" />
            </div>
          ) : null}
        </div>

        <div className="p-4 sm:p-5">
          <div className="mb-2 flex items-start justify-between gap-3">
            <h3 className="line-clamp-2 text-base font-semibold leading-6 text-slate-800 transition-colors duration-200 group-hover:text-blue-700">
              {video.title}
            </h3>
            {video.weekId ? (
              <Link
                to={`/week/${encodeURIComponent(video.weekId)}`}
                onClick={(event) => event.stopPropagation()}
                className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
              >
                第{video.weekId}期
              </Link>
            ) : null}
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <span key={tag} className="pill-pop rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                {tag}
              </span>
            ))}
          </div>

          <div className="mb-3 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span className="truncate">UP 主：{video.upMaster}</span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <div className="flex items-center">
                <Eye className="mr-1 h-4 w-4" />
                {video.views.toLocaleString()}
              </div>
              <div className="flex items-center">
                <ThumbsUp className="mr-1 h-4 w-4" />
                {video.likes.toLocaleString()}
              </div>
            </div>
          </div>

          {commentPreview ? (
            <div className="mb-3">
              <div className="mb-1 flex items-center text-sm text-slate-600">
                <MessageCircle className="mr-1 h-4 w-4" />
                推荐理由
              </div>
              <div className="rounded-2xl border border-slate-100 bg-slate-50/90 p-3 text-sm text-slate-700">
                {commentPreview}
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onStatusUpdate(video.id, { watched: !video.watched });
              }}
              className={`interactive-lift flex-1 rounded-2xl px-3 py-2 text-sm font-medium ${
                video.watched ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {video.watched ? '已观看' : '标记已看'}
            </button>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onStatusUpdate(video.id, { notInterested: !video.notInterested });
              }}
              className={`interactive-lift flex-1 rounded-2xl px-3 py-2 text-sm font-medium ${
                video.notInterested ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'
              }`}
            >
              不感兴趣
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default VideoCard;
