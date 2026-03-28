// src/services/videoService.js
import axios from 'axios';

// API 基础地址配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085/api';

const transformVideo = (video) => {
  if (!video) return video;
  
  return {
    id: video.id,
    bvid: video.bvid,
    title: video.title,
    thumbnail: video.cover ?? video.thumbnail ?? '',
    views: video.playCount ?? video.views ?? 0,
    likes: video.likeCount ?? video.likes ?? 0,
    upMaster: video.author ?? video.upMaster ?? '',
    category: video.categories?.[0] ?? video.category ?? '',
    weekId: video.weekNumber ?? video.weekId ?? '',
    tags: video.tags ?? [],
    comments: video.comments ?? [],
    remdReason: video.remd_reason ?? video.remdReason ?? video.reason ?? '',
    url: video.url ?? '',
    duration: video.duration ?? 0,
    isWatched: video.userMark?.isWatched ?? video.userMark?.watched ?? video.isWatched ?? false,
    isNotInterested: video.userMark?.isNotInterested ?? video.userMark?.notInterested ?? video.userMark?.not_interested ?? video.isNotInterested ?? false,
  };
};

const transformVideoData = (data) => {
  if (Array.isArray(data)) {
    return data.map(transformVideo);
  }
  return transformVideo(data);
};

const normalizeWeek = (item) => {
  if (typeof item === 'string' || typeof item === 'number') {
    return {
      number: item,
      name: String(item),
    };
  }

  if (item && typeof item === 'object') {
    return {
      number: item.number ?? item.weekNumber ?? item.id ?? item.value ?? '',
      name: item.name ?? item.subject ?? String(item.number ?? item.weekNumber ?? item.id ?? ''),
      subject: item.subject ?? '',
    };
  }

  return null;
};

// 创建 axios 实例
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

const apiRawClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器 - 添加 Token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiRawClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 修改响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    const resData = response.data;

    if (resData && typeof resData === 'object' && 'status' in resData) {
      if (resData.status === 'success') {
        return {
          data: transformVideoData(resData.data),
          total: resData.total,
        };
      }
      return Promise.reject(new Error(resData.message || '请求失败'));
    }

    if (Array.isArray(resData)) {
      return {
        data: transformVideoData(resData),
        total: resData.length,
      };
    }

    return { data: transformVideoData(resData) };
  },
  (error) => {
    console.error('API 错误:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

apiRawClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('API 错误:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

/**
 * 获取视频列表（分页 + 筛选）
 * GET /api/videos
 */
export const fetchVideos = async (filters = {}) => {
  const params = {
    page: filters.page || 0,
    size: filters.size || 10,
  };

  if (filters.category) {
    params.category = filters.category;
  }

  if (filters.weekId) {
    params.weekId = filters.weekId;
  }

  // 参数名映射：前端 isWatched -> 后端 watched
  if (filters.isWatched !== undefined) {
    params.watched = filters.isWatched;
  }

  // 参数名映射：前端 isNotInterested -> 后端 notInterested
  if (filters.isNotInterested !== undefined) {
    params.notInterested = filters.isNotInterested;
  }

  const response = await apiClient.get('/videos', { params });
  return response; // 返回 { data: [], total: 0 }
};

/**
 * 获取全部视频（用于统计等需要全量数据的场景）
 */
export const fetchAllVideos = async (filters = {}) => {
  const allVideos = [];
  let page = 0;
  const size = 100;
  let hasMore = true;

  while (hasMore) {
    const response = await apiClient.get('/videos', {
      params: { ...filters, page, size },
    });
    
    const videos = response.data || [];
    const total = response.total || 0;
    
    allVideos.push(...videos);
    hasMore = allVideos.length < total && videos.length === size;
    page++;
  }

  return allVideos;
};

/**
 * 获取视频详情
 * GET /api/videos/{id}
 */
export const fetchVideoDetail = async (id) => {
  const response = await apiClient.get(`/videos/${id}`);
  return response.data || response;
};

/**
 * 按期数获取视频
 * GET /api/videos/week/{weekNumber}
 */
export const fetchVideosByWeek = async (weekNumber) => {
  const response = await apiClient.get(`/videos/week/${weekNumber}`);
  return response;
};

/**
 * 获取分类列表（使用后端独立接口）
 * GET /api/videos/categories
 */
export const fetchCategories = async () => {
  const response = await apiRawClient.get('/videos/categories');
  
  const rawData = response?.data || response || [];
  
  // 提取分类名称（支持多种数据格式）
  return rawData.map(item => {
    if (typeof item === 'string') return item;
    if (typeof item === 'object') return item.name ?? item.category ?? item.value ?? item.id;
    return item;
  }).filter(Boolean);
};

/**
 * 获取期数列表（使用后端独立接口）
 * GET /api/videos/weeks
 */
// 获取期数列表（分页）
// src/services/videoService.js

/**
 * 获取期数列表（分页）
 * GET /api/videos/weeks
 */
export const fetchWeeks = async (page = 0, size = 10) => {
  const pageNum = typeof page === 'object' ? (page.pageParam ?? 0) : page;
  
  const response = await apiRawClient.get('/videos/weeks', {
    params: { page: pageNum, size: size },
  });
  
  const rawData = response?.data || [];
  
  // 提取期数 name 字段
  const weeks = rawData.map(normalizeWeek).filter(Boolean);
  
  return {
    weeks,
    total: response?.total || 0,
    hasMore: pageNum * size + rawData.length < (response?.total || 0),
  };
};

/**
 * 获取所有期数（一次性加载）
 */
export const fetchAllWeeks = async () => {
  const allWeeks = [];
  let page = 0;
  const size = 100;
  let hasMore = true;

  while (hasMore) {
    const response = await apiRawClient.get('/videos/weeks', {
      params: { page, size },
    });

    const rawData = response?.data || [];
    const total = response?.total || 0;

    allWeeks.push(...rawData.map(normalizeWeek).filter(Boolean));
    hasMore = allWeeks.length < total && rawData.length === size;
    page += 1;
  }

  return allWeeks;
};

// 新增：加载更多期数 ✅
export const loadMoreWeeks = async (currentPage, size = 20) => {
  return fetchWeeks(currentPage + 1, size);
};

/**
 * 更新视频标记状态
 * PUT /api/videos/mark/{videoId}
 */
export const updateVideoStatus = async (videoId, status) => {
  const markData = {};
  
  if (status.isWatched !== undefined) {
    markData.watched = status.isWatched;
  }
  
  if (status.isNotInterested !== undefined) {
    markData.not_interested = status.isNotInterested;
  }
  
  if (status.note !== undefined) {
    markData.note = status.note;
  }

  const response = await apiClient.put(`/videos/mark/${videoId}`, markData);
  return response.data || response;
};

/**
 * 创建视频
 * POST /api/videos
 */
export const createVideo = async (videoData) => {
  const response = await apiClient.post('/videos', videoData);
  return response.data || response;
};

/**
 * 删除视频
 * DELETE /api/videos/{id}
 */
export const deleteVideo = async (id) => {
  const response = await apiClient.delete(`/videos/${id}`);
  return response.data || response;
};

/**
 * 获取用户所有标记
 * GET /api/user/marks
 */
export const fetchUserMarks = async () => {
  const response = await apiClient.get('/user/marks');
  return response.data || response;
};

/**
 * 获取单个视频的用户标记
 * GET /api/user/marks/{videoId}
 */
export const fetchVideoMark = async (videoId) => {
  const response = await apiClient.get(`/user/marks/${videoId}`);
  return response.data || response;
};
