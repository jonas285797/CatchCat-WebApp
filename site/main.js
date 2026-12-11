(() => {
  // 自动识别运行路径（Netlify /site/ vs 独立 CatchCat-Site）
  const isHostedUnderSite = /\/site(\/|$)/.test(window.location.pathname);
  const webAppUrl = isHostedUnderSite ? '../index.html' : './app/index.html';
  const webAppEmbedUrl = `${webAppUrl}?skipSplash=1`;

  const iframe = document.getElementById('catchpet-web-iframe');
  const linkNewTab = document.getElementById('link-embed-newtab');
  const linkDirectWeb = document.getElementById('link-direct-web');
  const linkModalNewTab = document.getElementById('link-modal-newtab');
  const urlLabel = document.getElementById('embed-url-label');

  if (iframe) iframe.src = webAppEmbedUrl;
  [linkNewTab, linkDirectWeb, linkModalNewTab].forEach((a) => { if (a) a.href = webAppUrl; });
  if (urlLabel) {
    urlLabel.textContent = isHostedUnderSite
      ? `${window.location.host} · CatchPet Web Studio（同源直连）`
      : 'CatchPet Web Studio（官网内置版本）';
  }

  // 1. 原创工坊 5 大系列筛选
  document.querySelectorAll('[data-ws]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.ws || 'all';
      document.querySelectorAll('[data-ws]').forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('[data-ws-item]').forEach((card) => {
        const match = target === 'all' || card.dataset.wsItem === target;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  // 1.5 本地 0 成本「招财猫动态表情包工坊」交互预览 + 抛物线飞行轨迹 + 星花时间戳
  const stickerStage = document.getElementById('sticker-stage-card');
  const stickerTitle = document.getElementById('sticker-theme-title');
  const stickerBadge = document.getElementById('sticker-sparkle-badge');
  const STICKER_THEMES = {
    daily: {
      title: '日常治愈 · 9 宫格透明动图',
      caps: ['招财进宝', '贴贴求抱', '稳住别慌', '干饭第一', '收到收到', '元气满满', '必须点赞', '优雅摸鱼', '好运连连']
    },
    festival: {
      title: '传统节日 · 招财拜年动图',
      caps: ['恭喜发财', '招财进宝', '万事如意', '红包拿来', '岁岁平安', '好运爆棚', '阖家幸福', '年年有鱼', '福气满满']
    },
    christmas: {
      title: '圣诞冬日 · 暖萌动图',
      caps: ['圣诞快乐', '拆礼物啦', '冬日贴贴', '平安夜安', '雪夜许愿', '铃儿响叮当', '暖暖过冬', '星愿成真', '圣诞招财']
    },
    birthday: {
      title: '生日派对 · 庆祝动图',
      caps: ['生日快乐', '吹蜡烛啦', '加餐罐头', '永远可爱', '今天我最大', '许个大愿', '快乐加倍', '派对开场', '岁岁相伴']
    },
    cool: {
      title: '潮酷街头 · 赛博动图',
      caps: ['全员闭嘴', '大佬登场', '气场全开', '不服来战', '稳如泰山', '酷盖上线', '拿捏全场', '低调招财', '满分操作']
    },
    denim: {
      title: '复古丹宁 · 手账动图',
      caps: ['今日宜开心', '慢生活', '复古胶片', '周末出发', '午后打盹', '咖啡续命', '自由漫步', '治愈瞬间', '招财日常']
    }
  };
  const nowHHmm = () => {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };
  const triggerSiteFlightArc = (fromEl, toEl) => {
    if (!fromEl || !toEl) return;
    const s = fromEl.getBoundingClientRect();
    const e = toEl.getBoundingClientRect();
    const sx = s.left + s.width / 2;
    const sy = s.top + s.height / 2;
    const ex = e.left + e.width / 2;
    const ey = e.top + e.height / 2;
    const orb = document.createElement('div');
    orb.className = 'flight-orb';
    document.body.appendChild(orb);
    const start = performance.now();
    const dur = 540;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      const x = sx + (ex - sx) * ease;
      const y = sy + (ey - sy) * ease - Math.sin(t * Math.PI) * 90;
      orb.style.transform = `translate(${x - 7}px, ${y - 7}px) scale(${1 - 0.35 * t})`;
      orb.style.opacity = String(1 - Math.max(0, (t - 0.72) / 0.28));
      if (t < 1) requestAnimationFrame(tick);
      else orb.remove();
    };
    requestAnimationFrame(tick);
  };
  document.querySelectorAll('[data-sticker-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.stickerTheme || 'daily';
      document.querySelectorAll('[data-sticker-theme]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (stickerStage) stickerStage.dataset.theme = key;
      const cfg = STICKER_THEMES[key] || STICKER_THEMES.daily;
      if (stickerTitle) stickerTitle.textContent = cfg.title;
      document.querySelectorAll('#sticker-grid-3x3 .sticker-cap').forEach((el, idx) => {
        if (cfg.caps[idx]) el.textContent = cfg.caps[idx];
      });
      if (stickerBadge) {
        stickerBadge.textContent = `✦ 已切换主题 · ${nowHHmm()}`;
        stickerBadge.classList.remove('is-pop');
        void stickerBadge.offsetWidth;
        stickerBadge.classList.add('is-pop');
      }
    });
  });
  document.querySelectorAll('[data-sticker-crop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const crop = btn.dataset.stickerCrop || 'head';
      document.querySelectorAll('[data-sticker-crop]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (stickerStage) stickerStage.dataset.crop = crop;
    });
  });
  document.getElementById('btn-sticker-demo-save')?.addEventListener('click', (e) => {
    const target = document.getElementById('sticker-sparkle-badge');
    triggerSiteFlightArc(e.currentTarget, target);
    if (stickerBadge) {
      stickerBadge.textContent = `✦ 已存为图鉴资产 · ${nowHHmm()}`;
      stickerBadge.classList.remove('is-pop');
      void stickerBadge.offsetWidth;
      stickerBadge.classList.add('is-pop');
    }
  });

  // 2. 1:1 真实还原 3D 纪念画册：特种纸 Canvas 纹理 + 真实归一化坐标布局 + 3D 翻页 + 点击卡片弹出赏析
  const albumStack = document.getElementById('demo-album-stack');
  const albumBook = document.getElementById('demo-album-book');
  const albumCanvas = document.getElementById('album-paper-canvas');
  const albumCover = document.getElementById('album-view-cover');
  const albumInner = document.getElementById('album-view-inner');
  const albumBadge = document.getElementById('album-theme-badge');
  const albumSlots = document.getElementById('album-slots');
  const albumChapter = document.getElementById('album-chapter-title');
  const albumPageNum = document.getElementById('album-page-num');
  const albumQuote = document.getElementById('album-page-quote');

  const paperBadges = {
    linen: '✦ LINEN EDITION · 亚麻精装',
    velvet: '♛ ROYAL VELVET · 丝绒典藏',
    kraft: '◈ VINTAGE ARCHIVE · 火漆纪念',
    starlight: '✧ CELESTIAL BOOK · 星盘秘藏',
    sakura: '❀ SAKURA JOURNAL · 樱花手账',
    gallery: '◉ MUSEUM MONOGRAPH · 典藏画集'
  };

  // 与 iOS MemoryAlbumVideoExporter.swift / Web memoryAlbum.js 1:1 完全一致的归一化槽位坐标
  const REAL_LAYOUTS = {
    heroFocus: {
      chapter: 'Chapter 01 · 温暖初遇',
      page: 'P.01',
      quote: '“每一张卡片，都是被定格的毛茸茸瞬间。”',
      slots: [
        { cx: 0.50, cy: 0.30, maxW: 0.70, maxH: 0.51, tilt: -1.6 },
        { cx: 0.27, cy: 0.77, maxW: 0.48, maxH: 0.41, tilt: -3.0 },
        { cx: 0.73, cy: 0.76, maxW: 0.48, maxH: 0.41, tilt: 2.6 }
      ]
    },
    scrapbookFour: {
      chapter: 'Chapter 02 · 错落四格',
      page: 'P.02',
      quote: '“四只小可爱凑成一页最热闹的治愈手账。”',
      slots: [
        { cx: 0.27, cy: 0.28, maxW: 0.49, maxH: 0.45, tilt: -2.8 },
        { cx: 0.74, cy: 0.30, maxW: 0.49, maxH: 0.45, tilt: 2.4 },
        { cx: 0.28, cy: 0.74, maxW: 0.49, maxH: 0.45, tilt: 2.0 },
        { cx: 0.73, cy: 0.73, maxW: 0.49, maxH: 0.45, tilt: -2.6 }
      ]
    },
    editorialCascade: {
      chapter: 'Chapter 03 · 错位画廊',
      page: 'P.03',
      quote: '“像美术馆画册一样，错落展开光影层次。”',
      slots: [
        { cx: 0.34, cy: 0.26, maxW: 0.62, maxH: 0.45, tilt: -3.0 },
        { cx: 0.54, cy: 0.52, maxW: 0.54, maxH: 0.44, tilt: 0.8 },
        { cx: 0.70, cy: 0.76, maxW: 0.52, maxH: 0.43, tilt: 3.2 }
      ]
    },
    fanShowcase: {
      chapter: 'Chapter 04 · 阶梯扇展',
      page: 'P.04',
      quote: '“把最得意的三张高定画报排成扇形典藏。”',
      slots: [
        { cx: 0.25, cy: 0.54, maxW: 0.48, maxH: 0.52, tilt: -9.5 },
        { cx: 0.50, cy: 0.43, maxW: 0.54, maxH: 0.56, tilt: 0 },
        { cx: 0.75, cy: 0.56, maxW: 0.48, maxH: 0.52, tilt: 9.5 }
      ]
    }
  };

  const deterministicUnit = (seed) => {
    const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };

  // 1:1 移植 iOS LuxurySpecialtyPaperTextureView 印刷级特种纸物理纹理
  const renderSpecialtyPaper = (paper, isCover) => {
    if (!albumCanvas) return;
    const ctx = albumCanvas.getContext('2d');
    if (!ctx) return;
    const w = albumCanvas.width;
    const h = albumCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (isCover) {
      // 封面亚麻布纹 / 丝绒细密横竖织纹
      const step = (paper === 'linen' || paper === 'sakura') ? 5.5 : 8.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 0.6;
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(0,0,0,0.035)';
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      return;
    }

    if (paper === 'linen') {
      // 雾霾蓝 + 暖米白水彩云雾晕染
      const clouds = [
        [0.14, 0.16, 0.58, 'rgba(178,201,222,0.28)'],
        [0.84, 0.24, 0.52, 'rgba(252,245,227,0.38)'],
        [0.76, 0.72, 0.60, 'rgba(178,201,222,0.25)'],
        [0.22, 0.84, 0.54, 'rgba(178,201,222,0.20)']
      ];
      clouds.forEach(([cx, cy, rf, col]) => {
        const r = Math.max(w, h) * rf;
        const g = ctx.createRadialGradient(w * cx, h * cy, 0, w * cx, h * cy, r);
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
      // 手工凹凸立体浮雕肌理
      for (let i = 0; i < 200; i++) {
        const px = deterministicUnit(i * 5 + 1) * w;
        const py = deterministicUnit(i * 5 + 2) * h;
        const rw = 1.6 + deterministicUnit(i * 5 + 3) * 3.2;
        const rh = 1.1 + deterministicUnit(i * 5 + 4) * 2.2;
        ctx.fillStyle = 'rgba(112,128,148,0.08)';
        ctx.beginPath(); ctx.ellipse(px + 0.8, py + 0.8, rw / 2, rh / 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath(); ctx.ellipse(px, py, rw / 2, rh / 2, 0, 0, Math.PI * 2); ctx.fill();
      }
      // 纤细云龙和纸长纤维丝
      for (let i = 0; i < 54; i++) {
        const px = deterministicUnit(i * 6 + 13) * w;
        const py = deterministicUnit(i * 6 + 17) * h;
        const dx = (deterministicUnit(i * 6 + 19) - 0.5) * 36;
        const dy = (deterministicUnit(i * 6 + 23) - 0.5) * 28;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.48)' : 'rgba(158,184,209,0.25)';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + dx * 0.5 + 5, py + dy * 0.5 - 4, px + dx, py + dy);
        ctx.stroke();
      }
    } else if (paper === 'velvet') {
      // 意大利星幻黑珠光 + 洒金星砂与细碎金箔
      for (let i = 0; i < 150; i++) {
        const px = deterministicUnit(i * 5 + 1) * w;
        const py = deterministicUnit(i * 5 + 2) * h;
        const r = 0.6 + deterministicUnit(i * 5 + 3) * 1.2;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,214,107,0.38)' : 'rgba(199,219,255,0.18)';
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < 22; i++) {
        const px = deterministicUnit(i * 7 + 11) * w;
        const py = deterministicUnit(i * 7 + 13) * h;
        ctx.fillStyle = 'rgba(250,209,92,0.28)';
        ctx.fillRect(px, py, 2.2 + deterministicUnit(i * 7 + 17) * 3, 1.3 + deterministicUnit(i * 7 + 19) * 1.8);
      }
    } else if (paper === 'kraft') {
      // 天然植物纤维丝 + 草木暗斑
      for (let i = 0; i < 140; i++) {
        const px = deterministicUnit(i * 4 + 1) * w;
        const py = deterministicUnit(i * 4 + 2) * h;
        const len = 4 + deterministicUnit(i * 4 + 3) * 10;
        const ang = deterministicUnit(i * 4 + 4) * Math.PI * 2;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(82,48,26,0.16)' : 'rgba(245,230,199,0.20)';
        ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(ang) * len, py + Math.sin(ang) * len); ctx.stroke();
      }
      for (let i = 0; i < 80; i++) {
        const px = deterministicUnit(i * 6 + 3) * w;
        const py = deterministicUnit(i * 6 + 5) * h;
        const r = 0.6 + deterministicUnit(i * 6 + 7) * 1.1;
        ctx.fillStyle = 'rgba(71,41,20,0.18)';
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (paper === 'starlight') {
      const palette = ['rgba(143,235,255,0.42)', 'rgba(214,148,255,0.38)', 'rgba(255,199,240,0.32)', 'rgba(255,255,255,0.45)'];
      for (let i = 0; i < 170; i++) {
        const px = deterministicUnit(i * 5 + 2) * w;
        const py = deterministicUnit(i * 5 + 4) * h;
        const r = 0.6 + deterministicUnit(i * 5 + 6) * 1.35;
        ctx.fillStyle = palette[i % palette.length];
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (paper === 'sakura') {
      for (let i = 0; i < 68; i++) {
        const px = deterministicUnit(i * 6 + 1) * w;
        const py = deterministicUnit(i * 6 + 2) * h;
        const dx = (deterministicUnit(i * 6 + 3) - 0.5) * 34;
        const dy = (deterministicUnit(i * 6 + 4) - 0.5) * 28;
        ctx.strokeStyle = 'rgba(255,255,255,0.48)';
        ctx.lineWidth = 0.85;
        ctx.beginPath(); ctx.moveTo(px, py);
        ctx.quadraticCurveTo(px + dx * 0.5 + 5, py + dy * 0.5 - 4, px + dx, py + dy);
        ctx.stroke();
      }
      for (let i = 0; i < 120; i++) {
        const px = deterministicUnit(i * 3 + 7) * w;
        const py = deterministicUnit(i * 3 + 9) * h;
        const r = 0.65 + deterministicUnit(i * 3 + 11) * 1.1;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.55)' : 'rgba(250,158,194,0.32)';
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (paper === 'gallery') {
      for (let i = 0; i < 220; i++) {
        const px = deterministicUnit(i * 4 + 5) * w;
        const py = deterministicUnit(i * 4 + 7) * h;
        const r = 0.7 + deterministicUnit(i * 4 + 9) * 1.25;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.36)' : 'rgba(0,0,0,0.04)';
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  };

  const applyRealLayout = (layoutKey) => {
    const cfg = REAL_LAYOUTS[layoutKey] || REAL_LAYOUTS.heroFocus;
    if (albumChapter) albumChapter.textContent = cfg.chapter;
    if (albumPageNum) albumPageNum.textContent = cfg.page;
    if (albumQuote) albumQuote.textContent = cfg.quote;
    if (!albumSlots) return;
    albumSlots.dataset.layout = layoutKey;

    const slotEls = albumSlots.querySelectorAll('.real-slot');
    slotEls.forEach((el, idx) => {
      const spec = cfg.slots[idx];
      if (!spec) {
        el.classList.add('is-hidden');
        return;
      }
      el.classList.remove('is-hidden');
      el.style.left = `${(spec.cx - spec.maxW / 2) * 100}%`;
      el.style.top = `${(spec.cy - spec.maxH / 2) * 100}%`;
      el.style.width = `${spec.maxW * 100}%`;
      el.style.height = `${spec.maxH * 100}%`;
      el.style.transform = `rotate(${spec.tilt}deg)`;
      el.style.zIndex = String(idx + 1);
    });
  };

  let currentPaper = 'linen';
  let currentSpreadMode = 'cover';

  document.querySelectorAll('[data-paper-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      currentPaper = btn.dataset.paperPick || 'linen';
      document.querySelectorAll('[data-paper-pick]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (albumStack) albumStack.dataset.paper = currentPaper;
      if (albumBook) albumBook.dataset.paper = currentPaper;
      if (albumBadge) albumBadge.textContent = paperBadges[currentPaper] || paperBadges.linen;
      renderSpecialtyPaper(currentPaper, currentSpreadMode === 'cover');
    });
  });

  const showAlbumPage = (mode) => {
    currentSpreadMode = mode;
    document.querySelectorAll('[data-album-page]').forEach((b) => b.classList.toggle('is-active', b.dataset.albumPage === mode));
    const isCover = mode === 'cover';
    if (albumBook) {
      albumBook.classList.remove('is-turning');
      void albumBook.offsetWidth;
      albumBook.classList.add('is-turning');
      albumBook.dataset.spread = isCover ? 'cover' : 'inner';
    }
    if (albumCover) albumCover.classList.toggle('is-visible', isCover);
    if (albumInner) albumInner.classList.toggle('is-visible', !isCover);
    renderSpecialtyPaper(currentPaper, isCover);
    if (!isCover) applyRealLayout(mode);
  };

  document.querySelectorAll('[data-album-page]').forEach((btn) => {
    btn.addEventListener('click', () => showAlbumPage(btn.dataset.albumPage || 'cover'));
  });
  document.getElementById('btn-album-flip')?.addEventListener('click', () => showAlbumPage('heroFocus'));

  // 初始化画册特种纸纹理与默认布局
  renderSpecialtyPaper(currentPaper, true);
  applyRealLayout('heroFocus');

  // 点击画册内任意卡片弹出 3D / 聚光灯 / 全息赏析
  const popModal = document.getElementById('album-pop-modal');
  const popCardWrap = document.getElementById('album-pop-card-wrap');
  const popTitle = document.getElementById('album-pop-title');
  const popSub = document.getElementById('album-pop-sub');

  const POP_META = {
    vogue_orange: { title: '奶膘大橘 · CATCHPET 时尚杂志封面', sub: '金被银床 · 4K 无损精抠特刊' },
    pawpeye_cow: { title: '奶牛霸王 · PAWPEYE 城市萌宠生活志', sub: '软肚皮陷阱 · 奶油美术纸版' },
    instax_shades: { title: '墨镜折耳 · 珠光复古拍立得 INSTAX', sub: '成都市 · 枫林路 · 慢门定格' },
    vogue_lihua: { title: '中华狸花 · 黑金典藏双面特刊', sub: '琥珀云纹 · 街区巡逻队长' }
  };

  const setPopMode = (mode) => {
    if (!popModal) return;
    popModal.dataset.mode = mode;
    popModal.querySelectorAll('[data-pop-mode]').forEach((b) => b.classList.toggle('is-active', b.dataset.popMode === mode));
  };

  const openPopCard = (cardEl, cardId, initialMode = 'prism') => {
    if (!popModal || !popCardWrap || !cardEl) return;
    popCardWrap.innerHTML = '';
    const clone = cardEl.cloneNode(true);
    clone.classList.remove('real-card--cover-size');
    popCardWrap.appendChild(clone);
    const meta = POP_META[cardId] || { title: 'CatchPet 典藏卡', sub: '拖动体验 3D 立体倾角' };
    if (popTitle) popTitle.textContent = meta.title;
    if (popSub) popSub.textContent = meta.sub;
    setPopMode(initialMode);
    popModal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closePopCard = () => {
    if (!popModal) return;
    popModal.hidden = true;
    document.body.style.overflow = '';
    if (popCardWrap) popCardWrap.style.transform = '';
  };

  document.querySelectorAll('.real-slot__card-shell').forEach((shell) => {
    shell.addEventListener('click', () => {
      const slot = shell.closest('.real-slot');
      const cardEl = shell.querySelector('.real-card');
      openPopCard(cardEl, slot?.dataset.cardId, slot?.dataset.showcase || 'prism');
    });
  });
  document.getElementById('btn-cover-preview')?.addEventListener('click', (e) => {
    const cardEl = e.currentTarget.querySelector('.real-card');
    openPopCard(cardEl, 'vogue_orange', 'spotlight');
  });
  document.getElementById('btn-album-pop-close')?.addEventListener('click', closePopCard);
  document.getElementById('album-pop-backdrop')?.addEventListener('click', closePopCard);
  popModal?.querySelectorAll('[data-pop-mode]').forEach((b) => {
    b.addEventListener('click', () => setPopMode(b.dataset.popMode || 'prism'));
  });
  if (popCardWrap) {
    popCardWrap.addEventListener('pointermove', (e) => {
      const r = popCardWrap.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      popCardWrap.style.transform = `rotateY(${nx * 16}deg) rotateX(${-ny * 13}deg)`;
    });
    popCardWrap.addEventListener('pointerleave', () => { popCardWrap.style.transform = ''; });
  }

  // 3. 桌面/手机预览切换 & 刷新 & 全屏弹窗
  const embedShell = document.getElementById('embed-shell');
  document.querySelectorAll('[data-embed-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.embedMode || 'desktop';
      document.querySelectorAll('[data-embed-mode]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (embedShell) embedShell.dataset.mode = mode;
    });
  });
  document.getElementById('btn-embed-reload')?.addEventListener('click', () => {
    if (iframe) iframe.src = webAppEmbedUrl;
  });

  const fsModal = document.getElementById('fullscreen-modal');
  const fsIframe = document.getElementById('fullscreen-iframe');
  const openFullscreen = () => {
    if (!fsModal || !fsIframe) return;
    if (!fsIframe.src) fsIframe.src = webAppUrl;
    fsModal.hidden = false;
    document.body.style.overflow = 'hidden';
  };
  const closeFullscreen = () => {
    if (!fsModal) return;
    fsModal.hidden = true;
    document.body.style.overflow = '';
  };
  ['btn-launch-fullscreen', 'btn-embed-fullscreen'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', openFullscreen);
  });
  document.getElementById('btn-close-fullscreen')?.addEventListener('click', closeFullscreen);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (fsModal && !fsModal.hidden) closeFullscreen();
      if (popModal && !popModal.hidden) closePopCard();
    }
  });
})();
