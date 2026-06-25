export const DEFAULT_PAGE_SIZE = 50;
export const ALL_CATEGORY_SENTINELS = ['全部分区', '全部分类'];

export const normalizeCategoryFilter = (value) => {
  const normalizedValue = String(value ?? '').trim();

  if (!normalizedValue || ALL_CATEGORY_SENTINELS.includes(normalizedValue)) {
    return '';
  }

  return normalizedValue;
};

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
  primaryGroup: String(video.primaryGroup ?? video.category ?? '').trim() || '综合其他',
  secondaryCategory: String(video.secondaryCategory ?? '').trim() || String(video.category ?? '').trim() || '综合其他',
  watchState: video.watchState ?? (video.watched ? 'WATCHED' : 'UNKNOWN'),
  interestState: video.interestState ?? (video.notInterested ? 'NOT_INTERESTED' : 'UNKNOWN'),
  watchSource: video.watchSource ?? '',
  interestScore: Number(video.interestScore ?? 0),
  clickCount: Number(video.clickCount ?? 0),
  favorite: Boolean(video.favorite),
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

  const normalizedCategory = normalizeCategoryFilter(filters.category);

  if (normalizedCategory) {
    params.category = normalizedCategory;
  }

  if (filters.q) {
    params.q = filters.q;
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

  if (filters.interestState) {
    params.interestState = filters.interestState;
  }

  if (filters.searchMode) {
    params.searchMode = filters.searchMode;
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
    q: searchParams.get('q') || '',
    category: normalizeCategoryFilter(searchParams.get('category')),
    weekId: searchParams.get('weekId') || '',
    watched: parseBooleanParam(searchParams.get('watched')),
    notInterested: parseBooleanParam(searchParams.get('notInterested')),
    interestState: searchParams.get('interestState') || '',
    searchMode: searchParams.get('searchMode') || 'sql_like',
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

  setOrDelete('q', nextFilters.q);
  setOrDelete('category', normalizeCategoryFilter(nextFilters.category));
  setOrDelete('weekId', nextFilters.weekId);
  setOrDelete('watched', nextFilters.watched);
  setOrDelete('notInterested', nextFilters.notInterested);
  setOrDelete('interestState', nextFilters.interestState);
  setOrDelete('searchMode', nextFilters.searchMode);
  setOrDelete('page', nextFilters.page);
  setOrDelete('size', nextFilters.size);

  return searchParams;
};
