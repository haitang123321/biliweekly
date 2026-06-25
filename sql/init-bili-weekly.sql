CREATE DATABASE IF NOT EXISTS bili_weekly
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE bili_weekly;

CREATE TABLE IF NOT EXISTS weekly (
  id BIGINT NOT NULL AUTO_INCREMENT,
  number INT NOT NULL,
  subject VARCHAR(255) DEFAULT NULL,
  name VARCHAR(255) DEFAULT NULL,
  label VARCHAR(255) DEFAULT NULL,
  publish_date DATE DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_weekly_number (number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS video (
  id BIGINT NOT NULL AUTO_INCREMENT,
  bvid VARCHAR(64) NOT NULL,
  title VARCHAR(255) DEFAULT NULL,
  author VARCHAR(255) DEFAULT NULL,
  cover VARCHAR(1024) DEFAULT NULL,
  play_count BIGINT DEFAULT 0,
  like_count BIGINT DEFAULT 0,
  reason TEXT,
  week_number INT DEFAULT NULL,
  url VARCHAR(1024) DEFAULT NULL,
  owner_mid BIGINT DEFAULT NULL,
  duration INT DEFAULT NULL,
  tname VARCHAR(255) DEFAULT NULL,
  tnamev2 VARCHAR(255) DEFAULT NULL,
  pid_name_v2 VARCHAR(255) DEFAULT NULL,
  pubdate BIGINT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_video_bvid (bvid),
  KEY idx_video_week_number (week_number),
  KEY idx_video_pubdate (pubdate),
  KEY idx_video_tname (tname),
  KEY idx_video_owner_mid (owner_mid),
  CONSTRAINT fk_video_weekly_number
    FOREIGN KEY (week_number) REFERENCES weekly (number)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS video_tags (
  video_id BIGINT NOT NULL,
  tag VARCHAR(255) NOT NULL,
  PRIMARY KEY (video_id, tag),
  KEY idx_video_tags_tag (tag),
  CONSTRAINT fk_video_tags_video
    FOREIGN KEY (video_id) REFERENCES video (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS video_category (
  id BIGINT NOT NULL AUTO_INCREMENT,
  video_id BIGINT NOT NULL,
  category VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_video_category_pair (video_id, category),
  KEY idx_video_category_video_id (video_id),
  KEY idx_video_category_category (category),
  CONSTRAINT fk_video_category_video
    FOREIGN KEY (video_id) REFERENCES video (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_mark (
  id BIGINT NOT NULL AUTO_INCREMENT,
  video_id BIGINT NOT NULL,
  watched TINYINT(1) DEFAULT 0,
  not_interested TINYINT(1) DEFAULT 0,
  note TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_mark_video_id (video_id),
  KEY idx_user_mark_watched (watched),
  KEY idx_user_mark_not_interested (not_interested),
  CONSTRAINT fk_user_mark_video
    FOREIGN KEY (video_id) REFERENCES video (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_favorites (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  video_id BIGINT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_favorites_user_video (user_id, video_id),
  KEY idx_user_favorites_user_id (user_id),
  KEY idx_user_favorites_video_id (video_id),
  CONSTRAINT fk_user_favorites_video
    FOREIGN KEY (video_id) REFERENCES video (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE user_mark
  ADD COLUMN IF NOT EXISTS watch_state VARCHAR(32) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS interest_state VARCHAR(32) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS watch_source VARCHAR(32) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS watch_synced_at DATETIME DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS click_count INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_clicked_at DATETIME DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS interest_score DOUBLE DEFAULT NULL;

CREATE TABLE IF NOT EXISTS category_group (
  code VARCHAR(64) NOT NULL,
  label VARCHAR(64) NOT NULL,
  sort_order INT DEFAULT NULL,
  PRIMARY KEY (code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS category_mapping_rule (
  id BIGINT NOT NULL AUTO_INCREMENT,
  source_field VARCHAR(64) NOT NULL,
  source_value VARCHAR(255) NOT NULL,
  group_code VARCHAR(64) NOT NULL,
  priority INT NOT NULL,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  KEY idx_category_mapping_rule_group_code (group_code),
  KEY idx_category_mapping_rule_source (source_field, source_value)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS video_category_snapshot (
  id BIGINT NOT NULL AUTO_INCREMENT,
  video_id BIGINT NOT NULL,
  primary_group VARCHAR(64) NOT NULL,
  secondary_label VARCHAR(255) DEFAULT NULL,
  rule_id BIGINT DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_video_category_snapshot_video (video_id),
  KEY idx_video_category_snapshot_primary_group (primary_group),
  CONSTRAINT fk_video_category_snapshot_video
    FOREIGN KEY (video_id) REFERENCES video (id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_notification (
  id BIGINT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  type VARCHAR(64) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  payload_json TEXT DEFAULT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  dedupe_key VARCHAR(128) DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  read_at DATETIME DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_user_notification_dedupe_key (dedupe_key),
  KEY idx_user_notification_user_read (user_id, is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS watch_sync_batch (
  id BIGINT NOT NULL AUTO_INCREMENT,
  source VARCHAR(32) NOT NULL,
  mode_name VARCHAR(32) NOT NULL,
  success_count INT DEFAULT 0,
  failure_count INT DEFAULT 0,
  matched_count INT DEFAULT 0,
  unmatched_count INT DEFAULT 0,
  sample_errors TEXT DEFAULT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_watch_sync_batch_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
