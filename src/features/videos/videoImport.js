const getUnixMillis = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value) || value <= 0) {
    return null;
  }

  return value * 1000;
};

const toIsoString = (value) => {
  const millis = getUnixMillis(value);

  return millis ? new Date(millis).toISOString() : null;
};

const dedupeStrings = (values = []) =>
  [...new Set(values.map((value) => String(value ?? '').trim()).filter(Boolean))];

const normalizeImportedVideo = (item, config) => {
  const bvid = String(item?.bvid ?? '').trim();

  if (!bvid) {
    throw new Error('存在缺少 bvid 的视频条目');
  }

  return {
    bvid,
    title: item?.title ?? '未命名视频',
    thumbnail: item?.pic ?? item?.cover43 ?? item?.first_frame ?? '',
    views: item?.stat?.view ?? item?.stat?.vv ?? 0,
    likes: item?.stat?.like ?? 0,
    upMaster: item?.owner?.name ?? '未知',
    category: item?.tname ?? item?.tnamev2 ?? item?.pid_name_v2 ?? '',
    categories: dedupeStrings([item?.pid_name_v2, item?.tname, item?.tnamev2]),
    weekId: config?.number ?? '',
    weekName: config?.name ?? '',
    weekLabel: config?.label ?? '',
    weekSubject: config?.subject ?? '',
    tags: [],
    comments: [],
    remdReason: item?.rcmd_reason ?? '',
    url: item?.short_link_v2 ?? (bvid ? `https://www.bilibili.com/video/${bvid}` : ''),
    duration: item?.duration ?? 0,
    watched: false,
    notInterested: false,
    note: '',
    publishedAt: toIsoString(item?.pubdate ?? item?.ctime),
    sourceAid: item?.aid ?? null,
    sourceCid: item?.cid ?? null,
  };
};

export const parseWeeklyImportPayload = (rawText) => {
  let parsed;

  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    throw new Error('JSON 解析失败，请粘贴完整接口内容');
  }

  if (parsed?.code !== 0 || !parsed?.data || !parsed?.data?.config || !Array.isArray(parsed?.data?.list)) {
    throw new Error('接口结构不符合预期，缺少 data.config 或 data.list');
  }

  const config = parsed.data.config;
  const videos = parsed.data.list.map((item) => normalizeImportedVideo(item, config));

  return {
    week: {
      number: config.number ?? '',
      name: config.name ?? `第${config.number ?? ''}期`,
      label: config.label ?? '',
      subject: config.subject ?? '',
      reminder: parsed.data.reminder ?? '',
      startAt: toIsoString(config.stime),
      endAt: toIsoString(config.etime),
      mediaId: config.media_id ?? null,
    },
    videos,
  };
};
