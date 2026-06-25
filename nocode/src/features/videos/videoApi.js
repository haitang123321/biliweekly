import { apiClient } from '@/lib/apiClient';
import { buildVideoQueryParams, DEFAULT_PAGE_SIZE, normalizeVideo, normalizeWeekOption } from './videoMappers';

const normalizeVideoListResponse = (response) => ({
  data: Array.isArray(response.data) ? response.data.map(normalizeVideo) : [],
  total: response.total ?? 0,
});

export const fetchVideos = async (filters = {}) => {
  const response = await apiClient.get('/videos', {
    params: buildVideoQueryParams(filters),
  });

  return normalizeVideoListResponse(response);
};

export const fetchAllVideos = async (filters = {}) => {
  const allVideos = [];
  let page = 0;
  let hasMore = true;
  const size = DEFAULT_PAGE_SIZE;

  while (hasMore) {
    const response = await fetchVideos({ ...filters, page, size });
    allVideos.push(...response.data);
    hasMore = allVideos.length < response.total && response.data.length === size;
    page += 1;
  }

  return allVideos;
};

export const fetchVideoDetail = async (id) => {
  const response = await apiClient.get(`/videos/${id}`);
  return normalizeVideo(response.data);
};

export const fetchVideosByWeek = async (weekId, page = 0, size = DEFAULT_PAGE_SIZE) => {
  const response = await apiClient.get(`/videos/week/${weekId}`, {
    params: { page, size },
  });
  return normalizeVideoListResponse(response);
};

export const fetchCategories = async () => {
  const response = await apiClient.get('/videos/categories');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchRawCategories = async () => {
  const response = await apiClient.get('/videos/categories/raw');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchWeeks = async (page = 0, size = DEFAULT_PAGE_SIZE) => {
  const response = await apiClient.get('/videos/weeks', {
    params: { page, size },
  });

  const weeks = Array.isArray(response.data) ? response.data.map(normalizeWeekOption) : [];

  return {
    weeks,
    total: response.total ?? 0,
    hasMore: page * size + weeks.length < (response.total ?? 0),
  };
};

export const fetchAllWeeks = async () => {
  const allWeeks = [];
  let page = 0;
  const size = DEFAULT_PAGE_SIZE;
  let hasMore = true;

  while (hasMore) {
    const response = await fetchWeeks(page, size);
    allWeeks.push(...response.weeks);
    hasMore = response.hasMore;
    page += 1;
  }

  return allWeeks;
};

export const updateVideoStatus = async (videoId, status) => {
  const payload = {};

  if (status.watched !== undefined) {
    payload.watched = status.watched;
  }

  if (status.notInterested !== undefined) {
    payload.notInterested = status.notInterested;
  }

  if (status.note !== undefined) {
    payload.note = status.note;
  }

  if (status.interestState !== undefined) {
    payload.interestState = status.interestState;
  }

  return apiClient.put(`/videos/mark/${videoId}`, payload);
};

export const recordVideoClickThrough = async (videoId) => apiClient.post(`/videos/${videoId}/click-through`);

export const createVideo = async (videoData) => {
  const response = await apiClient.post('/videos', videoData);
  return normalizeVideo(response.data);
};

export const deleteVideo = async (id) => apiClient.delete(`/videos/${id}`);

export const importWeeklyVideos = async (rawText) => {
  const response = await apiClient.post('/videos/import-weekly', { rawText });
  return response.data;
};

export const fetchAnalyticsOverview = async () => {
  const response = await apiClient.get('/analytics/overview');
  return response.data;
};

export const fetchAnalyticsCategoryDistribution = async () => {
  const response = await apiClient.get('/analytics/category-distribution');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchAnalyticsWeekTrend = async () => {
  const response = await apiClient.get('/analytics/week-trend');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchAnalyticsTopAuthors = async (limit = 5) => {
  const response = await apiClient.get('/analytics/top-authors', { params: { limit } });
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchNotifications = async (page = 0, size = 20) => {
  const response = await apiClient.get('/notifications', { params: { page, size } });
  return {
    data: Array.isArray(response.data) ? response.data : [],
    total: response.total ?? 0,
  };
};

export const fetchNotificationUnreadCount = async () => {
  const response = await apiClient.get('/notifications/unread-count');
  return response.data?.unreadCount ?? 0;
};

export const markNotificationRead = async (id) => apiClient.put(`/notifications/${id}/read`);

export const markAllNotificationsRead = async () => apiClient.put('/notifications/read-all');

export const fetchDemoSettings = async () => {
  const response = await apiClient.get('/demo/settings');
  return response.data;
};

export const updateDemoSettings = async (payload) => {
  const response = await apiClient.put('/demo/settings', payload);
  return response.data;
};

export const runWatchSyncDemo = async (payload) => {
  const response = await apiClient.post('/demo/watch-sync/run', payload);
  return response.data;
};

export const fetchWatchSyncBatches = async (page = 0, size = 20) => {
  const response = await apiClient.get('/demo/watch-sync/batches', { params: { page, size } });
  return {
    data: Array.isArray(response.data) ? response.data : [],
    total: response.total ?? 0,
  };
};
