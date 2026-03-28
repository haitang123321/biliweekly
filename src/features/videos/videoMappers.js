export const DEFAULT_PAGE_SIZE = 10;

export const normalizeVideo = (video = {}) => ({
  id: video.id ?? '',
  bvid: video.bvid ?? '',
  title: video.title ?? '未命名视频',
  thumbnail: video.thumbnail ?? '',
  views: video.views ?? 0,
  likes: video.likes ?? 0,
  upMaster: video.upMaster ?? '未知',
  category: String(video.category ?? '').trim() || '其他',
  categories: Array.isArray(video.categories) && video.categories.length > 0 ? video.categories : [String(video.category ?? '').trim() || '其他'],
  weekId: video.weekId ?? '',
  tags: Array.isArray(video.tags) ? video.tags : [],
  comments: Array.isArray(video.comments) ? video.comments : [],
  remdReason: video.remdReason ?? '',
  url: video.url ?? '',
  duration: video.duration ?? 0,
  watched: Boolean(video.watched),
  notInterested: Boolean(video.notInterested),
  note: video.note ?? '',
  publishedAt: video.publishedAt ?? null,
});

export const normalizeWeekOption = (week = {}) => ({
  number: week.number ?? '',
  name: week.name ?? `第${week.number ?? ''}期`,
  subject: week.subject ?? '',
});

export const buildVideoQueryParams = (filters = {}) => {
  const params = {
    page: Number(filters.page ?? 0),
    size: Number(filters.size ?? DEFAULT_PAGE_SIZE),
  };

  if (filters.category) {
    params.category = filters.category;
  }

  if (filters.weekId) {
    params.weekId = Number(filters.weekId);
  }

  if (typeof filters.watched === 'boolean') {
    params.watched = filters.watched;
  }

  if (typeof filters.notInterested === 'boolean') {
    params.notInterested = filters.notInterested;
  }

  return params;
};

export const parseBooleanParam = (value) => {
  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  return undefined;
};

export const readFiltersFromSearchParams = (searchParams) => {
  const page = Number(searchParams.get('page') ?? 0);
  const size = Number(searchParams.get('size') ?? DEFAULT_PAGE_SIZE);

  return {
    page: Number.isNaN(page) || page < 0 ? 0 : page,
    size: Number.isNaN(size) || size <= 0 ? DEFAULT_PAGE_SIZE : size,
    category: searchParams.get('category') || '',
    weekId: searchParams.get('weekId') || '',
    watched: parseBooleanParam(searchParams.get('watched')),
    notInterested: parseBooleanParam(searchParams.get('notInterested')),
  };
};

export const writeFiltersToSearchParams = (currentSearchParams, nextFilters) => {
  const searchParams = new URLSearchParams(currentSearchParams);

  const setOrDelete = (key, value) => {
    if (value === '' || value === undefined || value === null) {
      searchParams.delete(key);
      return;
    }

    searchParams.set(key, String(value));
  };

  setOrDelete('category', nextFilters.category);
  setOrDelete('weekId', nextFilters.weekId);
  setOrDelete('watched', nextFilters.watched);
  setOrDelete('notInterested', nextFilters.notInterested);
  setOrDelete('page', nextFilters.page);
  setOrDelete('size', nextFilters.size);

  return searchParams;
};
