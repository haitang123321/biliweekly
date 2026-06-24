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

const toInt = (value, fallback = 0) => {
  const next = Number(value);

  return Number.isFinite(next) ? next : fallback;
};

const resolvePrimaryCategory = (value) => {
  const category = String(value ?? '').trim();
  return category || '其他';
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

  return {
    weekly: {
      number: toInt(config.number, 0),
      subject: String(config.subject ?? '').trim(),
      name: String(config.name ?? '').trim(),
      label: String(config.label ?? '').trim(),
      publish_date: toIsoString(config.stime),
    },
    videos: parsed.data.list.map((item) => {
      const bvid = String(item?.bvid ?? '').trim();

      if (!bvid) {
        throw new Error('存在缺少 bvid 的视频条目');
      }

      return {
        bvid,
        title: String(item?.title ?? '未命名视频').trim(),
        cover: String(item?.pic ?? item?.cover43 ?? item?.first_frame ?? '').trim(),
        author: String(item?.owner?.name ?? '未知').trim(),
        author_mid: toInt(item?.owner?.mid, 0),
        play_count: toInt(item?.stat?.view ?? item?.stat?.vv, 0),
        like_count: toInt(item?.stat?.like, 0),
        duration: toInt(item?.duration, 0),
        tname: String(item?.tname ?? '').trim(),
        tname_v2: String(item?.tnamev2 ?? '').trim(),
        pid_name_v2: resolvePrimaryCategory(item?.pid_name_v2),
        rcmd_reason: String(item?.rcmd_reason ?? '').trim(),
        week_number: toInt(config.number, 0),
        pubdate: toIsoString(item?.pubdate ?? item?.ctime),
        url: String(item?.short_link_v2 ?? `https://www.bilibili.com/video/${bvid}`).trim(),
      };
    }),
  };
};
