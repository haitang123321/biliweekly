import { apiClient } from '@/lib/apiClient';
import { buildVideoQueryParams, normalizeVideo, normalizeWeekOption } from './videoMappers';
import { parseWeeklyImportPayload } from './videoImport';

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
  const size = 100;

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

export const fetchVideosByWeek = async (weekId) => {
  const response = await apiClient.get(`/videos/week/${weekId}`);
  return normalizeVideoListResponse(response);
};

export const fetchCategories = async () => {
  const response = await apiClient.get('/videos/categories');
  return Array.isArray(response.data) ? response.data : [];
};

export const fetchWeeks = async (page = 0, size = 10) => {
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
  const size = 100;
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

  return apiClient.put(`/videos/mark/${videoId}`, payload);
};

export const createVideo = async (videoData) => {
  const response = await apiClient.post('/videos', videoData);
  return normalizeVideo(response.data);
};

export const deleteVideo = async (id) => apiClient.delete(`/videos/${id}`);

export const importWeeklyVideos = async (rawText) => {
  const parsed = parseWeeklyImportPayload(rawText);
  const existingVideos = await fetchAllVideos();
  const existingBvids = new Set(
    existingVideos.map((video) => String(video?.bvid ?? '').trim()).filter(Boolean)
  );

  const result = {
    week: parsed.week,
    total: parsed.videos.length,
    imported: 0,
    skipped: 0,
    failed: 0,
    failures: [],
  };

  for (const video of parsed.videos) {
    if (existingBvids.has(video.bvid)) {
      result.skipped += 1;
      continue;
    }

    try {
      await createVideo(video);
      existingBvids.add(video.bvid);
      result.imported += 1;
    } catch (error) {
      result.failed += 1;
      result.failures.push({
        bvid: video.bvid,
        title: video.title,
        message: error.message || '导入失败',
      });
    }
  }

  return result;
};
