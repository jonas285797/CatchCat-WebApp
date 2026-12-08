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

  // 2. 实体精装 3D 纪念画册：6 款特种纸切换 + 封面/内页翻页与排版切换
  const albumBook = document.getElementById('demo-album-book');
  const albumCover = document.getElementById('album-view-cover');
  const albumInner = document.getElementById('album-view-inner');
  const albumBadge = document.getElementById('album-theme-badge');
  const albumSlots = document.getElementById('album-slots');
  const albumChapter = document.getElementById('album-chapter-title');
  const albumPageNum = document.getElementById('album-page-num');

  const paperBadges = {
    linen: 'LINEN EDITION · 亚麻精装',
    velvet: 'ROYAL VELVET · 丝绒典藏',
    kraft: 'VINTAGE ARCHIVE · 火漆纪念',
    starlight: 'CELESTIAL BOOK · 星盘秘藏',
    sakura: 'SAKURA JOURNAL · 樱花手账',
    gallery: 'MUSEUM MONOGRAPH · 典藏画集'
  };

  document.querySelectorAll('[data-paper-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const paper = btn.dataset.paperPick || 'linen';
      document.querySelectorAll('[data-paper-pick]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (albumBook) albumBook.dataset.paper = paper;
      if (albumBadge) albumBadge.textContent = paperBadges[paper] || paperBadges.linen;
    });
  });

  const showAlbumPage = (mode) => {
    document.querySelectorAll('[data-album-page]').forEach((b) => b.classList.toggle('is-active', b.dataset.albumPage === mode));
    const isCover = mode === 'cover';
    if (albumBook) albumBook.dataset.spread = isCover ? 'cover' : 'inner';
    if (albumCover) albumCover.classList.toggle('is-visible', isCover);
    if (albumInner) albumInner.classList.toggle('is-visible', !isCover);
    if (!isCover && albumSlots) {
      albumSlots.dataset.layout = mode;
      const meta = {
        heroFocus: ['Chapter 01 · 焦点主副', 'P.01'],
        scrapbookFour: ['Chapter 02 · 错落四格', 'P.02'],
        editorialCascade: ['Chapter 03 · 错位画廊', 'P.03']
      }[mode] || ['Chapter 01 · 温暖初遇', 'P.01'];
      if (albumChapter) albumChapter.textContent = meta[0];
      if (albumPageNum) albumPageNum.textContent = meta[1];
    }
  };

  document.querySelectorAll('[data-album-page]').forEach((btn) => {
    btn.addEventListener('click', () => showAlbumPage(btn.dataset.albumPage || 'cover'));
  });
  document.getElementById('btn-album-flip')?.addEventListener('click', () => showAlbumPage('heroFocus'));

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
    if (e.key === 'Escape' && fsModal && !fsModal.hidden) closeFullscreen();
  });
})();
