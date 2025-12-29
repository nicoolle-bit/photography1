/**
 * 摄影作品数据库 - 基于学术论文结构组织
 * 参考结构：CNKI学术论文数据组织格式
 */

window.initialData = {
  // ==================== 1. 摘要与元数据 (Abstract & Metadata) ====================
  metadata: {
    title: "摄影作品数据库",
    description: "包含摄影师、相册、标签和作品的完整摄影作品管理系统数据",
    version: "1.0.0",
    lastUpdated: "2024-05-05T10:00:00Z",
    totalRecords: {
      users: 4,
      photographers: 3,
      albums: 3,
      photos: 6,
      tags: 7
    }
  },

  // ==================== 2. 关键词 (Keywords) ====================
  keywords: ["夜景", "城市", "风光", "人文", "街拍", "黑白", "旅拍"],

  // ==================== 3. 引言 - 数据源说明 (Introduction - Data Source) ====================
  introduction: {
    purpose: "本数据集用于摄影作品管理系统的数据存储与展示",
    scope: "涵盖用户管理、摄影师信息、相册组织和作品展示等功能模块",
    dataCollectionPeriod: {
      start: "2024-01-08",
      end: "2024-05-05"
    }
  },

  // ==================== 4. 数据与方法 (Data and Methods) ====================
  dataStructure: {
    users: {
      description: "系统用户数据表",
      fields: ["id", "username", "password", "displayName", "isAdmin"],
      relationships: ["关联摄影师信息"]
    },
    photographers: {
      description: "摄影师信息表",
      fields: ["id", "name", "bio", "avatarUrl", "contact", "createdAt"],
      relationships: ["一对多关联相册", "一对多关联作品"]
    },
    albums: {
      description: "相册分类表",
      fields: ["id", "title", "description", "coverUrl", "photographerId", "createdAt"],
      relationships: ["多对一关联摄影师", "一对多关联作品"]
    },
    photos: {
      description: "摄影作品表",
      fields: ["id", "title", "url", "thumbnailUrl", "description", "photographerId", 
               "albumId", "tags", "takenAt", "location", "camera", "lens", "aperture", 
               "shutterSpeed", "iso", "likes", "views", "createdAt", "ownerId"],
      relationships: ["多对一关联摄影师", "多对一关联相册", "多对多关联标签"]
    }
  },

  // ==================== 5. 结果 - 数据集合 (Results - Data Collection) ====================
  results: {
    // 5.1 用户数据 (User Data)
    users: [
      { 
        id: 1, 
        username: "lin", 
        password: "123456", 
        displayName: "林岑", 
        isAdmin: false,
        role: "摄影师",
        associatedPhotographerId: 1
      },
      { 
        id: 2, 
        username: "zhou", 
        password: "123456", 
        displayName: "周槿", 
        isAdmin: false,
        role: "摄影师",
        associatedPhotographerId: 2
      },
      { 
        id: 3, 
        username: "tang", 
        password: "123456", 
        displayName: "唐婧", 
        isAdmin: false,
        role: "摄影师",
        associatedPhotographerId: 3
      },
      { 
        id: 999, 
        username: "admin", 
        password: "admin123", 
        displayName: "管理员", 
        isAdmin: true,
        role: "系统管理员"
      }
    ],

    // 5.2 摄影师数据 (Photographer Data)
    photographers: [
      {
        id: 1,
        name: "林岑",
        bio: "擅长城市夜景与光轨记录，常驻上海",
        avatarUrl: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1",
        contact: "lin.cen@example.com",
        createdAt: "2024-02-02T10:00:00Z",
        specialization: ["夜景", "城市", "街拍"],
        location: "上海",
        totalAlbums: 1,
        totalPhotos: 2
      },
      {
        id: 2,
        name: "周槿",
        bio: "旅行与风光摄影师，关注自然光线变化",
        avatarUrl: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80",
        contact: "zhou.jin@example.com",
        createdAt: "2024-03-16T10:00:00Z",
        specialization: ["风光", "旅拍"],
        location: "川西",
        totalAlbums: 1,
        totalPhotos: 2
      },
      {
        id: 3,
        name: "唐婧",
        bio: "胶片与纪实，偏好街头和人文题材",
        avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e",
        contact: "tang.jing@example.com",
        createdAt: "2024-01-08T10:00:00Z",
        specialization: ["人文", "街拍", "黑白"],
        location: "广州/成都",
        totalAlbums: 1,
        totalPhotos: 2
      }
    ],

    // 5.3 相册数据 (Album Data)
    albums: [
      {
        id: 1,
        title: "城市之夜",
        description: "高架、霓虹与车流",
        coverUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        photographerId: 1,
        photographerName: "林岑",
        createdAt: "2024-03-20T09:00:00Z",
        photoCount: 2,
        tags: ["夜景", "城市", "街拍", "风光"]
      },
      {
        id: 2,
        title: "山野之光",
        description: "自然风光与露营生活",
        coverUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee",
        photographerId: 2,
        photographerName: "周槿",
        createdAt: "2024-04-12T09:00:00Z",
        photoCount: 2,
        tags: ["风光", "旅拍"]
      },
      {
        id: 3,
        title: "日常纪实",
        description: "街头、人文与瞬间",
        coverUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df",
        photographerId: 3,
        photographerName: "唐婧",
        createdAt: "2024-02-14T09:00:00Z",
        photoCount: 2,
        tags: ["人文", "街拍", "黑白", "夜景"]
      }
    ],

    // 5.4 作品数据 (Photo Data)
    photos: [
      {
        id: 101,
        title: "高架光轨",
        url: "https://images.unsplash.com/photo-1508920198886-67d6c8ee5dc1?auto=format&fit=crop&w=1400&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1508920198886-67d6c8ee5dc1?auto=format&fit=crop&w=800&q=60",
        description: "城市车流与光轨，蓝调时刻的层次感",
        photographerId: 1,
        photographerName: "林岑",
        albumId: 1,
        albumTitle: "城市之夜",
        tags: ["夜景", "城市", "街拍"],
        metadata: {
          takenAt: "2024-03-12",
          location: "上海 黄浦江",
          camera: "Sony A7 IV",
          lens: "35mm f/1.4",
          aperture: "f/2.0",
          shutterSpeed: "1/15s",
          iso: 400
        },
        statistics: {
          likes: 36,
          views: 180
        },
        createdAt: "2024-03-18T10:00:00Z",
        ownerId: 1
      },
      {
        id: 102,
        title: "山脊日出",
        url: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=60",
        description: "露营的清晨，逆光剪影与雾气",
        photographerId: 2,
        photographerName: "周槿",
        albumId: 2,
        albumTitle: "山野之光",
        tags: ["风光", "旅拍"],
        metadata: {
          takenAt: "2024-05-02",
          location: "川西",
          camera: "Nikon Z7 II",
          lens: "24-70mm f/2.8",
          aperture: "f/8",
          shutterSpeed: "1/160s",
          iso: 64
        },
        statistics: {
          likes: 24,
          views: 150
        },
        createdAt: "2024-05-05T10:00:00Z",
        ownerId: 2
      },
      {
        id: 103,
        title: "地铁一瞥",
        url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1400&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=800&q=60",
        description: "街头纪实的瞬间与层次",
        photographerId: 3,
        photographerName: "唐婧",
        albumId: 3,
        albumTitle: "日常纪实",
        tags: ["人文", "街拍", "黑白"],
        metadata: {
          takenAt: "2024-01-18",
          location: "广州",
          camera: "Fujifilm X100V",
          lens: "23mm",
          aperture: "f/4",
          shutterSpeed: "1/125s",
          iso: 800
        },
        statistics: {
          likes: 18,
          views: 90
        },
        createdAt: "2024-02-01T10:00:00Z",
        ownerId: 3
      },
      {
        id: 104,
        title: "林间薄雾",
        url: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1400&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=800&q=60",
        description: "树林与薄雾的层次，柔和光线",
        photographerId: 2,
        photographerName: "周槿",
        albumId: 2,
        albumTitle: "山野之光",
        tags: ["风光", "旅拍"],
        metadata: {
          takenAt: "2024-04-10",
          location: "川西",
          camera: "Canon R6 II",
          lens: "70-200mm f/2.8",
          aperture: "f/4",
          shutterSpeed: "1/200s",
          iso: 200
        },
        statistics: {
          likes: 12,
          views: 64
        },
        createdAt: "2024-04-12T10:00:00Z",
        ownerId: 2
      },
      {
        id: 105,
        title: "海边留白",
        url: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1400&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=800&q=60",
        description: "极简构图与长曝光水面",
        photographerId: 1,
        photographerName: "林岑",
        albumId: 1,
        albumTitle: "城市之夜",
        tags: ["风光", "城市"],
        metadata: {
          takenAt: "2024-02-08",
          location: "厦门",
          camera: "Sony A7C",
          lens: "24mm f/2.8",
          aperture: "f/11",
          shutterSpeed: "2s",
          iso: 50
        },
        statistics: {
          likes: 20,
          views: 120
        },
        createdAt: "2024-02-12T10:00:00Z",
        ownerId: 1
      },
      {
        id: 106,
        title: "雨夜街头",
        url: "https://images.unsplash.com/photo-1509610696553-9243e3c60b39?auto=format&fit=crop&w=1400&q=80",
        thumbnailUrl: "https://images.unsplash.com/photo-1509610696553-9243e3c60b39?auto=format&fit=crop&w=800&q=60",
        description: "雨夜反光与霓虹，胶片色调",
        photographerId: 3,
        photographerName: "唐婧",
        albumId: 3,
        albumTitle: "日常纪实",
        tags: ["人文", "夜景", "街拍"],
        metadata: {
          takenAt: "2024-03-22",
          location: "成都",
          camera: "Leica M10",
          lens: "35mm f/2",
          aperture: "f/2",
          shutterSpeed: "1/60s",
          iso: 1600
        },
        statistics: {
          likes: 28,
          views: 140
        },
        createdAt: "2024-03-26T10:00:00Z",
        ownerId: 3
      }
    ]
  },

  // ==================== 6. 讨论 - 数据关系分析 (Discussion - Data Relationships) ====================
  discussion: {
    relationships: {
      userToPhotographer: "用户与摄影师为一对一关系，每个摄影师对应一个用户账号",
      photographerToAlbum: "摄影师与相册为一对多关系，每个摄影师可创建多个相册",
      photographerToPhoto: "摄影师与作品为一对多关系，每个摄影师可上传多张作品",
      albumToPhoto: "相册与作品为一对多关系，每个相册可包含多张作品",
      photoToTag: "作品与标签为多对多关系，每张作品可有多个标签"
    },
    statistics: {
      averagePhotosPerPhotographer: 2.0,
      averagePhotosPerAlbum: 2.0,
      mostPopularTag: "街拍",
      totalLikes: 138,
      totalViews: 744
    }
  },

  // ==================== 7. 结论 (Conclusion) ====================
  conclusion: {
    summary: "本数据集完整记录了摄影作品管理系统的核心数据，包括4个用户、3位摄影师、3个相册和6张作品",
    dataQuality: "数据完整性良好，所有关联关系均已建立",
    usage: "适用于摄影作品展示、管理和分析系统"
  },

  // ==================== 8. 向后兼容的原始数据结构 (Backward Compatibility) ====================
  // 保留原始结构以便现有代码继续使用
  // 注意：这些属性将在对象初始化后通过辅助函数设置
};

// 向后兼容：添加原始结构的直接访问属性
(function() {
  // 用户数据（简化版，移除关联字段）
  window.initialData.users = window.initialData.results.users.map(user => ({
    id: user.id,
    username: user.username,
    password: user.password,
    displayName: user.displayName,
    isAdmin: user.isAdmin
  }));

  // 摄影师数据（简化版）
  window.initialData.photographers = window.initialData.results.photographers.map(photographer => ({
    id: photographer.id,
    name: photographer.name,
    bio: photographer.bio,
    avatarUrl: photographer.avatarUrl,
    contact: photographer.contact,
    createdAt: photographer.createdAt
  }));

  // 相册数据（简化版）
  window.initialData.albums = window.initialData.results.albums.map(album => ({
    id: album.id,
    title: album.title,
    description: album.description,
    coverUrl: album.coverUrl,
    photographerId: album.photographerId,
    createdAt: album.createdAt
  }));

  // 标签数据
  window.initialData.tags = window.initialData.keywords;

  // 作品数据（转换为原始格式）
  window.initialData.photos = window.initialData.results.photos.map(photo => ({
    id: photo.id,
    title: photo.title,
    url: photo.url,
    thumbnailUrl: photo.thumbnailUrl,
    description: photo.description,
    photographerId: photo.photographerId,
    albumId: photo.albumId,
    tags: photo.tags,
    takenAt: photo.metadata.takenAt,
    location: photo.metadata.location,
    camera: photo.metadata.camera,
    lens: photo.metadata.lens,
    aperture: photo.metadata.aperture,
    shutterSpeed: photo.metadata.shutterSpeed,
    iso: photo.metadata.iso,
    likes: photo.statistics.likes,
    views: photo.statistics.views,
    createdAt: photo.createdAt,
    ownerId: photo.ownerId
  }));
})();

