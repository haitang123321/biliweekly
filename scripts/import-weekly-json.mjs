#!/usr/bin/env node

import { promises as fs } from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);

const usage = `Usage:
  node scripts/import-weekly-json.mjs <input-path> [--output <sql-file>] [--database <db-name>]

Examples:
  node scripts/import-weekly-json.mjs ./data
  node scripts/import-weekly-json.mjs ./data --output ./sql/import-data.sql
  node scripts/import-weekly-json.mjs ./week-364.json --database bili_weekly
`;

if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
  console.log(usage);
  process.exit(args.length === 0 ? 1 : 0);
}

const readOption = (name, fallback = null) => {
  const index = args.indexOf(name);

  if (index === -1) {
    return fallback;
  }

  if (index === args.length - 1) {
    throw new Error(`Missing value for ${name}`);
  }

  return args[index + 1];
};

const inputPath = args[0];
const outputPath = readOption('--output');
const databaseName = readOption('--database', 'bili_weekly');

const toInt = (value, fallback = 0) => {
  const next = Number(value);
  return Number.isFinite(next) ? next : fallback;
};

const toDate = (unixSeconds) => {
  const seconds = toInt(unixSeconds, 0);
  if (seconds <= 0) {
    return null;
  }

  return new Date(seconds * 1000).toISOString().slice(0, 10);
};

const toNullableBigInt = (value) => {
  const next = Number(value);
  return Number.isFinite(next) && next > 0 ? Math.trunc(next) : null;
};

const firstNonBlank = (...values) => {
  for (const value of values) {
    const normalized = String(value ?? '').trim();
    if (normalized) {
      return normalized;
    }
  }

  return '';
};

const resolvePrimaryCategory = (value) => {
  const category = String(value ?? '').trim();
  return category || '其他';
};

const escapeSqlString = (value) =>
  String(value ?? '')
    .replaceAll('\\', '\\\\')
    .replaceAll("'", "\\'")
    .replaceAll('\u0000', '');

const sqlValue = (value) => {
  if (value === null || value === undefined) {
    return 'NULL';
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : 'NULL';
  }

  if (typeof value === 'boolean') {
    return value ? '1' : '0';
  }

  return `'${escapeSqlString(value)}'`;
};

const isJsonFile = (filePath) => filePath.toLowerCase().endsWith('.json');

const collectJsonFiles = async (targetPath) => {
  const stat = await fs.stat(targetPath);

  if (stat.isFile()) {
    return isJsonFile(targetPath) ? [targetPath] : [];
  }

  if (!stat.isDirectory()) {
    return [];
  }

  const entries = await fs.readdir(targetPath, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(targetPath, entry.name);
      if (entry.isDirectory()) {
        return collectJsonFiles(entryPath);
      }

      return isJsonFile(entryPath) ? [entryPath] : [];
    })
  );

  return files.flat().sort((left, right) => left.localeCompare(right, 'en'));
};

const parseWeeklyPayload = (rawText, sourcePath) => {
  let parsed;

  try {
    parsed = JSON.parse(rawText);
  } catch (error) {
    throw new Error(`${sourcePath}: JSON parse failed`);
  }

  if (parsed?.code !== 0 || !parsed?.data?.config || !Array.isArray(parsed?.data?.list)) {
    throw new Error(`${sourcePath}: unsupported structure, expected data.config and data.list`);
  }

  const config = parsed.data.config;
  const weekNumber = toInt(config.number, 0);

  if (weekNumber <= 0) {
    throw new Error(`${sourcePath}: invalid weekly number`);
  }

  return {
    sourcePath,
    weekly: {
      number: weekNumber,
      subject: String(config.subject ?? '').trim(),
      name: String(config.name ?? '').trim(),
      label: String(config.label ?? '').trim(),
      publishDate: toDate(config.stime),
    },
    videos: parsed.data.list.map((item, index) => {
      const bvid = String(item?.bvid ?? '').trim();

      if (!bvid) {
        throw new Error(`${sourcePath}: item ${index} is missing bvid`);
      }

      const title = String(item?.title ?? '').trim();
      const cover = firstNonBlank(item?.pic, item?.cover43, item?.first_frame);
      const author = String(item?.owner?.name ?? '').trim();
      const ownerMid = toNullableBigInt(item?.owner?.mid);
      const playCount = toInt(item?.stat?.view ?? item?.stat?.vv, 0);
      const likeCount = toInt(item?.stat?.like, 0);
      const duration = toInt(item?.duration, 0);
      const tname = String(item?.tname ?? '').trim();
      const tnamev2 = String(item?.tnamev2 ?? '').trim();
      const pidNameV2 = resolvePrimaryCategory(item?.pid_name_v2);
      const reason = String(item?.rcmd_reason ?? '').trim();
      const pubdate = toNullableBigInt(item?.pubdate ?? item?.ctime);
      const url = firstNonBlank(item?.short_link_v2, `https://www.bilibili.com/video/${bvid}`);

      return {
        bvid,
        title,
        cover,
        author,
        ownerMid,
        playCount,
        likeCount,
        reason,
        weekNumber,
        url,
        duration,
        tname,
        tnamev2,
        pidNameV2,
        pubdate,
        categories: [resolvePrimaryCategory(pidNameV2)],
      };
    }),
  };
};

const buildSql = (payloads) => {
  const weeklyByNumber = new Map();
  const videoByBvid = new Map();

  for (const payload of payloads) {
    weeklyByNumber.set(payload.weekly.number, payload.weekly);

    for (const video of payload.videos) {
      videoByBvid.set(video.bvid, video);
    }
  }

  const lines = [
    'SET NAMES utf8mb4;',
    `CREATE DATABASE IF NOT EXISTS \`${databaseName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    `USE \`${databaseName}\`;`,
    'START TRANSACTION;',
    '',
    '-- weekly',
  ];

  for (const weekly of [...weeklyByNumber.values()].sort((left, right) => left.number - right.number)) {
    lines.push(
      `INSERT INTO weekly (number, subject, name, label, publish_date) VALUES (${sqlValue(weekly.number)}, ${sqlValue(weekly.subject)}, ${sqlValue(weekly.name)}, ${sqlValue(weekly.label)}, ${sqlValue(weekly.publishDate)})`,
      'ON DUPLICATE KEY UPDATE',
      '  subject = VALUES(subject),',
      '  name = VALUES(name),',
      '  label = VALUES(label),',
      '  publish_date = VALUES(publish_date);',
      ''
    );
  }

  lines.push('-- video');

  for (const video of [...videoByBvid.values()].sort((left, right) => left.bvid.localeCompare(right.bvid, 'en'))) {
    lines.push(
      `INSERT INTO video (bvid, title, author, cover, play_count, like_count, reason, week_number, url, owner_mid, duration, tname, tnamev2, pid_name_v2, pubdate) VALUES (${sqlValue(video.bvid)}, ${sqlValue(video.title)}, ${sqlValue(video.author)}, ${sqlValue(video.cover)}, ${sqlValue(video.playCount)}, ${sqlValue(video.likeCount)}, ${sqlValue(video.reason)}, ${sqlValue(video.weekNumber)}, ${sqlValue(video.url)}, ${sqlValue(video.ownerMid)}, ${sqlValue(video.duration)}, ${sqlValue(video.tname)}, ${sqlValue(video.tnamev2)}, ${sqlValue(video.pidNameV2)}, ${sqlValue(video.pubdate)})`,
      'ON DUPLICATE KEY UPDATE',
      '  title = VALUES(title),',
      '  author = VALUES(author),',
      '  cover = VALUES(cover),',
      '  play_count = VALUES(play_count),',
      '  like_count = VALUES(like_count),',
      '  reason = VALUES(reason),',
      '  week_number = VALUES(week_number),',
      '  url = VALUES(url),',
      '  owner_mid = VALUES(owner_mid),',
      '  duration = VALUES(duration),',
      '  tname = VALUES(tname),',
      '  tnamev2 = VALUES(tnamev2),',
      '  pid_name_v2 = VALUES(pid_name_v2),',
      '  pubdate = VALUES(pubdate);',
      '',
      `DELETE vc FROM video_category vc INNER JOIN video v ON v.id = vc.video_id WHERE v.bvid = ${sqlValue(video.bvid)};`
    );

    for (const category of video.categories) {
      lines.push(
        `INSERT INTO video_category (video_id, category) SELECT id, ${sqlValue(category)} FROM video WHERE bvid = ${sqlValue(video.bvid)};`
      );
    }

    lines.push('');
  }

  lines.push('COMMIT;');
  return `${lines.join('\n')}\n`;
};

const main = async () => {
  const resolvedInput = path.resolve(process.cwd(), inputPath);
  const files = await collectJsonFiles(resolvedInput);

  if (files.length === 0) {
    throw new Error(`No JSON files found in ${resolvedInput}`);
  }

  const payloads = [];

  for (const filePath of files) {
    const rawText = await fs.readFile(filePath, 'utf8');
    payloads.push(parseWeeklyPayload(rawText, filePath));
  }

  const sql = buildSql(payloads);

  if (outputPath) {
    const resolvedOutput = path.resolve(process.cwd(), outputPath);
    await fs.mkdir(path.dirname(resolvedOutput), { recursive: true });
    await fs.writeFile(resolvedOutput, sql, 'utf8');
    console.log(`Generated SQL for ${files.length} JSON file(s): ${resolvedOutput}`);
    return;
  }

  process.stdout.write(sql);
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
