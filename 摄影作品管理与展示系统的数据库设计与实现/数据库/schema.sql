-- 摄影作品管理与展示系统 - 数据库设计 (SQLite 语法)
-- 关注核心实体：摄影师、相册、作品、标签、评论、审计

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS photographers (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  name          TEXT NOT NULL,
  bio           TEXT,
  avatar_url    TEXT,
  contact       TEXT,
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS albums (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  title           TEXT NOT NULL,
  description     TEXT,
  cover_url       TEXT,
  photographer_id INTEGER NOT NULL REFERENCES photographers(id) ON DELETE CASCADE,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS photos (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  title           TEXT NOT NULL,
  url             TEXT NOT NULL,
  thumbnail_url   TEXT,
  description     TEXT,
  photographer_id INTEGER NOT NULL REFERENCES photographers(id) ON DELETE CASCADE,
  album_id        INTEGER REFERENCES albums(id) ON DELETE SET NULL,
  taken_at        DATE,
  location        TEXT,
  camera          TEXT,
  lens            TEXT,
  aperture        TEXT,
  shutter_speed   TEXT,
  iso             INTEGER,
  likes           INTEGER DEFAULT 0,
  views           INTEGER DEFAULT 0,
  created_at      DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tags (
  id    INTEGER PRIMARY KEY AUTOINCREMENT,
  name  TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS photo_tags (
  photo_id INTEGER NOT NULL REFERENCES photos(id) ON DELETE CASCADE,
  tag_id   INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (photo_id, tag_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  photo_id   INTEGER NOT NULL REFERENCES photos(id) ON DELETE CASCADE,
  author     TEXT,
  content    TEXT NOT NULL,
  rating     INTEGER CHECK (rating BETWEEN 1 AND 5),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audits (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  entity     TEXT NOT NULL,
  entity_id  INTEGER,
  action     TEXT NOT NULL,
  detail     TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 示例索引
CREATE INDEX IF NOT EXISTS idx_photos_album ON photos(album_id);
CREATE INDEX IF NOT EXISTS idx_photos_photographer ON photos(photographer_id);
CREATE INDEX IF NOT EXISTS idx_photo_tags_tag ON photo_tags(tag_id);

-- 示例数据
INSERT INTO photographers (name, bio, contact) VALUES
('林岑', '擅长城市夜景与光轨', 'lin.cen@example.com'),
('周槿', '自然与旅拍摄影师', 'zhou.jin@example.com'),
('唐婧', '胶片与纪实摄影爱好者', 'tang.jing@example.com');

INSERT INTO albums (title, description, photographer_id) VALUES
('城市之夜', '高架、霓虹与车流', 1),
('山野之光', '自然风光与露营生活', 2),
('日常纪实', '街头、人文与瞬间', 3);

INSERT INTO tags (name) VALUES
('夜景'), ('城市'), ('风光'), ('人文'), ('街拍'), ('黑白'), ('旅拍');

-- 作品与标签示例
INSERT INTO photos (title, url, description, photographer_id, album_id, taken_at, location, camera, lens, aperture, shutter_speed, iso, likes, views)
VALUES
('高架光轨', 'https://images.unsplash.com/photo-1508920198886-67d6c8ee5dc1', '城市车流与光轨', 1, 1, '2024-03-12', '上海', 'Sony A7 IV', '35mm f1.4', 'f/2.0', '1/15s', 400, 36, 180),
('山脊日出', 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee', '露营的清晨', 2, 2, '2024-05-02', '川西', 'Nikon Z7 II', '24-70mm f2.8', 'f/8', '1/160s', 64, 24, 150),
('地铁一瞥', 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df', '街头纪实的瞬间', 3, 3, '2024-01-18', '广州', 'Fujifilm X100V', '23mm', 'f/4', '1/125s', 800, 18, 90);

INSERT INTO photo_tags (photo_id, tag_id) VALUES
(1, 1), (1, 2), (1, 5),
(2, 3), (2, 7),
(3, 4), (3, 5), (3, 6);

INSERT INTO comments (photo_id, author, content, rating) VALUES
(1, '游客A', '光轨很干净，色彩漂亮', 5),
(2, '露营者', '晨雾和阳光层次很好', 4),
(3, '路人甲', '抓拍视角不错', 4);










