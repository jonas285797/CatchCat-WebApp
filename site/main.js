(() => {
  // 自动识别当前运行环境（Netlify /site/ 子目录 vs 独立 CatchCat-Site 目录）
  const isHostedUnderSite = /\/site(\/|$)/.test(window.location.pathname);
  const webAppUrl = isHostedUnderSite ? '../index.html' : './app/index.html';
  const webAppEmbedUrl = `${webAppUrl}?skipSplash=1`;

  const iframe = document.getElementById('catchpet-web-iframe');
  const linkNewTab = document.getElementById('link-embed-newtab');
  const linkDirectWeb = document.getElementById('link-direct-web');
  const linkModalNewTab = document.getElementById('link-modal-newtab');
  const urlLabel = document.getElementById('embed-url-label');

  if (iframe) iframe.src = webAppEmbedUrl;
  [linkNewTab, linkDirectWeb, linkModalNewTab].forEach((a) => {
    if (a) a.href = webAppUrl;
  });
  if (urlLabel) {
    urlLabel.textContent = isHostedUnderSite
      ? `${window.location.host} · CatchPet Web Studio（同源直连）`
      : 'CatchPet Web Studio（官网内置版本）';
  }

  // Hero 萌宠典藏卡切换
  const heroPets = [
    {
      img: 'assets/cat-orange.png',
      tag: 'CATCHPET · 典藏全息卡',
      name: '奶膘大橘 · 金被银床',
      note: '温柔跟脚保镖 · 阳光窗台午睡 · 63×88mm 实体标准'
    },
    {
      img: 'assets/cat-lihua.png',
      tag: 'CATCHPET · 时尚杂志画报',
      name: '中华狸花 · 琥珀云纹',
      note: '街区巡逻队长 · 高定杂志封面排版 · 4K 无损直出'
    },
    {
      img: 'assets/cat-cow.png',
      tag: 'CATCHPET · 拍立得纪念卡',
      name: '奶牛霸王 · 乌云盖雪',
      note: '深夜跑酷冠军 · 拍立得手写寄语 · 3D 纪念画册收录'
    },
    {
      img: 'assets/cat-shades.png',
      tag: 'CATCHPET · 全息投影典藏',
      name: '墨镜折耳 · 星渊酷飒',
      note: '派对焦点担当 · 全息光束悬浮 · 600DPI 印厂工程包'
    }
  ];

  const heroImg = document.getElementById('hero-pet-img');
  const heroTag = document.getElementById('hero-pet-tag');
  const heroName = document.getElementById('hero-pet-name');
  const heroNote = document.getElementById('hero-pet-note');

  document.querySelectorAll('[data-hero-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.heroIdx || 0);
      const item = heroPets[idx];
      if (!item) return;
      document.querySelectorAll('[data-hero-idx]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (heroImg) {
        heroImg.style.opacity = '0.25';
        setTimeout(() => {
          heroImg.src = item.img;
          heroImg.style.opacity = '1';
        }, 120);
      }
      if (heroTag) heroTag.textContent = item.tag;
      if (heroName) heroName.textContent = item.name;
      if (heroNote) heroNote.textContent = item.note;
    });
  });

  // 桌面/手机预览切换 & 刷新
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

  // 全屏模态打开 Web 制卡台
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

  ['btn-launch-fullscreen', 'btn-hero-fullscreen', 'btn-embed-fullscreen'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', openFullscreen);
  });
  document.getElementById('btn-close-fullscreen')?.addEventListener('click', closeFullscreen);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && fsModal && !fsModal.hidden) closeFullscreen();
  });

  // 3D 纪念画册三大展示模式预览切换
  const cinemaStage = document.getElementById('cinema-stage');
  const cinemaLabel = document.getElementById('cinema-mode-label');
  const modeLabels = {
    hologram: '全息投影 · 1080×1920 16Mbps',
    spotlight: '聚光灯展台 · 美术馆顶光赏析',
    prism: '3D 悬浮翻面 · 停顿读卡丝滑翻背'
  };
  document.querySelectorAll('[data-showcase]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.showcase || 'hologram';
      document.querySelectorAll('[data-showcase]').forEach((b) => b.classList.toggle('is-active', b === btn));
      if (cinemaStage) cinemaStage.dataset.mode = mode;
      if (cinemaLabel) cinemaLabel.textContent = modeLabels[mode] || modeLabels.hologram;
    });
  });
})();
