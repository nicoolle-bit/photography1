-- 摄影作品管理与展示系统 - SQL Server 版本
-- 注意：SQL Server 不支持 SQLite 的 PRAGMA / AUTOINCREMENT / DATETIME DEFAULT CURRENT_TIMESTAMP 等语法。
-- 本脚本适配 SQL Server，可在 SSMS 直接执行（建议逐批次执行，或保留 GO 分隔）。

/* 清理旧表（按外键依赖顺序）*/
IF OBJECT_ID('dbo.photo_tags', 'U') IS NOT NULL DROP TABLE dbo.photo_tags;
IF OBJECT_ID('dbo.comments', 'U') IS NOT NULL DROP TABLE dbo.comments;
IF OBJECT_ID('dbo.photos', 'U') IS NOT NULL DROP TABLE dbo.photos;
IF OBJECT_ID('dbo.albums', 'U') IS NOT NULL DROP TABLE dbo.albums;
IF OBJECT_ID('dbo.tags', 'U') IS NOT NULL DROP TABLE dbo.tags;
IF OBJECT_ID('dbo.photographers', 'U') IS NOT NULL DROP TABLE dbo.photographers;
IF OBJECT_ID('dbo.audits', 'U') IS NOT NULL DROP TABLE dbo.audits;
GO

CREATE TABLE dbo.photographers (
  id           INT IDENTITY(1,1) PRIMARY KEY,
  name         NVARCHAR(100) NOT NULL,
  bio          NVARCHAR(500) NULL,
  avatar_url   NVARCHAR(500) NULL,
  contact      NVARCHAR(200) NULL,
  created_at   DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE dbo.albums (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  title           NVARCHAR(200) NOT NULL,
  description     NVARCHAR(500) NULL,
  cover_url       NVARCHAR(500) NULL,
  photographer_id INT NULL,
  created_at      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT fk_albums_photographer
    FOREIGN KEY (photographer_id) REFERENCES dbo.photographers(id) ON DELETE SET NULL
);
GO

CREATE TABLE dbo.photos (
  id              INT IDENTITY(1,1) PRIMARY KEY,
  title           NVARCHAR(200) NOT NULL,
  url             NVARCHAR(800) NOT NULL,
  thumbnail_url   NVARCHAR(800) NULL,
  description     NVARCHAR(800) NULL,
  photographer_id INT NOT NULL,
  album_id        INT NULL,
  taken_at        DATE NULL,
  location        NVARCHAR(200) NULL,
  camera          NVARCHAR(100) NULL,
  lens            NVARCHAR(100) NULL,
  aperture        NVARCHAR(50) NULL,
  shutter_speed   NVARCHAR(50) NULL,
  iso             INT NULL,
  likes           INT NOT NULL DEFAULT 0,
  views           INT NOT NULL DEFAULT 0,
  created_at      DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT fk_photos_photographer
    FOREIGN KEY (photographer_id) REFERENCES dbo.photographers(id) ON DELETE CASCADE,
  CONSTRAINT fk_photos_album
    FOREIGN KEY (album_id) REFERENCES dbo.albums(id) ON DELETE SET NULL
);
GO

CREATE TABLE dbo.tags (
  id    INT IDENTITY(1,1) PRIMARY KEY,
  name  NVARCHAR(100) NOT NULL UNIQUE
);
GO

CREATE TABLE dbo.photo_tags (
  photo_id INT NOT NULL,
  tag_id   INT NOT NULL,
  CONSTRAINT pk_photo_tags PRIMARY KEY (photo_id, tag_id),
  CONSTRAINT fk_pt_photo FOREIGN KEY (photo_id) REFERENCES dbo.photos(id) ON DELETE CASCADE,
  CONSTRAINT fk_pt_tag FOREIGN KEY (tag_id) REFERENCES dbo.tags(id) ON DELETE CASCADE
);
GO

CREATE TABLE dbo.comments (
  id         INT IDENTITY(1,1) PRIMARY KEY,
  photo_id   INT NOT NULL,
  author     NVARCHAR(100) NULL,
  content    NVARCHAR(800) NOT NULL,
  rating     INT NULL CHECK (rating BETWEEN 1 AND 5),
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
  CONSTRAINT fk_comments_photo FOREIGN KEY (photo_id) REFERENCES dbo.photos(id) ON DELETE CASCADE
);
GO

CREATE TABLE dbo.audits (
  id         INT IDENTITY(1,1) PRIMARY KEY,
  entity     NVARCHAR(100) NOT NULL,
  entity_id  INT NULL,
  action     NVARCHAR(100) NOT NULL,
  detail     NVARCHAR(MAX) NULL,
  created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

/* 索引 */
CREATE INDEX idx_photos_album ON dbo.photos (album_id);
CREATE INDEX idx_photos_photographer ON dbo.photos (photographer_id);
CREATE INDEX idx_photo_tags_tag ON dbo.photo_tags (tag_id);
GO

/* 示例数据 */
INSERT INTO dbo.photographers (name, bio, contact) VALUES
(N'林岑', N'擅长城市夜景与光轨', N'lin.cen@example.com'),
(N'周槿', N'自然与旅拍摄影师', N'zhou.jin@example.com'),
(N'唐婧', N'胶片与纪实摄影爱好者', N'tang.jing@example.com');
GO

INSERT INTO dbo.albums (title, description, photographer_id) VALUES
(N'城市之夜', N'高架、霓虹与车流', 1),
(N'山野之光', N'自然风光与露营生活', 2),
(N'日常纪实', N'街头、人文与瞬间', 3);
GO

INSERT INTO dbo.tags (name) VALUES
(N'夜景'), (N'城市'), (N'风光'), (N'人文'), (N'街拍'), (N'黑白'), (N'旅拍');
GO

INSERT INTO dbo.photos (title, url, description, photographer_id, album_id, taken_at, location, camera, lens, aperture, shutter_speed, iso, likes, views)
VALUES
(N'高架光轨', N'https://images.unsplash.com/photo-1508920198886-67d6c8ee5dc1', N'城市车流与光轨', 1, 1, '2024-03-12', N'上海', N'Sony A7 IV', N'35mm f1.4', N'f/2.0', N'1/15s', 400, 36, 180),
(N'山脊日出', N'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee', N'露营的清晨', 2, 2, '2024-05-02', N'川西', N'Nikon Z7 II', N'24-70mm f2.8', N'f/8', N'1/160s', 64, 24, 150),
(N'地铁一瞥', N'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df', N'街头纪实的瞬间', 3, 3, '2024-01-18', N'广州', N'Fujifilm X100V', N'23mm', N'f/4', N'1/125s', 800, 18, 90);
GO

INSERT INTO dbo.photo_tags (photo_id, tag_id) VALUES
(1, 1), (1, 2), (1, 5),
(2, 3), (2, 7),
(3, 4), (3, 5), (3, 6);
GO

INSERT INTO dbo.comments (photo_id, author, content, rating) VALUES
(1, N'游客A', N'光轨很干净，色彩漂亮', 5),
(2, N'露营者', N'晨雾和阳光层次很好', 4),
(3, N'路人甲', N'抓拍视角不错', 4);
GO

