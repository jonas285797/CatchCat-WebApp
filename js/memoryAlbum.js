/**
 * CatchPet Web · 交互式 3D 纪念画册 + 全息投影 / 聚光灯展台 / 3D 悬浮翻面 + 1080×1920 高码率视频导出引擎
 * 1:1 对齐 iOS MemoryAlbumVideoExporter.swift 视觉质感、停留节奏、严格按需展示与零画质妥协铁律
 */

const DRAFT_STORAGE_KEY = 'catchpet_memory_album_draft_v1';
const SAVED_STORAGE_KEY = 'catchpet_saved_memory_albums_v1';

export const SHOWCASE_STYLES = [
  {
    id: 'none',
    label: '不展示',
    shortBadge: '设展示',
    icon: '✦',
    accent: 'rgba(255,255,255,0.78)',
    subtitle: '仅在画册页面静置呈现，导出影片时不会单独弹出展示'
  },
  {
    id: 'hologramProjection',
    label: '全息投影',
    shortBadge: '全息',
    icon: '◈',
    accent: '#47ebff',
    subtitle: '底部光环投射青紫全息光束 + 扫描光纹悬浮呈现，支持双面翻转',
    recommended: true
  },
  {
    id: 'spotlightGallery',
    label: '聚光灯展台',
    shortBadge: '聚光',
    icon: '☀',
    accent: '#ffd16b',
    subtitle: '顶光画廊暖金聚光灯束 + 暗场星尘浮光，缓慢推近典藏赏析'
  },
  {
    id: 'prismFloat3D',
    label: '3D 悬浮翻面',
    shortBadge: '3D',
    icon: '❖',
    accent: '#23d19a',
    subtitle: '经典 3D 破框悬浮 + 舒缓停顿读卡 + 丝滑翻转展示卡背'
  }
];

export const ALBUM_COVER_STYLES = {
  linenBotanical: {
    id: 'linenBotanical',
    label: '暖白亚麻烫金',
    badge: 'LINEN EDITION · 亚麻精装',
    coverTop: '#f0e6d4',
    coverBottom: '#ded1ba',
    spine: '#c2ab8c',
    foil: '#a87838',
    title: '#2e241c',
    innerTop: '#f9f4e8',
    innerBottom: '#efe6d5',
    ink: '#2e2621',
    accent: '#a87838',
    mistPaper: true
  },
  velvetGold: {
    id: 'velvetGold',
    label: '暗夜丝绒金箔',
    badge: 'ROYAL VELVET · 丝绒典藏',
    coverTop: '#141c33',
    coverBottom: '#0a0d1c',
    spine: '#080a14',
    foil: '#f5cc61',
    title: '#faf0db',
    innerTop: '#171f36',
    innerBottom: '#0d1221',
    ink: '#f5f2eb',
    accent: '#f5cc61'
  },
  kraftWaxSeal: {
    id: 'kraftWaxSeal',
    label: '复古牛皮火漆',
    badge: 'VINTAGE ARCHIVE · 火漆纪念',
    coverTop: '#8a5e3d',
    coverBottom: '#633d24',
    spine: '#472917',
    foil: '#f5d68f',
    title: '#faf0db',
    innerTop: '#e3cfb0',
    innerBottom: '#d1b894',
    ink: '#3d2617',
    accent: '#b88240'
  },
  starlightArcana: {
    id: 'starlightArcana',
    label: '星盘典藏精装',
    badge: 'CELESTIAL BOOK · 星盘秘藏',
    coverTop: '#171236',
    coverBottom: '#0a081f',
    spine: '#0d0a24',
    foil: '#d6e0ff',
    title: '#faf0db',
    innerTop: '#14122e',
    innerBottom: '#0a0a1c',
    ink: '#f5f2eb',
    accent: '#d6e0ff'
  },
  sakuraFabric: {
    id: 'sakuraFabric',
    label: '樱花布艺手账',
    badge: 'SAKURA JOURNAL · 樱花手账',
    coverTop: '#f2dbe0',
    coverBottom: '#e0bfc9',
    spine: '#c994a6',
    foil: '#ad4d6b',
    title: '#2e241c',
    innerTop: '#fcf2f5',
    innerBottom: '#f2e3e8',
    ink: '#2e2621',
    accent: '#ad4d6b'
  },
  galleryMinimal: {
    id: 'galleryMinimal',
    label: '美术馆极简集',
    badge: 'MUSEUM MONOGRAPH · 典藏画集',
    coverTop: '#f5f5f0',
    coverBottom: '#e6e6de',
    spine: '#29292e',
    foil: '#29292e',
    title: '#2e241c',
    innerTop: '#fafaf6',
    innerBottom: '#f0f0eb',
    ink: '#2e2621',
    accent: '#29292e'
  }
};

export const ALBUM_LAYOUTS = {
  heroFocus: {
    id: 'heroFocus',
    label: '焦点主副',
    slots: [
      { cx: 0.50, cy: 0.31, maxW: 0.72, maxH: 0.50, tilt: -1.6 },
      { cx: 0.27, cy: 0.77, maxW: 0.48, maxH: 0.40, tilt: -3.0 },
      { cx: 0.73, cy: 0.76, maxW: 0.48, maxH: 0.40, tilt: 2.6 }
    ]
  },
  scrapbookFour: {
    id: 'scrapbookFour',
    label: '错落四格',
    slots: [
      { cx: 0.27, cy: 0.29, maxW: 0.49, maxH: 0.45, tilt: -2.8 },
      { cx: 0.74, cy: 0.31, maxW: 0.49, maxH: 0.45, tilt: 2.4 },
      { cx: 0.28, cy: 0.74, maxW: 0.49, maxH: 0.45, tilt: 2.0 },
      { cx: 0.73, cy: 0.73, maxW: 0.49, maxH: 0.45, tilt: -2.6 }
    ]
  },
  mixedEditorial: {
    id: 'mixedEditorial',
    label: '横竖画报',
    slots: [
      { cx: 0.24, cy: 0.28, maxW: 0.42, maxH: 0.43, tilt: -1.4 },
      { cx: 0.71, cy: 0.28, maxW: 0.54, maxH: 0.35, tilt: 1.2 },
      { cx: 0.19, cy: 0.74, maxW: 0.34, maxH: 0.42, tilt: -2.0 },
      { cx: 0.50, cy: 0.76, maxW: 0.34, maxH: 0.42, tilt: 0.6 },
      { cx: 0.81, cy: 0.73, maxW: 0.34, maxH: 0.42, tilt: 2.2 }
    ]
  },
  binderSleeve: {
    id: 'binderSleeve',
    label: '典藏卡册',
    slots: [
      { cx: 0.28, cy: 0.29, maxW: 0.47, maxH: 0.46, tilt: 0 },
      { cx: 0.74, cy: 0.29, maxW: 0.47, maxH: 0.46, tilt: 0 },
      { cx: 0.28, cy: 0.74, maxW: 0.47, maxH: 0.46, tilt: 0 },
      { cx: 0.74, cy: 0.74, maxW: 0.47, maxH: 0.46, tilt: 0 }
    ]
  },
  diagonalTrio: {
    id: 'diagonalTrio',
    label: '对角三连',
    slots: [
      { cx: 0.29, cy: 0.25, maxW: 0.54, maxH: 0.43, tilt: -3.6 },
      { cx: 0.67, cy: 0.51, maxW: 0.62, maxH: 0.43, tilt: 3.0 },
      { cx: 0.34, cy: 0.78, maxW: 0.62, maxH: 0.43, tilt: -2.2 }
    ]
  },
  mirrorDuo: {
    id: 'mirrorDuo',
    label: '镜像双拼',
    slots: [
      { cx: 0.42, cy: 0.28, maxW: 0.78, maxH: 0.49, tilt: -4.0 },
      { cx: 0.58, cy: 0.72, maxW: 0.78, maxH: 0.49, tilt: 4.0 }
    ]
  },
  editorialCascade: {
    id: 'editorialCascade',
    label: '错位画廊',
    slots: [
      { cx: 0.36, cy: 0.27, maxW: 0.68, maxH: 0.46, tilt: -3.0 },
      { cx: 0.56, cy: 0.52, maxW: 0.53, maxH: 0.45, tilt: 0.8 },
      { cx: 0.72, cy: 0.76, maxW: 0.51, maxH: 0.43, tilt: 3.2 }
    ]
  },
  fanShowcase: {
    id: 'fanShowcase',
    label: '阶梯扇展',
    slots: [
      { cx: 0.26, cy: 0.54, maxW: 0.49, maxH: 0.53, tilt: -9.5 },
      { cx: 0.50, cy: 0.44, maxW: 0.55, maxH: 0.57, tilt: 0 },
      { cx: 0.74, cy: 0.56, maxW: 0.49, maxH: 0.53, tilt: 9.5 }
    ]
  }
};

function getShowcaseMeta(id) {
  return SHOWCASE_STYLES.find((s) => s.id === id) || SHOWCASE_STYLES[0];
}

function makeBlankPage(index = 0) {
  const layoutKeys = Object.keys(ALBUM_LAYOUTS);
  const layoutId = index === 0 ? 'heroFocus' : layoutKeys[index % layoutKeys.length];
  const cap = ALBUM_LAYOUTS[layoutId].slots.length;
  return {
    id: `pg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    layout: layoutId,
    chapterTitle: `Chapter ${String(index + 1).padStart(2, '0')} · ${index === 0 ? '温暖初遇' : '闪光回忆'}`,
    noteText: '点击空白槽位放入你喜欢的卡片。',
    cardIDs: Array(cap).fill(null),
    cardNotes: Array(cap).fill(''),
    slotShowcaseStyles: Array(cap).fill('none'),
    enableTilt: true
  };
}

function normalizePage(p) {
  const layout = ALBUM_LAYOUTS[p.layout] || ALBUM_LAYOUTS.heroFocus;
  const cap = layout.slots.length;
  const pad = (arr, fill) => {
    const base = Array.isArray(arr) ? arr.slice(0, cap) : [];
    while (base.length < cap) base.push(fill);
    return base;
  };
  return {
    ...p,
    layout: layout.id,
    cardIDs: pad(p.cardIDs, null),
    cardNotes: pad(p.cardNotes, ''),
    slotShowcaseStyles: pad(p.slotShowcaseStyles, 'none'),
    enableTilt: p.enableTilt !== false
  };
}

export function loadSavedMemoryAlbums() {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSealedAlbum(album) {
  const list = loadSavedMemoryAlbums();
  list.unshift(album);
  localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(list));
}

export function deleteSavedMemoryAlbum(id) {
  const list = loadSavedMemoryAlbums().filter((a) => a.id !== id);
  localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(list));
}

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (!d || !Array.isArray(d.pages) || !d.pages.length) return null;
    d.pages = d.pages.map(normalizePage);
    return d;
  } catch {
    return null;
  }
}

function saveDraft(draft) {
  localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

function clearDraft() {
  localStorage.removeItem(DRAFT_STORAGE_KEY);
}

function easeOutCubic(x) {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutCubic(x) {
  const c = Math.max(0, Math.min(1, x));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function injectMemoryAlbumStyles() {
  if (document.getElementById('catchpet-memory-album-css')) return;
  const style = document.createElement('style');
  style.id = 'catchpet-memory-album-css';
  style.textContent = `
    .ma-backdrop {
      position: fixed; inset: 0; z-index: 950;
      background: #0b1020; display: flex; flex-direction: column;
      color: #fff; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
    }
    .ma-backdrop[hidden] { display: none !important; }
    .ma-topbar {
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
      padding: 12px 16px 8px; border-bottom: 1px solid rgba(255,255,255,0.08);
      background: rgba(12,18,34,0.92);
    }
    .ma-title-input {
      background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.14);
      color: #fff; font-weight: 800; font-size: 14px; border-radius: 10px;
      padding: 6px 10px; min-width: 180px; max-width: 260px;
    }
    .ma-btn {
      border: none; border-radius: 999px; padding: 6px 12px; font-size: 12px;
      font-weight: 800; cursor: pointer; display: inline-flex; align-items: center; gap: 4px;
      background: rgba(255,255,255,0.12); color: #fff; transition: transform .15s, opacity .15s;
    }
    .ma-btn:hover { opacity: 0.92; }
    .ma-btn:active { transform: scale(0.96); }
    .ma-btn--amber { background: #ffb81a; color: #121214; }
    .ma-btn--jade { background: #23d19a; color: #0a1410; }
    .ma-btn--danger { background: rgba(255,88,88,0.20); color: #ff8e8e; }
    .ma-stage-wrap {
      flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center;
      padding: 12px 16px; position: relative; overflow: hidden;
    }
    .ma-book-page {
      position: relative; aspect-ratio: 0.67; height: min(100%, 620px); max-width: 100%;
      border-radius: 16px; overflow: hidden; box-shadow: 0 22px 48px rgba(0,0,0,0.52);
      transition: transform .35s cubic-bezier(.22,.1,.22,1);
    }
    .ma-slot {
      position: absolute; transform-origin: center; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 4px;
    }
    .ma-slot-card-wrap {
      position: relative; display: flex; align-items: center; justify-content: center;
      cursor: pointer; border-radius: 8px; overflow: hidden;
      box-shadow: 0 6px 14px rgba(0,0,0,0.30); transition: transform .2s;
    }
    .ma-slot-card-wrap:hover { transform: scale(1.02); }
    .ma-slot-card-wrap img {
      display: block; max-width: 100%; max-height: 100%; object-fit: contain; border-radius: 8px;
    }
    .ma-slot-badge {
      position: absolute; right: 5px; bottom: 5px; z-index: 4;
      border: 1px solid rgba(255,255,255,0.45); border-radius: 999px;
      padding: 2px 7px; font-size: 10px; font-weight: 900; cursor: pointer;
      display: inline-flex; align-items: center; gap: 3px;
    }
    .ma-slot-empty {
      width: 88%; height: 86%; border-radius: 10px; border: 1.5px dashed rgba(168,120,56,0.55);
      background: rgba(0,0,0,0.05); cursor: pointer; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: 4px; font-size: 11px; font-weight: 700;
    }
    .ma-deck {
      padding: 8px 16px 14px; border-top: 1px solid rgba(255,255,255,0.08);
      background: rgba(12,18,34,0.94); display: flex; flex-direction: column; gap: 8px;
    }
    .ma-deck-row {
      display: flex; align-items: center; gap: 6px; overflow-x: auto; scrollbar-width: none;
    }
    .ma-deck-row::-webkit-scrollbar { display: none; }
    .ma-pill {
      white-space: nowrap; border: none; border-radius: 999px; padding: 6px 11px;
      font-size: 11px; font-weight: 700; cursor: pointer;
      background: rgba(255,255,255,0.10); color: rgba(255,255,255,0.88);
    }
    .ma-pill.is-active { background: #ffb81a; color: #121214; font-weight: 900; }
    .ma-overlay {
      position: fixed; inset: 0; z-index: 980; display: flex; flex-direction: column;
      align-items: center; justify-content: space-between; padding: 18px 20px 24px;
      overflow: hidden;
    }
    .ma-overlay--hologram {
      background: linear-gradient(180deg, rgba(2,8,24,0.96), rgba(5,16,38,0.96), rgba(8,5,26,0.96));
    }
    .ma-overlay--spotlight {
      background: linear-gradient(180deg, rgba(16,13,10,0.96), rgba(6,6,8,0.97), rgba(3,3,5,0.98));
    }
    .ma-overlay--prism {
      background: rgba(7,10,20,0.95);
    }
    .ma-holo-beam {
      position: absolute; inset: 0; pointer-events: none; z-index: 0;
    }
    .ma-holo-cone {
      position: absolute; left: 50%; bottom: 16%; transform: translateX(-50%);
      width: min(92vw, 540px); height: 68vh;
      clip-path: polygon(30% 100%, 70% 100%, 100% 0%, 0% 0%);
      background: linear-gradient(0deg, rgba(64,235,255,0.34), rgba(145,92,255,0.16) 48%, rgba(64,235,255,0.02) 85%, transparent);
      filter: blur(8px); animation: maPulse 2.4s ease-in-out infinite;
    }
    .ma-holo-rings {
      position: absolute; left: 50%; bottom: 14%; transform: translateX(-50%);
      width: min(68vw, 340px); height: 48px; border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(71,235,255,0.58), rgba(145,92,255,0.22) 55%, transparent 75%);
      border: 2px solid rgba(71,235,255,0.85);
      box-shadow: 0 0 28px rgba(71,235,255,0.65), inset 0 0 18px rgba(145,92,255,0.55);
      animation: maPulse 2.4s ease-in-out infinite;
    }
    .ma-spot-cone {
      position: absolute; left: 50%; top: 0; transform: translateX(-50%);
      width: min(96vw, 560px); height: 82vh;
      clip-path: polygon(41% 0%, 59% 0%, 100% 100%, 0% 100%);
      background: linear-gradient(180deg, rgba(255,222,135,0.36), rgba(255,208,110,0.14) 52%, transparent);
      filter: blur(12px); pointer-events: none; z-index: 0;
    }
    .ma-spot-floor {
      position: absolute; left: 50%; bottom: 14%; transform: translateX(-50%);
      width: min(74vw, 380px); height: 44px; border-radius: 50%;
      background: radial-gradient(ellipse at center, rgba(255,215,120,0.38), transparent 72%);
      pointer-events: none; z-index: 0;
    }
    .ma-pop-card-stage {
      position: relative; z-index: 2; perspective: 1100px; flex: 1;
      display: flex; align-items: center; justify-content: center; width: 100%;
    }
    .ma-pop-card {
      position: relative; max-width: min(86vw, 380px); max-height: 58vh;
      border-radius: 14px; overflow: hidden; cursor: grab;
      transition: transform .18s ease-out;
    }
    .ma-pop-card--hologram {
      box-shadow: 0 0 36px rgba(56,225,255,0.58), 0 12px 32px rgba(0,0,0,0.55);
      animation: maFloat 2.6s ease-in-out infinite;
    }
    .ma-pop-card--hologram::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background:
        repeating-linear-gradient(0deg, rgba(71,235,255,0.12) 0px, rgba(71,235,255,0.12) 1px, transparent 1px, transparent 5px),
        linear-gradient(180deg, transparent 20%, rgba(71,235,255,0.28) 50%, rgba(168,115,255,0.16) 62%, transparent 80%);
      background-size: 100% 100%, 100% 220%;
      mix-blend-mode: screen;
      animation: maScan 2.2s linear infinite;
    }
    .ma-pop-card--spotlight {
      box-shadow: 0 0 36px rgba(255,209,107,0.36), 0 22px 46px rgba(0,0,0,0.72);
    }
    .ma-pop-card--prism {
      box-shadow: 0 22px 48px rgba(0,0,0,0.72);
    }
    .ma-pop-card img {
      display: block; max-width: min(86vw, 380px); max-height: 58vh; object-fit: contain;
    }
    .ma-sheet {
      position: fixed; inset: 0; z-index: 990; background: rgba(4,8,18,0.78);
      display: flex; align-items: flex-end; justify-content: center;
    }
    .ma-sheet-card {
      width: min(560px, 100%); max-height: 80vh; overflow-y: auto;
      background: #141c30; border-radius: 20px 20px 0 0; padding: 18px 18px 26px;
      border-top: 1px solid rgba(255,255,255,0.12);
    }
    .ma-style-option {
      width: 100%; text-align: left; border-radius: 14px; padding: 11px 13px;
      background: rgba(255,255,255,0.06); border: 1.5px solid rgba(255,255,255,0.10);
      color: #fff; cursor: pointer; display: flex; align-items: center; gap: 12px;
      margin-bottom: 9px;
    }
    .ma-export-banner {
      position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 999;
      background: rgba(15,22,40,0.94); border: 1px solid rgba(255,184,26,0.55);
      border-radius: 999px; padding: 8px 16px; font-size: 12px; font-weight: 800;
      display: flex; align-items: center; gap: 10px; box-shadow: 0 10px 28px rgba(0,0,0,0.45);
    }
    .ma-saved-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 12px; margin-top: 10px;
    }
    .ma-saved-card {
      background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12);
      border-radius: 16px; padding: 10px; cursor: pointer; position: relative;
      display: flex; flex-direction: column; gap: 6px;
    }
    @keyframes maPulse { 0%,100% { opacity: 0.84; transform: translateX(-50%) scale(0.97); } 50% { opacity: 1; transform: translateX(-50%) scale(1.04); } }
    @keyframes maFloat { 0%,100% { transform: translateY(4px); } 50% { transform: translateY(-10px); } }
    @keyframes maScan { 0% { background-position: 0 0, 0 -100%; } 100% { background-position: 0 0, 0 200%; } }
  `;
  document.head.appendChild(style);
}

let apiHooks = null;
let rootModal = null;

const albumState = {
  readOnly: false,
  title: '我的萌宠纪念画册 · 2026',
  coverStyle: 'linenBotanical',
  coverCardID: null,
  pages: [makeBlankPage(0)],
  pageIndex: -1, // -1 cover, 0..N-1 inner pages
  isArrangeMode: false,
  swapSourceSlot: null,
  exporting: false,
  exportProgress: 0,
  cardImageCache: new Map() // cardId -> { frontImg, backImg, frontUrl, backUrl }
};

async function ensureCardImages(card) {
  if (!card || !apiHooks) return { frontImg: null, backImg: null, frontUrl: null, backUrl: null };
  if (albumState.cardImageCache.has(card.id)) return albumState.cardImageCache.get(card.id);
  const frontUrl = await apiHooks.getCardFrontUrl(card);
  const backUrl = await apiHooks.getCardBackUrl(card);
  const loadImg = (url) =>
    new Promise((resolve) => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = url;
    });
  const [frontImg, backImg] = await Promise.all([loadImg(frontUrl), loadImg(backUrl)]);
  const entry = { frontImg, backImg, frontUrl, backUrl };
  albumState.cardImageCache.set(card.id, entry);
  return entry;
}

export function initMemoryAlbum(hooks) {
  apiHooks = hooks;
  injectMemoryAlbumStyles();

  const btnOpen = document.getElementById('btn-open-memory-album');
  if (btnOpen) {
    btnOpen.addEventListener('click', () => openMemoryAlbumModal(null));
  }
  renderSavedAlbumsWall();
}

export function renderSavedAlbumsWall() {
  const wall = document.getElementById('dex-albums-wall');
  const grid = document.getElementById('dex-albums-grid');
  const countEl = document.getElementById('dex-mode-albums-label');
  const list = loadSavedMemoryAlbums();
  if (countEl) countEl.textContent = `画册 (${list.length})`;
  if (!wall || !grid) return;
  if (!list.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:40px 16px;color:rgba(255,255,255,0.62);font-size:13px;">还没有存入图鉴的纪念画册，点击右上角「制作画册」开始自由排版。</div>`;
    return;
  }
  grid.innerHTML = '';
  list.forEach((album) => {
    const theme = ALBUM_COVER_STYLES[album.coverStyle] || ALBUM_COVER_STYLES.linenBotanical;
    const totalCards = (album.pages || []).reduce((s, p) => s + (p.cardIDs || []).filter(Boolean).length, 0);
    const card = document.createElement('div');
    card.className = 'ma-saved-card';
    card.innerHTML = `
      <div style="aspect-ratio:0.72;border-radius:12px;padding:12px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:linear-gradient(145deg,${theme.coverTop},${theme.coverBottom});border:1.5px solid ${theme.foil};color:${theme.title};position:relative;">
        <div style="font-size:10px;letter-spacing:1px;color:${theme.foil};font-weight:800;margin-bottom:6px;">${theme.label}</div>
        <div style="font-size:14px;font-weight:900;line-height:1.3;">${escapeHtml(album.title)}</div>
        <div style="font-size:11px;opacity:0.78;margin-top:6px;">${album.pages.length} 页 · ${totalCards} 张卡</div>
        <button type="button" class="ma-del-saved" title="删除画册" style="position:absolute;top:6px;right:6px;width:24px;height:24px;border-radius:50%;border:none;background:rgba(0,0,0,0.45);color:#fff;cursor:pointer;font-size:12px;">✕</button>
      </div>
      <div style="font-size:11px;color:rgba(255,255,255,0.75);text-align:center;">🔒 轻触翻阅 · 全息 / 聚光 / 3D 展示</div>
    `;
    card.querySelector('.ma-del-saved').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteSavedMemoryAlbum(album.id);
      renderSavedAlbumsWall();
    });
    card.addEventListener('click', () => openMemoryAlbumModal(album));
    grid.appendChild(card);
  });
}

function escapeHtml(s) {
  return String(s || '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

export async function openMemoryAlbumModal(readOnlyAlbum = null) {
  injectMemoryAlbumStyles();
  albumState.cardImageCache.clear();
  albumState.isArrangeMode = false;
  albumState.swapSourceSlot = null;

  if (readOnlyAlbum) {
    albumState.readOnly = true;
    albumState.title = readOnlyAlbum.title || '我的萌宠纪念画册';
    albumState.coverStyle = readOnlyAlbum.coverStyle || 'linenBotanical';
    albumState.coverCardID = readOnlyAlbum.coverCardID || null;
    albumState.pages = (readOnlyAlbum.pages || [makeBlankPage(0)]).map(normalizePage);
    albumState.pageIndex = -1;
  } else {
    albumState.readOnly = false;
    const draft = loadDraft();
    if (draft) {
      albumState.title = draft.title || '我的萌宠纪念画册 · 2026';
      albumState.coverStyle = draft.coverStyle || 'linenBotanical';
      albumState.coverCardID = draft.coverCardID || null;
      albumState.pages = draft.pages.map(normalizePage);
      albumState.pageIndex = -1;
      apiHooks?.showToast?.('已恢复上次保存的画册草稿');
    } else {
      albumState.title = '我的萌宠纪念画册 · 2026';
      albumState.coverStyle = 'linenBotanical';
      albumState.coverCardID = null;
      albumState.pages = [makeBlankPage(0)];
      albumState.pageIndex = -1;
    }
  }

  if (!rootModal) {
    rootModal = document.createElement('div');
    rootModal.className = 'ma-backdrop';
    rootModal.id = 'modal-memory-album';
    document.body.appendChild(rootModal);
  }
  rootModal.hidden = false;
  await renderAlbumModal();
}

function closeMemoryAlbumModal() {
  if (rootModal) rootModal.hidden = true;
}

function findCardById(id) {
  if (!id || !apiHooks) return null;
  return (apiHooks.getCards() || []).find((c) => c.id === id) || null;
}

async function renderAlbumModal() {
  if (!rootModal) return;
  const theme = ALBUM_COVER_STYLES[albumState.coverStyle] || ALBUM_COVER_STYLES.linenBotanical;
  const page = albumState.pageIndex >= 0 ? albumState.pages[albumState.pageIndex] : null;
  const totalCards = albumState.pages.reduce((s, p) => s + p.cardIDs.filter(Boolean).length, 0);

  rootModal.innerHTML = `
    <div class="ma-topbar">
      <button type="button" class="ma-btn" id="ma-close">✕ 关闭</button>
      ${albumState.readOnly
        ? `<strong style="font-size:15px;">${escapeHtml(albumState.title)}</strong>`
        : `<input type="text" class="ma-title-input" id="ma-title-input" value="${escapeHtml(albumState.title)}" maxlength="28">`}
      <div style="flex:1"></div>
      ${!albumState.readOnly ? `
        <button type="button" class="ma-btn ${albumState.isArrangeMode ? 'ma-btn--jade' : ''}" id="ma-arrange">${albumState.isArrangeMode ? '✓ 完成排卡' : '⇅ 排卡'}</button>
        <button type="button" class="ma-btn" id="ma-save-draft">💾 存草稿</button>
        <button type="button" class="ma-btn ma-btn--danger" id="ma-clear">🗑 清空</button>
        <button type="button" class="ma-btn ma-btn--jade" id="ma-save-dex">🔖 存图鉴</button>
      ` : ''}
      <button type="button" class="ma-btn ma-btn--amber" id="ma-export-video" ${albumState.exporting ? 'disabled' : ''}>🎬 导出高清影片</button>
    </div>

    <div class="ma-stage-wrap">
      <div class="ma-book-page" id="ma-book-page"></div>
    </div>

    <div class="ma-deck">
      <div class="ma-deck-row" style="justify-content:space-between;">
        <button type="button" class="ma-btn" id="ma-prev" ${albumState.pageIndex <= -1 ? 'disabled style="opacity:.35"' : ''}>‹ ${albumState.pageIndex === 0 ? '回封面' : '上一页'}</button>
        <div style="display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;">
          ${!albumState.readOnly && albumState.pageIndex >= 0 && albumState.pages.length > 1 ? `<button type="button" class="ma-btn ma-btn--danger" id="ma-del-page">－删页</button>` : ''}
          <span>${albumState.pageIndex < 0 ? `精装封面 · 共 ${albumState.pages.length} 页` : `第 ${albumState.pageIndex + 1} / ${albumState.pages.length} 页`}</span>
          ${!albumState.readOnly ? `<button type="button" class="ma-btn ma-btn--amber" id="ma-add-page">＋加页</button>` : ''}
        </div>
        <button type="button" class="ma-btn" id="ma-next" ${albumState.pageIndex >= albumState.pages.length - 1 ? 'disabled style="opacity:.35"' : ''}>${albumState.pageIndex < 0 ? '翻开画册' : '下一页'} ›</button>
      </div>

      ${!albumState.readOnly ? `
        <div class="ma-deck-row" id="ma-style-strip">
          ${albumState.pageIndex < 0
            ? Object.values(ALBUM_COVER_STYLES).map((st) => `<button type="button" class="ma-pill ${albumState.coverStyle === st.id ? 'is-active' : ''}" data-cover-style="${st.id}">${st.label}</button>`).join('')
            : Object.values(ALBUM_LAYOUTS).map((ly) => `<button type="button" class="ma-pill ${page && page.layout === ly.id ? 'is-active' : ''}" data-layout-id="${ly.id}">${ly.label}(${ly.slots.length}卡)</button>`).join('')}
        </div>
      ` : ''}
    </div>
  `;

  rootModal.querySelector('#ma-close').addEventListener('click', closeMemoryAlbumModal);
  const titleInput = rootModal.querySelector('#ma-title-input');
  if (titleInput) {
    titleInput.addEventListener('input', (e) => { albumState.title = e.target.value; });
  }
  rootModal.querySelector('#ma-prev')?.addEventListener('click', () => {
    if (albumState.pageIndex > -1) {
      albumState.pageIndex -= 1;
      albumState.swapSourceSlot = null;
      renderAlbumModal();
    }
  });
  rootModal.querySelector('#ma-next')?.addEventListener('click', () => {
    if (albumState.pageIndex < albumState.pages.length - 1) {
      albumState.pageIndex += 1;
      albumState.swapSourceSlot = null;
      renderAlbumModal();
    }
  });
  rootModal.querySelector('#ma-add-page')?.addEventListener('click', () => {
    albumState.pages.push(makeBlankPage(albumState.pages.length));
    albumState.pageIndex = albumState.pages.length - 1;
    renderAlbumModal();
  });
  rootModal.querySelector('#ma-del-page')?.addEventListener('click', () => {
    if (albumState.pages.length > 1 && albumState.pageIndex >= 0) {
      albumState.pages.splice(albumState.pageIndex, 1);
      albumState.pageIndex = Math.min(albumState.pageIndex, albumState.pages.length - 1);
      renderAlbumModal();
    }
  });
  rootModal.querySelector('#ma-arrange')?.addEventListener('click', () => {
    albumState.isArrangeMode = !albumState.isArrangeMode;
    albumState.swapSourceSlot = null;
    renderAlbumModal();
  });
  rootModal.querySelector('#ma-save-draft')?.addEventListener('click', () => {
    saveDraft({
      title: albumState.title,
      coverStyle: albumState.coverStyle,
      coverCardID: albumState.coverCardID,
      pages: albumState.pages,
      updatedAt: Date.now()
    });
    apiHooks?.showToast?.('画册草稿已保存，下次打开自动恢复');
  });
  rootModal.querySelector('#ma-clear')?.addEventListener('click', () => {
    clearDraft();
    albumState.pages = [makeBlankPage(0)];
    albumState.coverCardID = null;
    albumState.pageIndex = -1;
    albumState.isArrangeMode = false;
    albumState.swapSourceSlot = null;
    apiHooks?.showToast?.('已清空画册，可重新开始自由排版');
    renderAlbumModal();
  });
  rootModal.querySelector('#ma-save-dex')?.addEventListener('click', () => {
    saveSealedAlbum({
      id: `alb_${Date.now()}`,
      title: albumState.title || '我的萌宠纪念画册',
      coverStyle: albumState.coverStyle,
      coverCardID: albumState.coverCardID,
      pages: JSON.parse(JSON.stringify(albumState.pages)),
      createdAt: Date.now()
    });
    clearDraft();
    renderSavedAlbumsWall();
    apiHooks?.showToast?.('画册已封印存入图鉴！');
  });
  rootModal.querySelector('#ma-export-video')?.addEventListener('click', () => exportAlbumVideo());

  rootModal.querySelectorAll('[data-cover-style]').forEach((btn) => {
    btn.addEventListener('click', () => {
      albumState.coverStyle = btn.dataset.coverStyle;
      renderAlbumModal();
    });
  });
  rootModal.querySelectorAll('[data-layout-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (albumState.pageIndex < 0) return;
      const cur = albumState.pages[albumState.pageIndex];
      cur.layout = btn.dataset.layoutId;
      albumState.pages[albumState.pageIndex] = normalizePage(cur);
      renderAlbumModal();
    });
  });

  const bookEl = rootModal.querySelector('#ma-book-page');
  if (albumState.pageIndex < 0) {
    await renderCoverView(bookEl, theme, totalCards);
  } else {
    await renderInnerPageView(bookEl, page, albumState.pageIndex + 1, theme);
  }
}

async function renderCoverView(el, theme, totalCards) {
  const allCards = apiHooks?.getCards?.() || [];
  let coverCard = findCardById(albumState.coverCardID) || allCards[0] || null;
  const coverMedia = coverCard ? await ensureCardImages(coverCard) : null;

  el.style.background = `linear-gradient(145deg, ${theme.coverTop}, ${theme.coverBottom})`;
  el.style.border = `1.5px solid ${theme.foil}`;
  el.innerHTML = `
    <div style="position:absolute;left:0;top:0;bottom:0;width:16px;background:${theme.spine};opacity:.45;border-right:1px solid rgba(0,0,0,0.25);"></div>
    <div style="position:absolute;inset:12px 12px 12px 24px;border:1px solid ${theme.foil};opacity:.58;border-radius:8px;pointer-events:none;"></div>
    <div style="position:relative;height:100%;padding:20px 22px 20px 32px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;">
      <div style="font-size:10px;font-weight:900;letter-spacing:1.4px;color:${theme.foil};">${theme.badge}</div>
      <div id="ma-cover-hero" style="flex:1;width:100%;display:flex;align-items:center;justify-content:center;padding:8px 0;cursor:${albumState.readOnly ? 'default' : 'pointer'};min-height:0;">
        ${coverMedia?.frontUrl
          ? `<img src="${coverMedia.frontUrl}" alt="封面卡" style="max-width:100%;max-height:100%;object-fit:contain;border-radius:10px;border:1px solid ${theme.foil};">`
          : `<div style="width:86%;height:88%;border:1.5px dashed ${theme.foil};border-radius:12px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:${theme.title};gap:6px;padding:12px;">
              <strong style="font-size:14px;">点击选择画册封面卡</strong>
              <span style="font-size:11px;opacity:.7;">导出影片首帧将 1:1 保持完全一致</span>
            </div>`}
      </div>
      <div>
        <div style="font-size:18px;font-weight:900;color:${theme.title};">${escapeHtml(albumState.title)}</div>
        <div style="font-size:12px;color:${theme.title};opacity:.78;margin-top:3px;">共收录 ${albumState.pages.length} 页 · ${totalCards} 张珍藏回忆</div>
      </div>
      <button type="button" id="ma-cover-open" style="margin-top:8px;border:1px solid ${theme.foil};background:rgba(168,120,56,0.14);color:${theme.foil};border-radius:999px;padding:6px 16px;font-size:12px;font-weight:800;cursor:pointer;">轻点翻开画册 ›</button>
    </div>
  `;
  el.querySelector('#ma-cover-open')?.addEventListener('click', () => {
    albumState.pageIndex = 0;
    renderAlbumModal();
  });
  if (!albumState.readOnly) {
    el.querySelector('#ma-cover-hero')?.addEventListener('click', () => openSlotCardPicker(-1));
  }
}

async function renderInnerPageView(el, page, pageNumber, theme) {
  const layout = ALBUM_LAYOUTS[page.layout] || ALBUM_LAYOUTS.heroFocus;
  const mistBg = theme.mistPaper
    ? `radial-gradient(circle at 16% 18%, rgba(178,201,222,0.28), transparent 52%), radial-gradient(circle at 82% 74%, rgba(178,201,222,0.24), transparent 54%), linear-gradient(150deg, ${theme.innerTop}, ${theme.innerBottom})`
    : `linear-gradient(150deg, ${theme.innerTop}, ${theme.innerBottom})`;
  el.style.background = mistBg;
  el.style.border = `1.5px solid ${theme.accent}`;
  el.innerHTML = `
    <div style="position:absolute;left:0;top:0;bottom:0;width:20px;background:linear-gradient(90deg,rgba(0,0,0,0.20),transparent);pointer-events:none;"></div>
    <div style="position:absolute;inset:10px 10px 10px 24px;border:1px solid ${theme.accent};opacity:.32;border-radius:10px;pointer-events:none;"></div>
    <div style="position:relative;height:100%;display:flex;flex-direction:column;padding:12px 14px 10px 28px;">
      <div style="display:flex;justify-content:space-between;align-items:center;color:${theme.ink};font-size:12px;font-weight:900;">
        <span>${escapeHtml(page.chapterTitle)}</span>
        <span style="color:${theme.accent};font-family:monospace;">P.${String(pageNumber).padStart(2, '0')}</span>
      </div>
      <div id="ma-slots-layer" style="position:relative;flex:1;margin:4px 0;"></div>
      <div style="font-size:12px;color:${theme.ink};opacity:.86;font-style:italic;">“${escapeHtml(page.noteText)}”</div>
    </div>
  `;

  const layer = el.querySelector('#ma-slots-layer');
  for (let i = 0; i < layout.slots.length; i++) {
    const spec = layout.slots[i];
    const cardID = page.cardIDs[i];
    const card = findCardById(cardID);
    const styleId = page.slotShowcaseStyles[i] || 'none';
    const styleMeta = getShowcaseMeta(styleId);
    const isSwap = albumState.isArrangeMode && albumState.swapSourceSlot === i;

    const slotEl = document.createElement('div');
    slotEl.className = 'ma-slot';
    slotEl.style.left = `${(spec.cx - spec.maxW / 2) * 100}%`;
    slotEl.style.top = `${(spec.cy - spec.maxH / 2) * 100}%`;
    slotEl.style.width = `${spec.maxW * 100}%`;
    slotEl.style.height = `${spec.maxH * 100}%`;
    slotEl.style.transform = `rotate(${page.enableTilt ? spec.tilt : 0}deg)${isSwap ? ' scale(1.05)' : ''}`;

    if (card) {
      const media = await ensureCardImages(card);
      const wrap = document.createElement('div');
      wrap.className = 'ma-slot-card-wrap';
      wrap.style.maxWidth = '96%';
      wrap.style.maxHeight = '86%';
      if (isSwap) {
        wrap.style.outline = '2.5px solid #23d19a';
      } else if (styleId !== 'none') {
        wrap.style.outline = `1.6px solid ${styleMeta.accent}`;
      }
      wrap.innerHTML = `<img src="${media.frontUrl || ''}" alt="${escapeHtml(card.name)}">`;

      // 编辑态：右下角展示方式设置徽章（控制导出影片是否弹出展示及采用何种特效）
      if (!albumState.readOnly && !albumState.isArrangeMode) {
        const badge = document.createElement('button');
        badge.type = 'button';
        badge.className = 'ma-slot-badge';
        badge.style.background = styleId === 'none' ? 'rgba(0,0,0,0.68)' : styleMeta.accent;
        badge.style.color = styleId === 'none' ? '#fff' : '#0d111a';
        badge.innerHTML = `<span>${styleMeta.icon}</span><span>${styleMeta.shortBadge}</span>`;
        badge.addEventListener('click', (e) => {
          e.stopPropagation();
          openShowcaseStyleSheet(i, card);
        });
        wrap.appendChild(badge);
      } else if (albumState.readOnly && styleId !== 'none') {
        const badge = document.createElement('span');
        badge.className = 'ma-slot-badge';
        badge.style.background = styleMeta.accent;
        badge.style.color = '#0d111a';
        badge.style.pointerEvents = 'none';
        badge.innerHTML = `<span>${styleMeta.icon}</span><span>${styleMeta.shortBadge}</span>`;
        wrap.appendChild(badge);
      }

      if (!albumState.readOnly && albumState.isArrangeMode) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.textContent = '✕';
        delBtn.style.cssText = 'position:absolute;top:4px;left:4px;width:22px;height:22px;border-radius:50%;border:none;background:#ff4b4b;color:#fff;font-weight:900;cursor:pointer;z-index:5;';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          page.cardIDs[i] = null;
          page.cardNotes[i] = '';
          page.slotShowcaseStyles[i] = 'none';
          renderAlbumModal();
        });
        wrap.appendChild(delBtn);

        const swapBtn = document.createElement('button');
        swapBtn.type = 'button';
        swapBtn.textContent = '↻';
        swapBtn.style.cssText = 'position:absolute;top:4px;right:4px;width:22px;height:22px;border-radius:50%;border:none;background:#ffb81a;color:#111;font-weight:900;cursor:pointer;z-index:5;';
        swapBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openSlotCardPicker(i);
        });
        wrap.appendChild(swapBtn);
      }

      wrap.addEventListener('click', () => {
        if (!albumState.readOnly && albumState.isArrangeMode) {
          if (albumState.swapSourceSlot === null) {
            albumState.swapSourceSlot = i;
            apiHooks?.showToast?.(`已选中第 ${i + 1} 卡位，再点另一卡位即可互换`);
            renderAlbumModal();
          } else {
            const a = albumState.swapSourceSlot;
            if (a !== i) {
              [page.cardIDs[a], page.cardIDs[i]] = [page.cardIDs[i], page.cardIDs[a]];
              [page.cardNotes[a], page.cardNotes[i]] = [page.cardNotes[i], page.cardNotes[a]];
              [page.slotShowcaseStyles[a], page.slotShowcaseStyles[i]] = [page.slotShowcaseStyles[i], page.slotShowcaseStyles[a]];
            }
            albumState.swapSourceSlot = null;
            renderAlbumModal();
          }
        } else {
          openPoppedCardOverlay(card, i, styleId === 'none' ? 'prismFloat3D' : styleId);
        }
      });

      slotEl.appendChild(wrap);
      const noteText = page.cardNotes[i] || card.customNickname || card.name || '';
      const noteEl = document.createElement('div');
      noteEl.style.cssText = `font-size:10px;color:${theme.ink};opacity:.85;text-align:center;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;`;
      noteEl.textContent = noteText;
      slotEl.appendChild(noteEl);
    } else if (!albumState.readOnly) {
      const emptyBtn = document.createElement('button');
      emptyBtn.type = 'button';
      emptyBtn.className = 'ma-slot-empty';
      emptyBtn.style.color = theme.ink;
      emptyBtn.innerHTML = `<span style="font-size:18px;color:${theme.accent};">＋</span><span>放入卡片</span>`;
      emptyBtn.addEventListener('click', () => openSlotCardPicker(i));
      slotEl.appendChild(emptyBtn);
    }

    layer.appendChild(slotEl);
  }
}

async function openSlotCardPicker(slotIndex) {
  const cards = apiHooks?.getCards?.() || [];
  const sheet = document.createElement('div');
  sheet.className = 'ma-sheet';
  sheet.innerHTML = `
    <div class="ma-sheet-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:15px;">${slotIndex < 0 ? '选择画册封面卡' : `选择第 ${slotIndex + 1} 号卡位卡片`}</strong>
        <button type="button" class="ma-btn" id="ma-sheet-close">关闭</button>
      </div>
      <div id="ma-picker-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;"></div>
    </div>
  `;
  sheet.querySelector('#ma-sheet-close').addEventListener('click', () => sheet.remove());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
  document.body.appendChild(sheet);

  const grid = sheet.querySelector('#ma-picker-grid');
  if (!cards.length) {
    grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:30px;color:rgba(255,255,255,0.6);">图鉴里还没有卡片，先去铸造几张吧</div>`;
    return;
  }
  for (const card of cards) {
    const media = await ensureCardImages(card);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.style.cssText = 'border:1px solid rgba(255,255,255,0.12);background:rgba(255,255,255,0.06);border-radius:12px;padding:6px;cursor:pointer;color:#fff;display:flex;flex-direction:column;align-items:center;gap:4px;';
    btn.innerHTML = `
      <img src="${media.frontUrl || ''}" style="height:110px;max-width:100%;object-fit:contain;border-radius:6px;">
      <span style="font-size:11px;font-weight:700;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(card.customNickname || card.name)}</span>
    `;
    btn.addEventListener('click', () => {
      if (slotIndex < 0) {
        albumState.coverCardID = card.id;
      } else {
        const page = albumState.pages[albumState.pageIndex];
        page.cardIDs[slotIndex] = card.id;
        page.cardNotes[slotIndex] = (card.flavorText || card.name || '').slice(0, 12);
      }
      sheet.remove();
      renderAlbumModal();
    });
    grid.appendChild(btn);
  }
}

function openShowcaseStyleSheet(slotIndex, card) {
  const page = albumState.pages[albumState.pageIndex];
  const curStyle = page.slotShowcaseStyles[slotIndex] || 'none';
  const sheet = document.createElement('div');
  sheet.className = 'ma-sheet';
  sheet.innerHTML = `
    <div class="ma-sheet-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="font-size:15px;">「${escapeHtml(card.customNickname || card.name)}」展示方式</strong>
        <button type="button" class="ma-btn" id="ma-style-close">关闭</button>
      </div>
      <p style="font-size:11.5px;color:#ffb81a;margin:0 0 12px;">导出影片时，仅对已设置展示方式的卡片进行特写展示；选「不展示」则静置留在画册页中。</p>
      <div id="ma-style-list"></div>
      ${curStyle !== 'none' ? `<button type="button" class="ma-btn ma-btn--amber" id="ma-preview-now" style="width:100%;justify-content:center;padding:10px;margin-top:6px;">▶ 立即预览「${getShowcaseMeta(curStyle).label}」效果</button>` : ''}
    </div>
  `;
  sheet.querySelector('#ma-style-close').addEventListener('click', () => sheet.remove());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.remove(); });
  const list = sheet.querySelector('#ma-style-list');
  SHOWCASE_STYLES.forEach((st) => {
    const selected = curStyle === st.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ma-style-option';
    if (selected) btn.style.borderColor = st.accent;
    btn.innerHTML = `
      <div style="width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:900;background:${selected ? st.accent : 'rgba(255,255,255,0.10)'};color:${selected ? '#0d111a' : st.accent};flex-shrink:0;">${st.icon}</div>
      <div style="flex:1;">
        <div style="font-size:13.5px;font-weight:900;display:flex;align-items:center;gap:6px;">
          <span>${st.label}</span>
          ${st.recommended ? `<span style="font-size:9px;padding:1px 6px;border-radius:999px;background:${st.accent};color:#0d111a;">推荐</span>` : ''}
        </div>
        <div style="font-size:11px;color:rgba(255,255,255,0.68);margin-top:2px;">${st.subtitle}</div>
      </div>
      <span style="font-size:16px;color:${selected ? st.accent : 'rgba(255,255,255,0.28)'};">${selected ? '●' : '○'}</span>
    `;
    btn.addEventListener('click', () => {
      page.slotShowcaseStyles[slotIndex] = st.id;
      apiHooks?.showToast?.(st.id === 'none' ? '已取消此卡的影片弹出展示' : `已设为「${st.label}」，导出影片将展示此卡`);
      sheet.remove();
      renderAlbumModal();
    });
    list.appendChild(btn);
  });
  sheet.querySelector('#ma-preview-now')?.addEventListener('click', () => {
    sheet.remove();
    openPoppedCardOverlay(card, slotIndex, curStyle);
  });
  document.body.appendChild(sheet);
}

async function openPoppedCardOverlay(card, slotIndex, initialStyle) {
  const media = await ensureCardImages(card);
  let activeStyle = initialStyle === 'none' ? 'prismFloat3D' : initialStyle;
  let flipped = false;

  const overlay = document.createElement('div');
  document.body.appendChild(overlay);

  const renderOverlay = () => {
    const meta = getShowcaseMeta(activeStyle);
    const page = albumState.pageIndex >= 0 ? albumState.pages[albumState.pageIndex] : null;
    const savedStyle = page ? (page.slotShowcaseStyles[slotIndex] || 'none') : 'none';
    const isApplied = savedStyle === activeStyle;
    const modeClass = activeStyle === 'hologramProjection' ? 'hologram' : (activeStyle === 'spotlightGallery' ? 'spotlight' : 'prism');
    const imgUrl = flipped ? (media.backUrl || media.frontUrl) : media.frontUrl;

    overlay.className = `ma-overlay ma-overlay--${modeClass}`;
    overlay.innerHTML = `
      ${activeStyle === 'hologramProjection' ? `<div class="ma-holo-beam"><div class="ma-holo-cone"></div><div class="ma-holo-rings"></div></div>` : ''}
      ${activeStyle === 'spotlightGallery' ? `<div class="ma-spot-cone"></div><div class="ma-spot-floor"></div>` : ''}

      <div style="width:100%;max-width:520px;display:flex;align-items:center;justify-content:space-between;position:relative;z-index:3;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;">
            <strong style="font-size:18px;">${escapeHtml(card.customNickname || card.name)}</strong>
            <span style="font-size:10px;font-weight:900;padding:2px 8px;border-radius:999px;background:${meta.accent};color:#0c1018;">${meta.label}</span>
          </div>
          <div style="font-size:11px;color:${meta.accent};margin-top:2px;">${meta.subtitle}</div>
        </div>
        <button type="button" class="ma-btn" id="ma-pop-close" style="background:${meta.accent};color:#0c1018;">放回相册</button>
      </div>

      <div class="ma-pop-card-stage">
        <div class="ma-pop-card ma-pop-card--${modeClass}" id="ma-pop-card">
          <img src="${imgUrl || ''}" alt="${escapeHtml(card.name)}">
        </div>
      </div>

      <div style="display:flex;flex-direction:column;align-items:center;gap:10px;position:relative;z-index:3;">
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
          ${SHOWCASE_STYLES.filter((s) => s.id !== 'none').map((s) => `
            <button type="button" class="ma-btn" data-pop-style="${s.id}" style="background:${activeStyle === s.id ? s.accent : 'rgba(255,255,255,0.12)'};color:${activeStyle === s.id ? '#0c1018' : '#fff'};">${s.icon} ${s.label}</button>
          `).join('')}
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">
          ${media.backUrl ? `<button type="button" class="ma-btn" id="ma-pop-flip">↻ ${flipped ? '翻回正面' : '翻转看卡背'}</button>` : ''}
          ${!albumState.readOnly && page ? `<button type="button" class="ma-btn" id="ma-pop-apply" style="background:${isApplied ? meta.accent : 'rgba(255,255,255,0.14)'};color:${isApplied ? '#0c1018' : meta.accent};border:1px solid ${meta.accent};">${isApplied ? '✓ 影片将以此展示（点此取消）' : '🎬 设为影片展示方式'}</button>` : ''}
        </div>
      </div>
    `;

    overlay.querySelector('#ma-pop-close').addEventListener('click', () => overlay.remove());
    overlay.querySelector('#ma-pop-flip')?.addEventListener('click', () => { flipped = !flipped; renderOverlay(); });
    overlay.querySelectorAll('[data-pop-style]').forEach((b) => {
      b.addEventListener('click', () => { activeStyle = b.dataset.popStyle; renderOverlay(); });
    });
    overlay.querySelector('#ma-pop-apply')?.addEventListener('click', () => {
      page.slotShowcaseStyles[slotIndex] = isApplied ? 'none' : activeStyle;
      apiHooks?.showToast?.(isApplied ? '已取消此卡的影片弹出展示' : `已设为「${meta.label}」，导出影片将展示此卡`);
      renderAlbumModal();
      renderOverlay();
    });

    const popCard = overlay.querySelector('#ma-pop-card');
    popCard.addEventListener('pointermove', (e) => {
      const r = popCard.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      popCard.style.transform = `rotateY(${nx * 15}deg) rotateX(${-ny * 12}deg)`;
    });
    popCard.addEventListener('pointerleave', () => { popCard.style.transform = ''; });
  };
  renderOverlay();
}

// ═══════════════════════════════════════════════════════════════
// 高清 1080×1920 @ 30fps · 16Mbps 电影级画册视频导出（与 iOS 1:1 停留时长与特效一致）
// ═══════════════════════════════════════════════════════════════

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawDeskBackground(ctx, w, h, theme) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, theme.coverTop);
  g.addColorStop(0.52, theme.coverBottom);
  g.addColorStop(1, theme.coverTop);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function renderCoverOffscreen(theme, title, pageCount, totalCards, coverImg) {
  const c = document.createElement('canvas');
  c.width = 1044;
  c.height = 1558;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, theme.coverTop);
  g.addColorStop(1, theme.coverBottom);
  drawRoundedRect(ctx, 0, 0, c.width, c.height, 36);
  ctx.fillStyle = g;
  ctx.fill();

  ctx.fillStyle = theme.spine;
  ctx.globalAlpha = 0.42;
  ctx.fillRect(0, 0, 40, c.height);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = theme.foil;
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 56, 36, c.width - 92, c.height - 72, 20);
  ctx.stroke();

  ctx.fillStyle = theme.foil;
  ctx.font = '900 24px ui-monospace, SFMono-Regular, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(theme.badge, c.width / 2 + 12, 92);

  if (coverImg) {
    const maxW = c.width - 144;
    const maxH = c.height * 0.65;
    const aspect = coverImg.naturalWidth / Math.max(1, coverImg.naturalHeight);
    let dw = maxW;
    let dh = dw / aspect;
    if (dh > maxH) { dh = maxH; dw = dh * aspect; }
    const dx = (c.width - dw) / 2 + 12;
    const dy = 136 + (maxH - dh) / 2;
    ctx.save();
    drawRoundedRect(ctx, dx, dy, dw, dh, 24);
    ctx.clip();
    ctx.drawImage(coverImg, dx, dy, dw, dh);
    ctx.restore();
    ctx.strokeStyle = theme.foil;
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, dx, dy, dw, dh, 24);
    ctx.stroke();
  }

  ctx.fillStyle = theme.title;
  ctx.font = '900 50px -apple-system, "PingFang SC", serif';
  ctx.fillText(title, c.width / 2 + 12, c.height - 230);
  ctx.font = '600 30px -apple-system, "PingFang SC", sans-serif';
  ctx.globalAlpha = 0.82;
  ctx.fillText(`共收录 ${pageCount} 页 · ${totalCards} 张珍藏回忆`, c.width / 2 + 12, c.height - 170);
  ctx.globalAlpha = 1;
  return c;
}

function renderInnerPageOffscreen(page, pageNum, theme, cardMediaMap) {
  const c = document.createElement('canvas');
  c.width = 1044;
  c.height = 1558;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, c.width, c.height);
  g.addColorStop(0, theme.innerTop);
  g.addColorStop(1, theme.innerBottom);
  drawRoundedRect(ctx, 0, 0, c.width, c.height, 36);
  ctx.fillStyle = g;
  ctx.fill();

  if (theme.mistPaper) {
    const rg1 = ctx.createRadialGradient(c.width * 0.16, c.height * 0.18, 20, c.width * 0.16, c.height * 0.18, 560);
    rg1.addColorStop(0, 'rgba(178,201,222,0.28)');
    rg1.addColorStop(1, 'rgba(178,201,222,0)');
    ctx.fillStyle = rg1;
    ctx.fillRect(0, 0, c.width, c.height);
  }

  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 64, 28, c.width - 94, c.height - 56, 22);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 左侧 5 个金属装订环
  for (let r = 0; r < 5; r++) {
    const ry = 210 + r * 280;
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.beginPath();
    ctx.arc(34, ry, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.accent;
    drawRoundedRect(ctx, 4, ry - 7, 44, 14, 7);
    ctx.fill();
  }

  ctx.fillStyle = theme.ink;
  ctx.font = '900 32px -apple-system, "PingFang SC", serif';
  ctx.textAlign = 'left';
  ctx.fillText(page.chapterTitle, 84, 76);
  ctx.fillStyle = theme.accent;
  ctx.font = '700 24px ui-monospace, monospace';
  ctx.textAlign = 'right';
  ctx.fillText(`P.${String(pageNum).padStart(2, '0')}`, c.width - 54, 76);

  const layout = ALBUM_LAYOUTS[page.layout] || ALBUM_LAYOUTS.heroFocus;
  const innerX = 76;
  const innerY = 112;
  const innerW = c.width - 112;
  const innerH = c.height - 220;

  layout.slots.forEach((spec, idx) => {
    const cid = page.cardIDs[idx];
    const media = cid ? cardMediaMap.get(cid) : null;
    if (!media?.frontImg) return;
    const img = media.frontImg;
    const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
    const maxW = innerW * spec.maxW;
    const maxH = innerH * spec.maxH - 36;
    let dw = maxW;
    let dh = dw / aspect;
    if (dh > maxH) { dh = maxH; dw = dh * aspect; }
    const cx = innerX + innerW * spec.cx;
    const cy = innerY + innerH * spec.cy;

    ctx.save();
    ctx.translate(cx, cy);
    if (page.enableTilt) ctx.rotate((spec.tilt * Math.PI) / 180);
    ctx.shadowColor = 'rgba(0,0,0,0.32)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;
    drawRoundedRect(ctx, -dw / 2, -dh / 2 - 12, dw, dh, 18);
    ctx.save();
    ctx.clip();
    ctx.drawImage(img, -dw / 2, -dh / 2 - 12, dw, dh);
    ctx.restore();
    ctx.shadowColor = 'transparent';
    const note = page.cardNotes[idx] || '';
    if (note) {
      ctx.fillStyle = theme.ink;
      ctx.globalAlpha = 0.86;
      ctx.font = '600 22px -apple-system, "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(note.slice(0, 14), 0, dh / 2 + 20);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  });

  ctx.fillStyle = theme.ink;
  ctx.globalAlpha = 0.86;
  ctx.font = 'italic 30px -apple-system, "PingFang SC", serif';
  ctx.textAlign = 'left';
  ctx.fillText(`“${page.noteText}”`, 84, c.height - 54);
  ctx.globalAlpha = 1;
  return c;
}

function drawHologramStage(ctx, w, h, lift, t) {
  const pulse = 0.88 + 0.12 * Math.sin(t * Math.PI * 6);
  const baseY = h * 0.805;
  ctx.save();
  ctx.globalAlpha = lift * pulse;

  // 向上扩散的全息体积光锥
  ctx.beginPath();
  ctx.moveTo(w * 0.30, baseY);
  ctx.lineTo(w * 0.70, baseY);
  ctx.lineTo(w * 0.98, h * 0.14);
  ctx.lineTo(w * 0.02, h * 0.14);
  ctx.closePath();
  const beam = ctx.createLinearGradient(0, baseY, 0, h * 0.14);
  beam.addColorStop(0, 'rgba(56,235,255,0.42)');
  beam.addColorStop(0.45, 'rgba(118,112,255,0.18)');
  beam.addColorStop(0.85, 'rgba(56,235,255,0.02)');
  beam.addColorStop(1, 'rgba(56,235,255,0)');
  ctx.fillStyle = beam;
  ctx.fill();

  // 底部同心全息发射光环
  ctx.save();
  ctx.translate(w * 0.5, baseY);
  ctx.scale(1, 0.24);
  const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, w * 0.38);
  rg.addColorStop(0, 'rgba(76,242,255,0.72)');
  rg.addColorStop(0.5, 'rgba(143,97,255,0.28)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(76,245,255,0.92)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(w * 0.5, baseY, w * 0.22, 26, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(143,108,255,0.72)';
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.ellipse(w * 0.5, baseY, w * 0.30, 38, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let i = 0; i < 42; i++) {
    const u1 = Math.sin(i * 19.31 + 1.7) * 0.5 + 0.5;
    const u2 = (Math.cos(i * 31.17 + 3.2) * 0.5 + 0.5 - t * 0.18 + 1) % 1;
    const px = w * (0.12 + 0.76 * u1);
    const py = h * (0.18 + 0.60 * u2);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(89,245,255,0.55)' : 'rgba(184,132,255,0.45)';
    ctx.beginPath();
    ctx.arc(px, py, i % 3 === 0 ? 4.2 : 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSpotlightStage(ctx, w, h, lift, t) {
  const pulse = 0.92 + 0.08 * Math.sin(t * Math.PI * 4);
  ctx.save();
  ctx.globalAlpha = lift * pulse;
  ctx.beginPath();
  ctx.moveTo(w * 0.40, 0);
  ctx.lineTo(w * 0.60, 0);
  ctx.lineTo(w * 0.98, h * 0.82);
  ctx.lineTo(w * 0.02, h * 0.82);
  ctx.closePath();
  const cone = ctx.createLinearGradient(0, 0, 0, h * 0.82);
  cone.addColorStop(0, 'rgba(255,224,143,0.38)');
  cone.addColorStop(0.5, 'rgba(255,209,117,0.14)');
  cone.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = cone;
  ctx.fill();

  ctx.save();
  ctx.translate(w * 0.5, h * 0.80);
  ctx.scale(1, 0.20);
  const fg = ctx.createRadialGradient(0, 0, 12, 0, 0, w * 0.40);
  fg.addColorStop(0, 'rgba(255,219,132,0.42)');
  fg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.40, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

async function exportAlbumVideo() {
  if (albumState.exporting) return;
  const theme = ALBUM_COVER_STYLES[albumState.coverStyle] || ALBUM_COVER_STYLES.linenBotanical;
  const allCards = apiHooks?.getCards?.() || [];
  const cardMediaMap = new Map();
  for (const p of albumState.pages) {
    for (const cid of p.cardIDs) {
      if (cid && !cardMediaMap.has(cid)) {
        const card = findCardById(cid);
        if (card) cardMediaMap.set(cid, await ensureCardImages(card));
      }
    }
  }
  const coverCard = findCardById(albumState.coverCardID) || allCards[0] || null;
  const coverMedia = coverCard ? await ensureCardImages(coverCard) : null;

  const validPages = albumState.pages.filter((p) => p.cardIDs.some(Boolean));
  if (!validPages.length) {
    apiHooks?.showToast?.('请先在画册页面中放入至少 1 张卡片');
    return;
  }

  albumState.exporting = true;
  const banner = document.createElement('div');
  banner.className = 'ma-export-banner';
  banner.innerHTML = `<span id="ma-export-label">🎬 正在无损渲染 1080×1920 高清画册影片 0%…</span>`;
  document.body.appendChild(banner);

  try {
    const W = 1080;
    const H = 1920;
    const FPS = 30;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const totalCards = validPages.reduce((s, p) => s + p.cardIDs.filter(Boolean).length, 0);
    const coverSnap = renderCoverOffscreen(theme, albumState.title, validPages.length, totalCards, coverMedia?.frontImg);

    const introFrames = Math.round(2.0 * FPS);
    const overviewWithCards = Math.round(2.0 * FPS);
    const overviewPlain = Math.round(3.0 * FPS);
    const singleCardFrames = Math.round(3.6 * FPS);
    const doubleCardFrames = Math.round(4.6 * FPS);
    const turnFrames = Math.round(0.75 * FPS);
    const outroFrames = Math.round(1.8 * FPS);

    // 严格按需收集：仅展示用户设置了展示方式（!== 'none'）的卡片！
    const preparedPages = validPages.map((page, idx) => {
      const pageSnap = renderInnerPageOffscreen(page, idx + 1, theme, cardMediaMap);
      const featured = [];
      page.cardIDs.forEach((cid, sIdx) => {
        if (!cid) return;
        const styleId = page.slotShowcaseStyles[sIdx] || 'none';
        if (styleId === 'none') return;
        const card = findCardById(cid);
        const media = cardMediaMap.get(cid);
        if (!card || !media?.frontImg) return;
        const shouldFlip = Boolean(media.backImg) && styleId !== 'spotlightGallery';
        featured.push({
          card,
          media,
          styleId,
          shouldFlip,
          frames: shouldFlip ? doubleCardFrames : singleCardFrames
        });
      });
      return {
        pageSnap,
        featured,
        overviewFrames: featured.length ? overviewWithCards : overviewPlain
      };
    });

    const pageTotals = preparedPages.map((p) => p.overviewFrames + p.featured.reduce((s, f) => s + f.frames, 0) + turnFrames);
    const totalFrames = introFrames + pageTotals.reduce((a, b) => a + b, 0) + outroFrames;

    const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/mp4', 'video/webm'];
    const mimeType = mimeCandidates.find((m) => window.MediaRecorder?.isTypeSupported?.(m)) || 'video/webm';
    const stream = canvas.captureStream(FPS);
    const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 16_000_000 });
    const chunks = [];
    recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
    const stopped = new Promise((resolve) => { recorder.onstop = resolve; });
    recorder.start();

    const drawCenteredBook = (img, scale = 1, alpha = 1) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.drawImage(img, -522, -779, 1044, 1558);
      ctx.restore();
    };

    const labelEl = banner.querySelector('#ma-export-label');
    for (let f = 0; f < totalFrames; f++) {
      drawDeskBackground(ctx, W, H, theme);

      if (f < introFrames) {
        const t = f / Math.max(1, introFrames - 1);
        const alpha = Math.min(1, t < 0.22 ? t / 0.22 : 1);
        const scale = 0.96 + 0.04 * easeOutCubic(Math.min(1, t / 0.35));
        drawCenteredBook(coverSnap, scale, alpha);
      } else if (f < totalFrames - outroFrames) {
        let rem = f - introFrames;
        let pIdx = 0;
        while (pIdx < pageTotals.length - 1 && rem >= pageTotals[pIdx]) {
          rem -= pageTotals[pIdx];
          pIdx++;
        }
        const cur = preparedPages[pIdx];
        const featTotal = cur.featured.reduce((s, x) => s + x.frames, 0);

        if (rem < cur.overviewFrames) {
          const t = rem / Math.max(1, cur.overviewFrames - 1);
          const scale = 0.97 + 0.03 * easeOutCubic(Math.min(1, t / 0.32));
          drawCenteredBook(cur.pageSnap, scale, 1);
        } else if (rem < cur.overviewFrames + featTotal && cur.featured.length) {
          let fRem = rem - cur.overviewFrames;
          let fIdx = 0;
          while (fIdx < cur.featured.length - 1 && fRem >= cur.featured[fIdx].frames) {
            fRem -= cur.featured[fIdx].frames;
            fIdx++;
          }
          const target = cur.featured[fIdx];
          const t = fRem / Math.max(1, target.frames - 1);
          const enterFrac = target.shouldFlip ? 0.14 : 0.16;
          const exitStart = target.shouldFlip ? 0.86 : 0.84;
          const lift = t < enterFrac ? easeOutCubic(t / enterFrac) : (t > exitStart ? 1 - easeInOutCubic((t - exitStart) / (1 - exitStart)) : 1);

          drawCenteredBook(cur.pageSnap, 1 + 0.04 * lift, 1);

          ctx.fillStyle = target.styleId === 'hologramProjection'
            ? `rgba(2,8,24,${0.84 * lift})`
            : (target.styleId === 'spotlightGallery' ? `rgba(5,5,6,${0.86 * lift})` : `rgba(5,8,16,${0.72 * lift})`);
          ctx.fillRect(0, 0, W, H);

          if (target.styleId === 'hologramProjection') drawHologramStage(ctx, W, H, lift, t);
          else if (target.styleId === 'spotlightGallery') drawSpotlightStage(ctx, W, H, lift, t);

          let yaw = 0;
          let extraScale = 1;
          let yOffset = 0;
          if (target.shouldFlip) {
            if (t < 0.46) yaw = Math.sin(Math.max(0, (t - 0.14) / 0.32) * Math.PI) * 0.10;
            else if (t < 0.58) yaw = easeInOutCubic((t - 0.46) / 0.12) * Math.PI;
            else yaw = Math.PI + Math.sin(Math.min(1, (t - 0.58) / 0.28) * Math.PI) * 0.10;
            if (target.styleId === 'hologramProjection') yOffset = -Math.sin(t * Math.PI * 4) * 14 * lift - 22 * lift;
          } else if (target.styleId === 'spotlightGallery') {
            const holdT = Math.max(0, Math.min(1, (t - enterFrac) / Math.max(0.01, exitStart - enterFrac)));
            yaw = Math.sin(holdT * Math.PI * 2) * 0.13;
            extraScale = 1 + 0.055 * holdT;
            yOffset = -10 * lift;
          } else {
            const holdT = Math.max(0, Math.min(1, (t - enterFrac) / Math.max(0.01, exitStart - enterFrac)));
            yaw = Math.sin(holdT * Math.PI * 2) * 0.16;
            if (target.styleId === 'hologramProjection') yOffset = -Math.sin(t * Math.PI * 4) * 14 * lift - 22 * lift;
          }

          const showBack = Math.cos(yaw) < 0 && Boolean(target.media.backImg);
          const img = showBack ? target.media.backImg : target.media.frontImg;
          const scaleX = Math.max(0.04, Math.abs(Math.cos(yaw)));
          const baseScale = (0.58 + 0.42 * lift) * extraScale;
          const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
          let cw = W * 0.78 * baseScale;
          let ch = cw / aspect;
          if (ch > H * 0.58 * baseScale) { ch = H * 0.58 * baseScale; cw = ch * aspect; }

          ctx.save();
          ctx.globalAlpha = Math.min(1, lift * 1.25);
          ctx.translate(W / 2, H * 0.48 + yOffset);
          ctx.scale(scaleX, 1);
          if (target.styleId === 'hologramProjection') {
            ctx.shadowColor = 'rgba(56,230,255,0.68)';
            ctx.shadowBlur = 34;
          } else if (target.styleId === 'spotlightGallery') {
            ctx.shadowColor = 'rgba(255,209,107,0.40)';
            ctx.shadowBlur = 36;
          } else {
            ctx.shadowColor = 'rgba(0,0,0,0.62)';
            ctx.shadowBlur = 34;
            ctx.shadowOffsetY = 18;
          }
          drawRoundedRect(ctx, -cw / 2, -ch / 2, cw, ch, 28);
          ctx.save();
          ctx.clip();
          ctx.drawImage(img, -cw / 2, -ch / 2, cw, ch);
          if (target.styleId === 'hologramProjection') {
            ctx.fillStyle = 'rgba(82,242,255,0.10)';
            for (let sy = -ch / 2; sy < ch / 2; sy += 9) ctx.fillRect(-cw / 2, sy, cw, 2);
            const bandY = -ch / 2 + ((t * 2.4) % 1) * ch;
            const sg = ctx.createLinearGradient(0, bandY - 90, 0, bandY + 90);
            sg.addColorStop(0, 'rgba(82,242,255,0)');
            sg.addColorStop(0.5, 'rgba(82,242,255,0.28)');
            sg.addColorStop(1, 'rgba(170,115,255,0)');
            ctx.fillStyle = sg;
            ctx.fillRect(-cw / 2, bandY - 90, cw, 180);
          }
          ctx.restore();
          ctx.restore();

          // 底部标题与展示模式字幕
          const stMeta = getShowcaseMeta(target.styleId);
          ctx.save();
          ctx.globalAlpha = lift;
          ctx.textAlign = 'center';
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 44px -apple-system, "PingFang SC", sans-serif';
          ctx.fillText(target.card.customNickname || target.card.name || '', W / 2, H - 210);
          ctx.fillStyle = stMeta.accent;
          ctx.font = '700 26px -apple-system, "PingFang SC", sans-serif';
          ctx.fillText(`${target.card.breedName || '萌宠'} · ${stMeta.label}`, W / 2, H - 156);
          ctx.restore();
        } else {
          const turnT = (rem - cur.overviewFrames - featTotal) / Math.max(1, turnFrames - 1);
          const next = preparedPages[Math.min(preparedPages.length - 1, pIdx + 1)];
          const p = easeInOutCubic(turnT);
          drawCenteredBook(next.pageSnap, 1, 0.25 + 0.75 * p);
          const cosA = Math.max(0.02, Math.cos(p * Math.PI * 0.56));
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - Math.max(0, (p - 0.76) / 0.24));
          ctx.translate((W - 1044) / 2, (H - 1558) / 2);
          ctx.scale(cosA, 1);
          ctx.drawImage(cur.pageSnap, 0, 0, 1044, 1558);
          ctx.restore();
        }
      } else {
        const t = (f - (totalFrames - outroFrames)) / Math.max(1, outroFrames - 1);
        const alpha = Math.max(0, 1 - Math.max(0, (t - 0.72) / 0.28) * 0.25);
        drawCenteredBook(coverSnap, 1, alpha);
      }

      if (f % 6 === 0 || f === totalFrames - 1) {
        const pct = Math.round(((f + 1) / totalFrames) * 100);
        if (labelEl) labelEl.textContent = `🎬 正在无损渲染 1080×1920 高清画册影片 ${pct}%…`;
      }
      await new Promise((r) => setTimeout(r, 1000 / FPS));
    }

    recorder.stop();
    await stopped;
    const blob = new Blob(chunks, { type: mimeType });
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CatchPet_Album_${Date.now()}.${ext}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    apiHooks?.showToast?.('1080×1920 无损高清纪念画册影片已导出！');
  } catch (err) {
    console.error('[MemoryAlbum] export error:', err);
    apiHooks?.showToast?.('影片导出失败，请重试');
  } finally {
    albumState.exporting = false;
    banner.remove();
  }
}
