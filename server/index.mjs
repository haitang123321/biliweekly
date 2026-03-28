import { createServer } from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseWeeklyImportPayload } from './weeklyImport.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, 'database.json');
const PORT = Number(process.env.PORT || 8085);

const sendJson = (response, statusCode, payload) => {
  response.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
  });
  response.end(JSON.stringify(payload));
};

const success = (data, extra = {}) => ({ status: 'success', data, ...extra });
const failure = (message) => ({ status: 'error', message });

const readBody = async (request) =>
  new Promise((resolve, reject) => {
    let raw = '';

    request.on('data', (chunk) => {
      raw += chunk;
    });

    request.on('end', () => resolve(raw));
    request.on('error', reject);
  });

const readDatabase = async () => {
  const raw = await fs.readFile(DATA_FILE, 'utf8');
  const parsed = JSON.parse(raw);

  return {
    weekly: Array.isArray(parsed.weekly) ? parsed.weekly : [],
    videos: Array.isArray(parsed.videos) ? parsed.videos : [],
  };
};

const writeDatabase = async (data) => {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
};

const DEFAULT_PAGE_SIZE = 50;

const resolvePrimaryCategory = (value) => {
  const category = String(value ?? '').trim();
  return category || '其他';
};

const normalizeVideoForClient = (video) => ({
  id: video.id,
  bvid: video.bvid,
  title: video.title,
  thumbnail: video.cover,
  views: video.play_count,
  likes: video.like_count,
  upMaster: video.author,
  category: resolvePrimaryCategory(video.pid_name_v2),
  categories: [resolvePrimaryCategory(video.pid_name_v2)],
  weekId: video.week_number,
  tags: [],
  comments: [],
  remdReason: video.rcmd_reason,
  url: video.url,
  duration: video.duration,
  watched: Boolean(video.watched),
  notInterested: Boolean(video.notInterested),
  note: video.note ?? '',
  publishedAt: video.pubdate,
});

const normalizeWeekForClient = (weekly) => ({
  number: weekly.number,
  name: weekly.name || `第${weekly.number}期`,
  subject: weekly.subject || '',
});

const paginate = (items, page, size) => {
  const start = page * size;
  return items.slice(start, start + size);
};

const sortVideos = (videos) =>
  [...videos].sort((left, right) => {
    const rightTime = right.pubdate ? new Date(right.pubdate).getTime() : 0;
    const leftTime = left.pubdate ? new Date(left.pubdate).getTime() : 0;

    if (rightTime !== leftTime) {
      return rightTime - leftTime;
    }

    return right.id - left.id;
  });

const filterVideos = (videos, searchParams) => {
  const category = String(searchParams.get('category') || '').trim();
  const weekId = String(searchParams.get('weekId') || '').trim();
  const watched = searchParams.get('watched');
  const notInterested = searchParams.get('notInterested');

  return videos.filter((video) => {
    if (category) {
      if (resolvePrimaryCategory(video.pid_name_v2) !== category) {
        return false;
      }
    }

    if (weekId && String(video.week_number) !== weekId) {
      return false;
    }

    if (watched !== null && String(Boolean(video.watched)) !== watched) {
      return false;
    }

    if (notInterested !== null && String(Boolean(video.notInterested)) !== notInterested) {
      return false;
    }

    return true;
  });
};

const handleImportWeekly = async (request, response) => {
  const rawBody = await readBody(request);
  const body = rawBody ? JSON.parse(rawBody) : {};
  const rawText = String(body.rawText ?? '').trim();

  if (!rawText) {
    sendJson(response, 400, failure('缺少 rawText'));
    return;
  }

  const imported = parseWeeklyImportPayload(rawText);
  const database = await readDatabase();

  const existingWeekly = database.weekly.find((item) => item.number === imported.weekly.number);
  if (existingWeekly) {
    existingWeekly.subject = imported.weekly.subject;
    existingWeekly.name = imported.weekly.name;
    existingWeekly.label = imported.weekly.label;
    existingWeekly.publish_date = imported.weekly.publish_date;
  } else {
    const nextWeeklyId = database.weekly.reduce((maxId, item) => Math.max(maxId, item.id || 0), 0) + 1;
    database.weekly.push({
      id: nextWeeklyId,
      ...imported.weekly,
    });
  }

  const existingByBvid = new Map(database.videos.map((video) => [video.bvid, video]));
  let importedCount = 0;
  let updatedCount = 0;

  for (const video of imported.videos) {
    const current = existingByBvid.get(video.bvid);

    if (current) {
      current.title = video.title;
      current.cover = video.cover;
      current.author = video.author;
      current.author_mid = video.author_mid;
      current.play_count = video.play_count;
      current.like_count = video.like_count;
      current.duration = video.duration;
      current.tname = video.tname;
      current.tname_v2 = video.tname_v2;
      current.pid_name_v2 = video.pid_name_v2;
      current.rcmd_reason = video.rcmd_reason;
      current.week_number = video.week_number;
      current.pubdate = video.pubdate;
      current.url = video.url;
      updatedCount += 1;
      continue;
    }

    const nextVideoId = database.videos.reduce((maxId, item) => Math.max(maxId, item.id || 0), 0) + 1;
    const nextVideo = {
      id: nextVideoId,
      ...video,
      watched: false,
      notInterested: false,
      note: '',
    };

    database.videos.push(nextVideo);
    existingByBvid.set(nextVideo.bvid, nextVideo);
    importedCount += 1;
  }

  await writeDatabase(database);

  sendJson(
    response,
    200,
    success({
      week: imported.weekly,
      total: imported.videos.length,
      imported: importedCount,
      updated: updatedCount,
      skipped: 0,
    })
  );
};

const server = createServer(async (request, response) => {
  if (!request.url) {
    sendJson(response, 404, failure('未找到接口'));
    return;
  }

  if (request.method === 'OPTIONS') {
    sendJson(response, 204, {});
    return;
  }

  const url = new URL(request.url, `http://${request.headers.host}`);
  const pathname = url.pathname;

  try {
    if (request.method === 'GET' && pathname === '/api/videos') {
      const database = await readDatabase();
      const page = Number(url.searchParams.get('page') ?? 0);
      const size = Number(url.searchParams.get('size') ?? DEFAULT_PAGE_SIZE);
      const filtered = sortVideos(filterVideos(database.videos, url.searchParams));
      const items = paginate(filtered, page, size).map(normalizeVideoForClient);

      sendJson(response, 200, success(items, { total: filtered.length }));
      return;
    }

    if (request.method === 'GET' && pathname.startsWith('/api/videos/week/')) {
      const weekNumber = pathname.split('/').pop();
      const database = await readDatabase();
      const page = Number(url.searchParams.get('page') ?? 0);
      const size = Number(url.searchParams.get('size') ?? DEFAULT_PAGE_SIZE);
      const filtered = sortVideos(database.videos.filter((video) => String(video.week_number) === String(weekNumber)));
      const items = paginate(filtered, page, size);

      sendJson(response, 200, success(items.map(normalizeVideoForClient), { total: filtered.length }));
      return;
    }

    if (request.method === 'GET' && pathname === '/api/videos/weeks') {
      const database = await readDatabase();
      const page = Number(url.searchParams.get('page') ?? 0);
      const size = Number(url.searchParams.get('size') ?? DEFAULT_PAGE_SIZE);
      const weeks = [...database.weekly].sort((left, right) => right.number - left.number);
      const items = paginate(weeks, page, size).map(normalizeWeekForClient);

      sendJson(response, 200, success(items, { total: weeks.length }));
      return;
    }

    if (request.method === 'GET' && pathname === '/api/videos/categories') {
      const database = await readDatabase();
      const categories = [
        ...new Set(
          database.videos
            .map((video) => resolvePrimaryCategory(video.pid_name_v2))
        ),
      ]
        .filter(Boolean)
        .sort((left, right) => left.localeCompare(right, 'zh-Hans-CN'));

      sendJson(response, 200, success(categories));
      return;
    }

    if (request.method === 'GET' && pathname.startsWith('/api/videos/')) {
      const id = Number(pathname.split('/').pop());
      const database = await readDatabase();
      const video = database.videos.find((item) => item.id === id);

      if (!video) {
        sendJson(response, 404, failure('视频不存在'));
        return;
      }

      sendJson(response, 200, success(normalizeVideoForClient(video)));
      return;
    }

    if (request.method === 'POST' && pathname === '/api/videos/import-weekly') {
      await handleImportWeekly(request, response);
      return;
    }

    if (request.method === 'POST' && pathname === '/api/videos') {
      const rawBody = await readBody(request);
      const body = rawBody ? JSON.parse(rawBody) : {};
      const database = await readDatabase();
      const nextVideoId = database.videos.reduce((maxId, item) => Math.max(maxId, item.id || 0), 0) + 1;
      const nextVideo = {
        id: nextVideoId,
        bvid: body.bvid ?? '',
        title: body.title ?? '',
        cover: body.cover ?? body.thumbnail ?? '',
        author: body.author ?? body.upMaster ?? '',
        author_mid: Number(body.author_mid ?? 0),
        play_count: Number(body.play_count ?? body.views ?? 0),
        like_count: Number(body.like_count ?? body.likes ?? 0),
        duration: Number(body.duration ?? 0),
        tname: body.tname ?? body.category ?? '',
        tname_v2: body.tname_v2 ?? '',
        pid_name_v2: body.pid_name_v2 ?? '其他',
        rcmd_reason: body.rcmd_reason ?? body.remdReason ?? '',
        week_number: Number(body.week_number ?? body.weekId ?? 0),
        pubdate: body.pubdate ?? body.publishedAt ?? null,
        url: body.url ?? '',
        watched: Boolean(body.watched),
        notInterested: Boolean(body.notInterested),
        note: body.note ?? '',
      };

      database.videos.push(nextVideo);
      await writeDatabase(database);
      sendJson(response, 200, success(normalizeVideoForClient(nextVideo)));
      return;
    }

    if (request.method === 'PUT' && pathname.startsWith('/api/videos/mark/')) {
      const id = Number(pathname.split('/').pop());
      const rawBody = await readBody(request);
      const body = rawBody ? JSON.parse(rawBody) : {};
      const database = await readDatabase();
      const video = database.videos.find((item) => item.id === id);

      if (!video) {
        sendJson(response, 404, failure('视频不存在'));
        return;
      }

      if ('watched' in body) {
        video.watched = Boolean(body.watched);
      }

      if ('notInterested' in body) {
        video.notInterested = Boolean(body.notInterested);
      }

      if ('note' in body) {
        video.note = String(body.note ?? '');
      }

      await writeDatabase(database);
      sendJson(response, 200, success(normalizeVideoForClient(video)));
      return;
    }

    sendJson(response, 404, failure('未找到接口'));
  } catch (error) {
    sendJson(response, 500, failure(error.message || '服务异常'));
  }
});

server.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`);
});
