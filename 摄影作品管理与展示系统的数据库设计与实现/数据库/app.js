(() => {
  const storageKey = "photo-dashboard-data";
  const sessionKey = "photo-dashboard-session";

  const state = {
    users: [],
    photographers: [],
    albums: [],
    tags: [],
    photos: [],
    filters: {
      query: "",
      photographerId: "",
      albumId: "",
      tag: "",
      sort: "newest"
    },
    selectedPhotoId: null,
    currentUser: null,
    nextId: Date.now()
  };

  const el = {
    search: document.getElementById("searchInput"),
    photographer: document.getElementById("photographerSelect"),
    album: document.getElementById("albumSelect"),
    tag: document.getElementById("tagSelect"),
    sort: document.getElementById("sortSelect"),
    grid: document.getElementById("photoGrid"),
    stats: document.getElementById("stats"),
    detail: document.getElementById("detailPanel"),
    reset: document.getElementById("resetData"),
    form: document.getElementById("createForm"),
    clearForm: document.getElementById("clearForm"),
    fileInput: document.getElementById("fileInput"),
    photographerList: document.getElementById("photographerList"),
    username: document.getElementById("usernameInput"),
    password: document.getElementById("passwordInput"),
    loginBtn: document.getElementById("loginBtn"),
    registerBtn: document.getElementById("registerBtn"),
    logoutBtn: document.getElementById("logoutBtn"),
    authStatus: document.getElementById("authStatus"),
    adminPanelBtn: document.getElementById("adminPanelBtn"),
    adminPanel: document.getElementById("adminPanel"),
    adminStats: document.getElementById("adminStats"),
    adminUsers: document.getElementById("adminUsers"),
    adminPhotos: document.getElementById("adminPhotos"),
    adminResetData: document.getElementById("adminResetData"),
    adminExportData: document.getElementById("adminExportData"),
    adminImportData: document.getElementById("adminImportData"),
    adminImportFile: document.getElementById("adminImportFile")
  };

  function mergeById(baseArr, savedArr) {
    const baseMap = new Map(baseArr.map((item) => [item.id, item]));
    const merged = baseArr.map((item) => savedArr.find((s) => s.id === item.id) || item);
    const extra = savedArr.filter((item) => !baseMap.has(item.id));
    return merged.concat(extra);
  }

  function loadData() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return window.initialData;
      const saved = JSON.parse(raw);
      return {
        users: mergeById(window.initialData.users || [], saved.users || []),
        photographers: mergeById(window.initialData.photographers, saved.photographers || []),
        albums: mergeById(window.initialData.albums, saved.albums || []),
        tags: Array.from(new Set([...(window.initialData.tags || []), ...((saved && saved.tags) || [])])),
        photos: mergeById(window.initialData.photos, saved.photos || []),
        currentUserId: saved.currentUserId || null
      };
    } catch (e) {
      console.warn("读取本地数据失败，回退到内置数据", e);
      return window.initialData;
    }
  }

  function persist() {
    const payload = {
      users: state.users,
      photographers: state.photographers,
      albums: state.albums,
      tags: state.tags,
      photos: state.photos,
      currentUserId: state.currentUser ? state.currentUser.id : null
    };
    localStorage.setItem(storageKey, JSON.stringify(payload));
  }

  function initSelectOptions() {
    fillOptions(el.photographer, state.photographers, "全部摄影师");
    fillOptions(el.album, state.albums, "全部相册");
    fillOptions(el.tag, state.tags.map((t, idx) => ({ id: idx, title: t })), "全部标签");

    const formAlbum = state.albums;
    const form = el.form;
    fillOptions(form.albumId, formAlbum, "可选");
    fillDatalist(el.photographerList, state.photographers);
  }

  function fillOptions(selectEl, list, defaultLabel) {
    if (!selectEl) return;
    selectEl.innerHTML = "";
    const defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.textContent = defaultLabel;
    selectEl.appendChild(defaultOpt);

    list.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id ?? item;
      opt.textContent = item.title || item.name || item;
      selectEl.appendChild(opt);
    });
  }

  function fillDatalist(datalistEl, list) {
    if (!datalistEl) return;
    datalistEl.innerHTML = "";
    list.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.name || item.title || item;
      datalistEl.appendChild(opt);
    });
  }

  function ensurePhotographer(name) {
    const normalized = name.trim();
    if (!normalized) return null;
    const existing = state.photographers.find(
      (p) => (p.name || "").toLowerCase() === normalized.toLowerCase()
    );
    if (existing) return existing.id;
    const nextId =
      Math.max(
        state.nextId,
        ...state.photographers.map((p) => Number(p.id) || 0),
        ...state.photos.map((p) => Number(p.id) || 0)
      ) + 1;
    const newPhotographer = {
      id: nextId,
      name: normalized,
      bio: "",
      avatarUrl: "",
      contact: "",
      createdAt: new Date().toISOString()
    };
    state.photographers.push(newPhotographer);
    state.nextId = Math.max(state.nextId, nextId);
    return nextId;
  }

  function findUser(username, password) {
    const u = state.users.find(
      (user) =>
        user.username === username &&
        user.password === password
    );
    return u || null;
  }

  function setCurrentUserById(id) {
    state.currentUser = state.users.find((u) => String(u.id) === String(id)) || null;
    updateAuthUI();
  }

  function isAdmin() {
    return state.currentUser && state.currentUser.isAdmin === true;
  }

  function updateAuthUI() {
    if (!el.authStatus) return;
    const admin = isAdmin();
    if (state.currentUser) {
      el.authStatus.textContent = `已登录：${state.currentUser.displayName || state.currentUser.username}${admin ? " [管理员]" : ""}`;
      if (el.loginBtn) el.loginBtn.style.display = "none";
      if (el.registerBtn) el.registerBtn.style.display = "none";
      if (el.logoutBtn) el.logoutBtn.style.display = "inline-block";
      if (el.username) el.username.style.display = "none";
      if (el.password) el.password.style.display = "none";
      if (el.adminPanelBtn) el.adminPanelBtn.style.display = admin ? "inline-block" : "none";
    } else {
      el.authStatus.textContent = "未登录";
      if (el.loginBtn) el.loginBtn.style.display = "inline-block";
      if (el.registerBtn) el.registerBtn.style.display = "inline-block";
      if (el.logoutBtn) el.logoutBtn.style.display = "none";
      if (el.username) el.username.style.display = "inline-block";
      if (el.password) el.password.style.display = "inline-block";
      if (el.adminPanelBtn) el.adminPanelBtn.style.display = "none";
      if (el.adminPanel) el.adminPanel.style.display = "none";
    }
  }

  function formatDate(date) {
    if (!date) return "未知";
    return new Date(date).toISOString().slice(0, 10);
  }

  function handleLogin() {
    const username = (el.username && el.username.value.trim()) || "";
    const password = (el.password && el.password.value.trim()) || "";
    if (!username || !password) {
      alert("请输入用户名和密码");
      return;
    }
    const user = findUser(username, password);
    if (!user) {
      alert("用户名或密码不正确");
      return;
    }
    state.currentUser = user;
    persist();
    updateAuthUI();
    renderAll(); // 刷新界面以更新删除按钮显示
  }

  function handleRegister() {
    const username = (el.username && el.username.value.trim()) || "";
    const password = (el.password && el.password.value.trim()) || "";
    if (!username || !password) {
      alert("请输入用户名和密码");
      return;
    }
    if (password.length < 4) {
      alert("密码至少需要4个字符");
      return;
    }
    const existing = state.users.find((u) => u.username === username);
    if (existing) {
      alert("用户名已存在，请使用其他用户名");
      return;
    }
    const nextUserId = Math.max(
      ...state.users.map((u) => Number(u.id) || 0),
      ...state.photos.map((p) => Number(p.ownerId) || 0),
      0
    ) + 1;
    const newUser = {
      id: nextUserId,
      username: username,
      password: password,
      displayName: username,
      isAdmin: false // 注册的用户默认不是管理员
    };
    state.users.push(newUser);
    state.currentUser = newUser;
    persist();
    updateAuthUI();
    alert(`注册成功！当前用户：${username}`);
    renderAll(); // 刷新界面
  }

  function handleLogout() {
    state.currentUser = null;
    if (el.username) el.username.value = "";
    if (el.password) el.password.value = "";
    persist();
    updateAuthUI();
    renderAll(); // 刷新界面以隐藏删除按钮
  }

  function buildStats(filtered) {
    const total = filtered.length;
    const likes = filtered.reduce((sum, p) => sum + (p.likes || 0), 0);
    const views = filtered.reduce((sum, p) => sum + (p.views || 0), 0);
    return [
      `共 ${total} 张作品`,
      `累计点赞 ${likes}`,
      `累计浏览 ${views}`
    ];
  }

  function applyFilters() {
    const { query, photographerId, albumId, tag, sort } = state.filters;
    const key = query.trim().toLowerCase();
    let list = [...state.photos];

    if (photographerId) {
      list = list.filter((p) => String(p.photographerId) === String(photographerId));
    }
    if (albumId) {
      list = list.filter((p) => String(p.albumId) === String(albumId));
    }
    if (tag) {
      list = list.filter((p) => Array.isArray(p.tags) && p.tags.includes(tag));
    }
    if (key) {
      list = list.filter((p) => {
        const haystack = [
          p.title,
          p.description,
          p.location,
          ...(p.tags || [])
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return haystack.includes(key);
      });
    }

    list.sort((a, b) => {
      if (sort === "popular") {
        const scoreA = (a.likes || 0) * 3 + (a.views || 0);
        const scoreB = (b.likes || 0) * 3 + (b.views || 0);
        return scoreB - scoreA;
      }
      if (sort === "oldest") {
        return new Date(a.takenAt || a.createdAt) - new Date(b.takenAt || b.createdAt);
      }
      return new Date(b.createdAt || b.takenAt) - new Date(a.createdAt || a.takenAt);
    });

    return list;
  }

  function renderStats(list) {
    el.stats.innerHTML = "";
    const stats = buildStats(list);
    stats.forEach((item) => {
      const pill = document.createElement("div");
      pill.className = "pill";
      pill.textContent = item;
      el.stats.appendChild(pill);
    });
  }

  function canDeletePhoto(photo) {
    if (!state.currentUser) return false;
    return photo.ownerId && String(photo.ownerId) === String(state.currentUser.id);
  }

  function renderPhotos(list) {
    el.grid.innerHTML = "";
    if (!list.length) {
      el.grid.innerHTML = '<div class="muted">暂无符合条件的作品</div>';
      return;
    }

    list.forEach((photo) => {
      const canDelete = canDeletePhoto(photo);
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="thumb">
          <img src="${photo.thumbnailUrl || photo.url}" alt="${photo.title}" loading="lazy" />
        </div>
        <div class="card-body">
          <div class="card-title">${photo.title}</div>
          <div class="card-meta">
            <span>${getPhotographerName(photo.photographerId)}</span>
            <span>${formatDate(photo.takenAt || photo.createdAt)}</span>
          </div>
          <div class="chips">
            ${(photo.tags || []).map((t) => `<span class="chip">${t}</span>`).join("")}
          </div>
          <div class="card-actions">
            <button data-like="${photo.id}">👍 ${photo.likes || 0}</button>
            <button data-view="${photo.id}" class="ghost">查看</button>
            ${canDelete ? `<button data-del="${photo.id}" class="ghost danger">删除</button>` : ""}
          </div>
          <div class="muted">浏览 ${photo.views || 0}</div>
        </div>
      `;
      el.grid.appendChild(card);
    });
  }

  function renderDetail(photo) {
    if (!photo) {
      el.detail.classList.add("empty");
      el.detail.innerHTML = "<p>点击作品卡片可查看详细信息与参数。</p>";
      return;
    }
    const canDelete = canDeletePhoto(photo);
    el.detail.classList.remove("empty");
    el.detail.innerHTML = `
      <h3>${photo.title}</h3>
      <div class="chips">${(photo.tags || []).map((t) => `<span class="chip">${t}</span>`).join("")}</div>
      <p class="muted">${photo.description || "暂无描述"}</p>
      <div class="detail-grid">
        <div><strong>摄影师</strong><br/>${getPhotographerName(photo.photographerId)}</div>
        <div><strong>相册</strong><br/>${getAlbumTitle(photo.albumId) || "未分组"}</div>
        <div><strong>拍摄时间</strong><br/>${formatDate(photo.takenAt)}</div>
        <div><strong>地点</strong><br/>${photo.location || "未知"}</div>
        <div><strong>相机 / 镜头</strong><br/>${photo.camera || "-"} / ${photo.lens || "-"}</div>
        <div><strong>参数</strong><br/>${photo.aperture || "-"} | ${photo.shutterSpeed || "-"} | ISO ${photo.iso || "-"}</div>
        <div><strong>数据</strong><br/>👍 ${photo.likes || 0} · 浏览 ${photo.views || 0}</div>
      </div>
      <div style="margin-top:10px;">
        <a class="link" href="${photo.url}" target="_blank" rel="noopener">打开原图</a>
        ${canDelete ? `<button data-del="${photo.id}" class="ghost danger" style="margin-left:8px;">删除这张作品</button>` : ""}
      </div>
    `;
  }

  function getPhotographerName(id) {
    return (state.photographers.find((p) => String(p.id) === String(id)) || {}).name || "未知摄影师";
  }

  function getAlbumTitle(id) {
    return (state.albums.find((a) => String(a.id) === String(id)) || {}).title;
  }

  function handleGridClick(e) {
    const likeId = e.target.getAttribute("data-like");
    const viewId = e.target.getAttribute("data-view");
    const delId = e.target.getAttribute("data-del");
    if (likeId) {
      incrementLike(Number(likeId));
    }
    if (viewId) {
      viewPhoto(Number(viewId));
    }
    if (delId) {
      deletePhoto(Number(delId));
    }
  }

  function incrementLike(id) {
    const photo = state.photos.find((p) => p.id === id);
    if (!photo) return;
    photo.likes = (photo.likes || 0) + 1;
    persist();
    renderAll();
  }

  function viewPhoto(id) {
    const photo = state.photos.find((p) => p.id === id);
    if (!photo) return;
    photo.views = (photo.views || 0) + 1;
    state.selectedPhotoId = id;
    persist();
    renderAll(false);
  }

  function deletePhoto(id) {
    if (!state.currentUser) {
      alert("请先登录才能删除作品");
      return;
    }
    const photo = state.photos.find((p) => p.id === id);
    if (!photo) return;
    if (!canDeletePhoto(photo)) {
      alert("您只能删除自己上传的作品");
      return;
    }
    const ok = confirm(`确定删除作品「${photo.title}」吗？此操作不可撤销。`);
    if (!ok) return;
    state.photos = state.photos.filter((p) => p.id !== id);
    if (state.selectedPhotoId === id) state.selectedPhotoId = null;
    persist();
    renderAll();
  }

  function handleFilterChange() {
    state.filters.query = el.search.value;
    state.filters.photographerId = el.photographer.value;
    state.filters.albumId = el.album.value;
    state.filters.tag = el.tag.value;
    state.filters.sort = el.sort.value;
    renderAll(false);
  }

  function handleCreate(e) {
    e.preventDefault();
    if (!state.currentUser) {
      alert("请先登录才能添加作品");
      return;
    }
    const formData = new FormData(el.form);
    const title = formData.get("title").trim();
    const photographerName = (formData.get("photographer") || "").trim();
    const albumId = formData.get("albumId");
    const url = formData.get("url").trim();
    if (!title || !photographerName || !url) return alert("标题、摄影师、图片链接为必填项");

    const photographerId = ensurePhotographer(photographerName);
    if (!photographerId) return alert("请输入摄影师姓名");

    const tagsInput = (formData.get("tags") || "").split(",").map((t) => t.trim()).filter(Boolean);
    tagsInput.forEach((t) => {
      if (!state.tags.includes(t)) state.tags.push(t);
    });

    const newPhoto = {
      id: ++state.nextId,
      title,
      url,
      thumbnailUrl: formData.get("thumbnailUrl") || url,
      description: formData.get("description") || "",
      photographerId: Number(photographerId),
      albumId: albumId ? Number(albumId) : "",
      tags: tagsInput,
      takenAt: formData.get("takenAt") || "",
      location: formData.get("location") || "",
      camera: formData.get("camera") || "",
      lens: formData.get("lens") || "",
      aperture: formData.get("aperture") || "",
      shutterSpeed: formData.get("shutterSpeed") || "",
      iso: formData.get("iso") ? Number(formData.get("iso")) : null,
      likes: Number(formData.get("likes") || 0),
      views: 0,
      ownerId: state.currentUser.id, // 保存上传者ID
      createdAt: new Date().toISOString()
    };

    state.photos.unshift(newPhoto);
    persist();
    el.form.reset();
    initSelectOptions(); // 新标签与相册下拉刷新
    renderAll();
  }

  function handleFileSelect(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      alert("图片大于 3MB，可能导致存储失败，请压缩后再试。");
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (!dataUrl) return;
      el.form.url.value = dataUrl;
      if (!el.form.thumbnailUrl.value) {
        el.form.thumbnailUrl.value = dataUrl;
      }
    };
    reader.readAsDataURL(file);
  }

  function handleAdminReset() {
    if (!isAdmin()) {
      alert("需要管理员权限");
      return;
    }
    if (!confirm("⚠️ 确定要重置所有数据吗？这将清除所有用户添加的作品和注册的用户（示例数据除外）")) {
      return;
    }
    if (!confirm("⚠️ 再次确认：此操作不可撤销！")) {
      return;
    }
    localStorage.removeItem(storageKey);
    const resetData = {
      ...window.initialData,
      filters: { query: "", photographerId: "", albumId: "", tag: "", sort: "newest" },
      selectedPhotoId: null,
      currentUser: null,
      nextId: Date.now()
    };
    state.users = resetData.users || [];
    state.photographers = resetData.photographers || [];
    state.albums = resetData.albums || [];
    state.tags = resetData.tags || [];
    state.photos = resetData.photos || [];
    state.filters = resetData.filters;
    state.selectedPhotoId = null;
    state.currentUser = null;
    state.nextId = resetData.nextId;
    initSelectOptions();
    updateAuthUI();
    renderAll();
    renderAdminPanel();
    alert("数据已重置");
  }

  function handleAdminPanelToggle() {
    if (!isAdmin()) return;
    if (el.adminPanel) {
      const isVisible = el.adminPanel.style.display !== "none";
      el.adminPanel.style.display = isVisible ? "none" : "block";
      if (!isVisible) {
        renderAdminPanel();
      }
    }
  }

  function renderAdminStats() {
    if (!el.adminStats) return;
    const totalPhotos = state.photos.length;
    const totalUsers = state.users.length;
    const totalAlbums = state.albums.length;
    const totalTags = state.tags.length;
    const totalLikes = state.photos.reduce((sum, p) => sum + (p.likes || 0), 0);
    const totalViews = state.photos.reduce((sum, p) => sum + (p.views || 0), 0);
    el.adminStats.innerHTML = `
      <div class="stat-item"><strong>作品总数：</strong>${totalPhotos}</div>
      <div class="stat-item"><strong>用户总数：</strong>${totalUsers}</div>
      <div class="stat-item"><strong>相册总数：</strong>${totalAlbums}</div>
      <div class="stat-item"><strong>标签总数：</strong>${totalTags}</div>
      <div class="stat-item"><strong>累计点赞：</strong>${totalLikes}</div>
      <div class="stat-item"><strong>累计浏览：</strong>${totalViews}</div>
    `;
  }

  function renderAdminUsers() {
    if (!el.adminUsers) return;
    if (!state.users.length) {
      el.adminUsers.innerHTML = "<p class='muted'>暂无用户</p>";
      return;
    }
    const usersHtml = state.users.map((user) => `
      <div class="admin-item">
        <div>
          <strong>${user.displayName || user.username}</strong>
          ${user.isAdmin ? '<span class="badge">管理员</span>' : ''}
          <div class="muted" style="font-size:0.9em;">用户名: ${user.username} | ID: ${user.id}</div>
        </div>
        ${!user.isAdmin ? `<button class="small danger" data-delete-user="${user.id}">删除</button>` : ''}
      </div>
    `).join("");
    el.adminUsers.innerHTML = usersHtml;
    
    // 绑定删除用户事件
    el.adminUsers.querySelectorAll("[data-delete-user]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const userId = Number(e.target.getAttribute("data-delete-user"));
        handleAdminDeleteUser(userId);
      });
    });
  }

  function handleAdminDeleteUser(userId) {
    if (!isAdmin()) {
      alert("需要管理员权限");
      return;
    }
    const user = state.users.find(u => u.id === userId);
    if (!user) return;
    if (user.isAdmin) {
      alert("不能删除管理员账户");
      return;
    }
    if (!confirm(`确定要删除用户「${user.displayName || user.username}」吗？`)) {
      return;
    }
    // 删除该用户上传的照片
    state.photos = state.photos.filter(p => p.ownerId !== userId);
    // 删除用户
    state.users = state.users.filter(u => u.id !== userId);
    persist();
    renderAdminPanel();
    renderAll();
    alert("用户已删除");
  }

  function renderAdminPhotos() {
    if (!el.adminPhotos) return;
    if (!state.photos.length) {
      el.adminPhotos.innerHTML = "<p class='muted'>暂无作品</p>";
      return;
    }
    const photosHtml = state.photos.slice(0, 20).map((photo) => {
      const owner = state.users.find(u => u.id === photo.ownerId);
      return `
        <div class="admin-item">
          <div>
            <strong>${photo.title}</strong>
            <div class="muted" style="font-size:0.9em;">
              ID: ${photo.id} | 上传者: ${owner ? (owner.displayName || owner.username) : "未知"} | 
              点赞: ${photo.likes || 0} | 浏览: ${photo.views || 0}
            </div>
          </div>
          <button class="small danger" data-delete-photo="${photo.id}">删除</button>
        </div>
      `;
    }).join("");
    el.adminPhotos.innerHTML = photosHtml + (state.photos.length > 20 ? `<p class="muted">仅显示前20条，共${state.photos.length}条</p>` : "");
    
    // 绑定删除照片事件
    el.adminPhotos.querySelectorAll("[data-delete-photo]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const photoId = Number(e.target.getAttribute("data-delete-photo"));
        handleAdminDeletePhoto(photoId);
      });
    });
  }

  function handleAdminDeletePhoto(photoId) {
    if (!isAdmin()) {
      alert("需要管理员权限");
      return;
    }
    const photo = state.photos.find(p => p.id === photoId);
    if (!photo) return;
    if (!confirm(`确定要删除作品「${photo.title}」吗？`)) {
      return;
    }
    state.photos = state.photos.filter(p => p.id !== photoId);
    if (state.selectedPhotoId === photoId) state.selectedPhotoId = null;
    persist();
    renderAdminPanel();
    renderAll();
  }

  function renderAdminPanel() {
    if (!isAdmin()) return;
    renderAdminStats();
    renderAdminUsers();
    renderAdminPhotos();
  }

  function handleAdminExport() {
    if (!isAdmin()) {
      alert("需要管理员权限");
      return;
    }
    const data = {
      users: state.users,
      photographers: state.photographers,
      albums: state.albums,
      tags: state.tags,
      photos: state.photos,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `photo-dashboard-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleAdminImport() {
    if (!isAdmin()) {
      alert("需要管理员权限");
      return;
    }
    if (el.adminImportFile) {
      el.adminImportFile.click();
    }
  }

  function handleAdminImportFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (!confirm("确定要导入数据吗？这将覆盖当前所有数据！")) {
          return;
        }
        if (data.users) state.users = data.users;
        if (data.photographers) state.photographers = data.photographers;
        if (data.albums) state.albums = data.albums;
        if (data.tags) state.tags = data.tags;
        if (data.photos) state.photos = data.photos;
        persist();
        renderAdminPanel();
        renderAll();
        initSelectOptions();
        alert("数据导入成功");
        e.target.value = "";
      } catch (err) {
        alert("导入失败：" + err.message);
      }
    };
    reader.readAsText(file);
  }

  function attachEvents() {
    el.grid.addEventListener("click", handleGridClick);
    [el.search, el.photographer, el.album, el.tag, el.sort].forEach((control) =>
      control.addEventListener("input", handleFilterChange)
    );
    el.form.addEventListener("submit", handleCreate);
    el.clearForm.addEventListener("click", () => el.form.reset());
    if (el.fileInput) el.fileInput.addEventListener("change", handleFileSelect);
    if (el.loginBtn) el.loginBtn.addEventListener("click", handleLogin);
    if (el.registerBtn) el.registerBtn.addEventListener("click", handleRegister);
    if (el.logoutBtn) el.logoutBtn.addEventListener("click", handleLogout);
    if (el.adminPanelBtn) el.adminPanelBtn.addEventListener("click", handleAdminPanelToggle);
    if (el.adminResetData) el.adminResetData.addEventListener("click", handleAdminReset);
    if (el.adminExportData) el.adminExportData.addEventListener("click", handleAdminExport);
    if (el.adminImportData) el.adminImportData.addEventListener("click", handleAdminImport);
    if (el.adminImportFile) el.adminImportFile.addEventListener("change", handleAdminImportFile);
    // 支持回车键登录
    if (el.password) {
      el.password.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleLogin();
      });
    }
  }

  function renderAll(resetSelection = true) {
    const filtered = applyFilters();
    renderStats(filtered);
    renderPhotos(filtered);
    if (resetSelection) state.selectedPhotoId = null;
    if (state.selectedPhotoId && !filtered.some((p) => p.id === state.selectedPhotoId)) {
      state.selectedPhotoId = null;
    }
    const selected = state.photos.find((p) => p.id === state.selectedPhotoId);
    renderDetail(selected);
  }

  function init() {
    const data = loadData();
    state.users = data.users || window.initialData.users || [];
    state.photographers = data.photographers || [];
    state.albums = data.albums || [];
    state.tags = data.tags || [];
    state.photos = data.photos || [];
    state.nextId = Math.max(...state.photos.map((p) => Number(p.id) || 0), 1000, Date.now());
    // 恢复当前用户
    if (data.currentUserId) {
      setCurrentUserById(data.currentUserId);
    }
    initSelectOptions();
    attachEvents();
    updateAuthUI();
    renderAll();
  }

  init();
})();

