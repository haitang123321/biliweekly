import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, Heart } from 'lucide-react';

const DEFAULT_THUMBNAIL =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="%23f2f2f2"/><text x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%23606060" font-family="sans-serif" font-size="28">No Preview</text></svg>';

const VideoCard = ({ video, onStatusUpdate, index = 0 }) => {
  const [imgError, setImgError] = useState(false);

  const commentPreview = String(video.remdReason ?? '').trim();
  const tags = Array.isArray(video.tags) ? video.tags : [];
  const isInterested = !video.notInterested;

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
      <div className="h-full rounded-[22px] border border-[#e5e5e5] bg-white p-3 transition-[border-color,box-shadow,background-color] duration-200 group-hover:border-[#d7d7d7] group-hover:bg-[#fcfcfc] group-hover:shadow-[0_14px_28px_rgba(15,15,15,0.06)] sm:rounded-[24px] sm:p-4">
        <div className="flex gap-3 sm:grid sm:grid-cols-[minmax(196px,1fr)_minmax(196px,1fr)] sm:gap-4">
          <div className="w-[124px] shrink-0 sm:w-full">
            <h3 className="mb-2 line-clamp-2 text-[13px] font-semibold leading-5 text-[#0f0f0f] sm:text-[15px] sm:leading-6">
              {video.title}
            </h3>
            <div className="relative overflow-hidden rounded-2xl bg-[#f2f2f2] sm:aspect-video">
              <img
                src={imgError ? DEFAULT_THUMBNAIL : video.thumbnail || DEFAULT_THUMBNAIL}
                alt={video.title}
                className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                onError={() => setImgError(true)}
                referrerPolicy="no-referrer"
              />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 flex-col justify-between">
            <div className="min-w-0">
            <div className="mt-1 text-xs leading-5 text-[#606060] sm:text-sm">{video.upMaster || '未知 UP 主'}</div>

            {commentPreview ? (
              <p className="mt-2 hidden text-xs leading-5 text-[#555555] sm:line-clamp-2 md:block">
                {commentPreview}
              </p>
            ) : null}

            <div className="mt-2 flex flex-wrap items-center gap-2">
              {video.weekId ? (
                <Link
                  to={`/week/${encodeURIComponent(video.weekId)}`}
                  onClick={(event) => event.stopPropagation()}
                  className="rounded-full bg-[#ededed] px-2.5 py-1 text-[11px] font-medium text-[#333333] transition hover:bg-[#e2e2e2]"
                >
                  第 {video.weekId} 期
                </Link>
              ) : null}

              {video.category ? (
                <Link
                  to={`/category/${encodeURIComponent(video.category)}`}
                  onClick={(event) => event.stopPropagation()}
                  className="pill-pop rounded-full bg-[#ededed] px-2.5 py-1 text-[11px] font-medium text-[#333333] hover:bg-[#e2e2e2]"
                >
                  {video.category}
                </Link>
              ) : null}

              {tags.slice(0, 2).map((tag) => (
                <span key={tag} className="rounded-full bg-[#ededed] px-2.5 py-1 text-[11px] font-medium text-[#555555]">
                  {tag}
                </span>
              ))}

              {tags.length > 2 ? (
                <span className="rounded-full bg-[#f5f5f5] px-2.5 py-1 text-[11px] font-medium text-[#777777]">
                  +{tags.length - 2}
                </span>
              ) : null}
            </div>
          </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(event) => handleStatusClick(event, { watched: !video.watched })}
                aria-label={video.watched ? '已看' : '未看'}
                title={video.watched ? '已看' : '未看'}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition sm:px-3 sm:py-1.5 ${
                  video.watched ? 'bg-[#0f0f0f] text-white' : 'bg-[#ededed] text-[#7a7a7a] hover:bg-[#e2e2e2]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={(event) => handleStatusClick(event, { notInterested: isInterested })}
                aria-label={isInterested ? '感兴趣' : '不感兴趣'}
                title={isInterested ? '感兴趣' : '不感兴趣'}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition sm:px-3 sm:py-1.5 ${
                  isInterested ? 'bg-[#0f0f0f] text-white' : 'bg-[#ededed] text-[#7a7a7a] hover:bg-[#e2e2e2]'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isInterested ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
};

export default VideoCard;
