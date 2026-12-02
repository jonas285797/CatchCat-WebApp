import {
  ENERGY_TYPES,
  PERSONALITY_TYPES,
  CARD_LAYOUT_PRESETS,
  CARD_FRAME_SHAPES,
  CARD_BREAKOUT_LEVELS,
  CARD_PANEL_STYLES,
  BORDER_PRESETS,
  BACKGROUND_PRESETS,
  FX_PRESETS,
  BADGE_PRESETS,
  resolveAdaptiveFX,
  inferPetMoodProfile,
  resolveSmartLayoutForPet,
  resolveSmartFXForPet,
  resolveSmartBackgroundForPet,
  resolvePersonalityConfig,
  resolvePetTitle,
  damageToIconRating,
  sanitizeStreetLocation,
  formatCardGeneratedTime
} from './presets.js?v=20261202b';
import { drawQRToCanvas } from './qr.js?v=20261128b';
import { analyzeCutoutMoodMetrics } from './ai.js?v=20261130h';

export const RENDER_ENGINE_VERSION = 'v4';
export const CARD_MM_W = 63;
export const CARD_MM_H = 88;
export const CARD_LOGICAL_W = 326;
export const CARD_LOGICAL_H = CARD_LOGICAL_W * (CARD_MM_H / CARD_MM_W); // 455.365 (exact 63:88)
export const CARD_OUTER_RADIUS = 19.5; // 对齐 iOS 圆润同心外圆角，彻底消除尖角切边感
export const CARD_EXPORT_PX_W = 3024;  // 63mm * 48 = 1219.2 DPI 4K Print Master
export const CARD_EXPORT_PX_H = 4224;  // 88mm * 48 = exact 63:88 physical aspect

// 三端唯一统一字体栈：优先使用跨端嵌入的 Noto Sans SC，确保 Web/iOS/Android 字宽与换行 100% 一致
const FONT_STACK = `'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif`;
const MONO_STACK = `'JetBrains Mono', 'SF Mono', 'Menlo', monospace`;

const imageCache = new Map();
const trimBoxCache = new WeakMap();
const enhancedCutoutCache = new WeakMap();
let cachedBackEmblemImg = null;

/**
 * 智能超分锐化增强器：对偏软/小尺寸原片平滑升采样至 ~1280px 并做 3×3 亮度 USM 锐化（100% 保护透明通道），
 * 让正反面萌宠毛发、胡须与眼神在 4K 放大与卡背大图下始终高清通透。
 */
function getEnhancedCutoutSource(img) {
  if (!img || !(img.naturalWidth || img.width)) return null;
  if (enhancedCutoutCache.has(img)) return enhancedCutoutCache.get(img);
  try {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const maxSide = Math.max(iw, ih);
    if (maxSide <= 0) return img;
    const targetMax = maxSide < 1150 ? Math.min(1320, Math.round(maxSide * 1.65)) : Math.min(1680, maxSide);
    const scale = targetMax / maxSide;
    const tw = Math.max(16, Math.round(iw * scale));
    const th = Math.max(16, Math.round(ih * scale));

    const c = document.createElement('canvas');
    c.width = tw;
    c.height = th;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, tw, th);

    const imgData = ctx.getImageData(0, 0, tw, th);
    const src = imgData.data;
    const out = new Uint8ClampedArray(src);
    const amount = maxSide < 780 ? 0.44 : (maxSide < 1150 ? 0.30 : 0.18);
    const stride = tw * 4;

    for (let y = 1; y < th - 1; y += 1) {
      let idx = y * stride + 4;
      for (let x = 1; x < tw - 1; x += 1, idx += 4) {
        const a = src[idx + 3];
        if (a < 24) continue;
        if (src[idx - 1] < 24 || src[idx + 7] < 24 || src[idx - stride + 3] < 24 || src[idx + stride + 3] < 24) {
          continue;
        }
        for (let ch = 0; ch < 3; ch += 1) {
          const i = idx + ch;
          const center = src[i];
          const blur = (src[i - 4] + src[i + 4] + src[i - stride] + src[i + stride]) * 0.25;
          const diff = center - blur;
          if (Math.abs(diff) > 2) {
            const v = center + diff * amount;
            out[i] = v < 0 ? 0 : (v > 255 ? 255 : v);
          }
        }
      }
    }
    imgData.data.set(out);
    ctx.putImageData(imgData, 0, 0);
    enhancedCutoutCache.set(img, c);
    return c;
  } catch {
    return img;
  }
}

function measureCutoutTrimBox(img) {
  if (!img || !(img.naturalWidth || img.width)) return null;
  if (trimBoxCache.has(img)) return trimBoxCache.get(img);
  try {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    const S = 96;
    const s = Math.min(1, S / Math.max(iw, ih));
    const sw = Math.max(8, Math.round(iw * s));
    const sh = Math.max(8, Math.round(ih * s));
    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, sw, sh);
    const d = ctx.getImageData(0, 0, sw, sh).data;
    let minX = sw, minY = sh, maxX = -1, maxY = -1;
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        if (d[(y * sw + x) * 4 + 3] > 28) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const res =
      maxX > minX && maxY > minY
        ? { w: (maxX - minX + 1) / sw, h: (maxY - minY + 1) / sh, trimW: maxX - minX + 1, trimH: maxY - minY + 1 }
        : { w: 1, h: 1, trimW: iw, trimH: ih };
    trimBoxCache.set(img, res);
    return res;
  } catch {
    return null;
  }
}

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c ^= bytes[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * Inject standard PNG pHYs chunk so 3024x4224px opens at exact 63mm x 88mm in Print/Photoshop
 */
async function injectPngPhysicalSize63x88(pngBlob, pxPerMeter = 48000) {
  try {
    const ab = await pngBlob.arrayBuffer();
    const u8 = new Uint8Array(ab);
    if (u8.length < 40 || u8[0] !== 0x89 || u8[1] !== 0x50) return pngBlob;

    // 9-byte pHYs payload
    const chunk = new Uint8Array(21);
    const dv = new DataView(chunk.buffer);
    dv.setUint32(0, 9, false);
    chunk[4] = 0x70; chunk[5] = 0x48; chunk[6] = 0x59; chunk[7] = 0x73; // 'pHYs'
    dv.setUint32(8, pxPerMeter, false);
    dv.setUint32(12, pxPerMeter, false);
    chunk[16] = 1; // unit = meter
    dv.setUint32(17, crc32(chunk.subarray(4, 17)), false);

    // Insert right after IHDR (byte 33)
    const out = new Uint8Array(u8.length + chunk.length);
    out.set(u8.subarray(0, 33), 0);
    out.set(chunk, 33);
    out.set(u8.subarray(33), 33 + chunk.length);
    return new Blob([out], { type: 'image/png' });
  } catch {
    return pngBlob;
  }
}

export function loadImageCached(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return imageCache.get(src);

  const promise = new Promise((resolve) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

loadImageCached('assets/app-icon.png').then((img) => {
  if (img) cachedBackEmblemImg = img;
});

export function getEnergyConfig(energyType) {
  return ENERGY_TYPES.find((e) => e.id === energyType) || ENERGY_TYPES[0];
}

export function getCardDisplayTitle(card) {
  const baseName = (card.customNickname && card.customNickname.trim()) || card.name || '神秘猫猫';
  return card.suffix ? `${baseName} ${card.suffix}` : baseName;
}

export function resolveEffectiveBorderId(card, { forBack = false } = {}) {
  const raw = forBack ? card.backBorderStyle : card.borderStyle;
  if (raw && raw !== 'auto') return raw;
  if (forBack) return 'classicGold';
  // 对齐 iOS：auto 智能边框普通卡统一经典流金，ex / VSTAR / 高血量卡统一银白钻铬
  const suffixStr = String(card.suffix || '').toLowerCase();
  const isExCard = suffixStr.includes('ex') || suffixStr === 'vstar' || Number(card.hp || 0) >= 200;
  return isExCard ? 'platinumEx' : 'classicGold';
}

export function resolveEffectiveLayout(card, cutoutImg = null) {
  const metrics = cutoutImg ? analyzeCutoutMoodMetrics(cutoutImg) : null;
  return resolveSmartLayoutForPet(card, metrics);
}

export function resolveEffectiveFrameShape(card, cutoutImg = null) {
  const raw = card?.cardFrameShape;
  if (raw && raw !== 'auto' && CARD_FRAME_SHAPES.some((s) => s.id === raw)) return raw;
  const layout = resolveEffectiveLayout(card, cutoutImg);
  if (layout === 'classicFrame') return 'roundedRect';
  const metrics = cutoutImg ? analyzeCutoutMoodMetrics(cutoutImg) : null;
  const { mood } = inferPetMoodProfile(card, metrics);
  if (mood === 'battle') return 'diagonal';
  if (mood === 'serene') return 'arch';
  if (mood === 'mystic') return 'ellipse';
  return 'wave';
}

export function resolveBreakoutConfig(card) {
  const id = card?.breakoutLevel || 'normal';
  return CARD_BREAKOUT_LEVELS.find((b) => b.id === id) || CARD_BREAKOUT_LEVELS[1];
}

export function resolveEffectivePanelStyle(card, isFullArt = false) {
  const raw = card?.cardPanelStyle;
  if (raw && raw !== 'auto' && CARD_PANEL_STYLES.some((p) => p.id === raw)) return raw;
  return isFullArt ? 'glassDark' : 'tcgClassic';
}

function traceFrameShapePath(ctx, rect, shapeId = 'roundedRect', expand = 0) {
  const x = rect.x - expand;
  const y = rect.y - expand;
  const w = rect.w + expand * 2;
  const h = rect.h + expand * 2;
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;

  if (shapeId === 'arch') {
    const rBot = 10 + expand * 0.4;
    const archH = Math.min(h * 0.54, w * 0.40);
    ctx.beginPath();
    ctx.moveTo(x, y + archH);
    ctx.bezierCurveTo(x, y - archH * 0.12, x + w, y - archH * 0.12, x + w, y + archH);
    ctx.lineTo(x + w, y + h - rBot);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rBot, y + h);
    ctx.lineTo(x + rBot, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rBot);
    ctx.closePath();
    return;
  }

  if (shapeId === 'ellipse') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.closePath();
    return;
  }

  if (shapeId === 'diagonal') {
    const skew = 16;
    const cut = 10;
    ctx.beginPath();
    ctx.moveTo(x + cut, y + 6);
    ctx.lineTo(x + w - cut, y);
    ctx.lineTo(x + w, y + cut);
    ctx.lineTo(x + w - skew, y + h - cut);
    ctx.lineTo(x + w - skew - cut, y + h);
    ctx.lineTo(x + cut, y + h - 8);
    ctx.lineTo(x, y + h - 8 - cut);
    ctx.lineTo(x + 4, y + cut + 4);
    ctx.closePath();
    return;
  }

  if (shapeId === 'wave') {
    const rTop = 12 + expand * 0.4;
    ctx.beginPath();
    ctx.moveTo(x + rTop, y);
    ctx.lineTo(x + w - rTop, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rTop);
    ctx.lineTo(x + w, y + h - 14);
    ctx.bezierCurveTo(x + w * 0.72, y + h + 10, x + w * 0.30, y + h - 22, x, y + h - 6);
    ctx.lineTo(x, y + rTop);
    ctx.quadraticCurveTo(x, y, x + rTop, y);
    ctx.closePath();
    return;
  }

  roundPath(ctx, x, y, w, h, 8 + expand * 0.6);
}

export function resolveEffectiveBgId(card, cutoutImg = null, { forBack = false } = {}) {
  const metrics = cutoutImg ? analyzeCutoutMoodMetrics(cutoutImg) : null;
  return resolveSmartBackgroundForPet(card, metrics, { forBack });
}

export function resolveEffectiveFXId(card, cutoutImg = null, { forBack = false } = {}) {
  const metrics = cutoutImg ? analyzeCutoutMoodMetrics(cutoutImg) : null;
  return resolveSmartFXForPet(card, metrics, { forBack });
}

export function resolveEffectiveBadgeId(card, { forBack = false } = {}) {
  const raw = forBack ? card.backBadgeIcon : card.badgeIcon;
  if (raw && raw !== 'auto') return raw;
  return resolvePersonalityConfig(card).icon || 'heartPaw';
}

export function isLandscapeBackCard(card, cutoutImg = null) {
  if ((card?.cardBackStyle || 'fullArtPet') !== 'fullArtPet') return false;
  const orientPref = card?.cardBackOrientation || 'auto';
  if (orientPref === 'landscape') return true;
  if (orientPref === 'portrait') return false;
  const trim = measureCutoutTrimBox(cutoutImg);
  return Boolean(trim && trim.trimW > trim.trimH * 1.12);
}

function roundPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, radius);
  } else {
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }
}

function makeLinearGrad(ctx, x0, y0, x1, y1, colors) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  if (!colors || !colors.length) return '#ffffff';
  if (colors.length === 1) return colors[0];
  colors.forEach((col, i) => {
    g.addColorStop(i / (colors.length - 1), col);
  });
  return g;
}

function wrapTextLines(ctx, text, maxWidth, maxLines) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const lines = [];
  let current = '';

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = current + ch;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (lines.length + 1 >= maxLines) {
        let trimmed = current;
        while (trimmed.length > 0 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1);
        }
        lines.push(`${trimmed}…`);
        return lines;
      }
      lines.push(current);
      current = ch === ' ' ? '' : ch;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawBadgeVector(ctx, badgeId, cx, cy, size, color = '#ffffff') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const s = size;
  switch (badgeId) {
    case 'heartPaw': {
      // 亲人黏人型：爱心肉垫
      ctx.beginPath();
      ctx.moveTo(0, s * 0.64);
      ctx.bezierCurveTo(-s * 0.80, s * 0.14, -s * 0.72, -s * 0.62, 0, -s * 0.22);
      ctx.bezierCurveTo(s * 0.72, -s * 0.62, s * 0.80, s * 0.14, 0, s * 0.64);
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, s * 0.16, s * 0.20, s * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      [[-0.22, -0.06], [0, -0.18], [0.22, -0.06]].forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.arc(s * tx, s * ty, s * 0.08, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'magnifierStar': {
      // 好奇探索型：星芒放大镜
      ctx.lineWidth = Math.max(1.2, s * 0.19);
      ctx.beginPath();
      ctx.arc(-s * 0.14, -s * 0.14, s * 0.44, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(s * 0.18, s * 0.18);
      ctx.lineTo(s * 0.64, s * 0.64);
      ctx.stroke();
      drawFourPointStar(ctx, -s * 0.14, -s * 0.14, s * 0.25, 0.28);
      break;
    }
    case 'boltPaw': {
      // 狩猎活跃型：闪电猫爪
      ctx.beginPath();
      ctx.moveTo(s * 0.18, -s * 0.74);
      ctx.lineTo(-s * 0.44, s * 0.06);
      ctx.lineTo(s * 0.04, s * 0.06);
      ctx.lineTo(-s * 0.20, s * 0.74);
      ctx.lineTo(s * 0.46, -s * 0.08);
      ctx.lineTo(-s * 0.02, -s * 0.08);
      ctx.closePath();
      ctx.fill();
      [[-0.46, -0.44], [0.46, 0.44]].forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.arc(s * tx, s * ty, s * 0.13, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'crescentEye': {
      // 高冷独立型：新月星瞳
      ctx.beginPath();
      ctx.arc(-s * 0.06, 0, s * 0.60, -0.35 * Math.PI, 0.55 * Math.PI, true);
      ctx.bezierCurveTo(-s * 0.08, s * 0.16, -s * 0.04, -s * 0.28, -s * 0.26, -s * 0.54);
      ctx.closePath();
      ctx.fill();
      drawFourPointStar(ctx, s * 0.36, -s * 0.20, s * 0.22, 0.26);
      break;
    }
    case 'umbrellaShield': {
      // 胆小敏感型：守护小伞
      ctx.beginPath();
      ctx.arc(0, -s * 0.02, s * 0.66, Math.PI, 0, false);
      ctx.closePath();
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, s * 0.16);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.02);
      ctx.lineTo(0, s * 0.48);
      ctx.arc(-s * 0.14, s * 0.48, s * 0.14, 0, Math.PI, false);
      ctx.stroke();
      break;
    }
    case 'doublePaw': {
      // 同伴社交型：双爪碰拳
      [-0.30, 0.30].forEach((ox) => {
        ctx.beginPath();
        ctx.ellipse(s * ox, s * 0.24, s * 0.23, s * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        [[-0.16, -0.06], [0, -0.18], [0.16, -0.06]].forEach(([tx, ty]) => {
          ctx.beginPath();
          ctx.arc(s * (ox + tx), s * ty, s * 0.085, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      drawFourPointStar(ctx, 0, -s * 0.48, s * 0.20, 0.28);
      break;
    }
    case 'flameCrown': {
      // 傲娇霸王型：火焰皇冠
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, s * 0.44);
      ctx.lineTo(-s * 0.72, -s * 0.30);
      ctx.lineTo(-s * 0.26, s * 0.04);
      ctx.lineTo(0, -s * 0.68);
      ctx.lineTo(s * 0.26, s * 0.04);
      ctx.lineTo(s * 0.72, -s * 0.30);
      ctx.lineTo(s * 0.62, s * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-s * 0.58, s * 0.52, s * 1.16, s * 0.15);
      break;
    }
    case 'sparkleGem': {
      // 精致臭美型：闪耀星钻
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.48);
      ctx.lineTo(s * 0.34, -s * 0.48);
      ctx.lineTo(s * 0.64, -s * 0.08);
      ctx.lineTo(0, s * 0.64);
      ctx.lineTo(-s * 0.64, -s * 0.08);
      ctx.closePath();
      ctx.fill();
      drawFourPointStar(ctx, s * 0.44, -s * 0.54, s * 0.22, 0.24);
      break;
    }
    case 'whirlPaw': {
      // 随性小邋遢：调皮旋风
      ctx.lineWidth = Math.max(1.2, s * 0.16);
      ctx.beginPath();
      for (let t = 0; t <= 18; t += 1) {
        const a = t * 0.48;
        const r = (t / 18) * s * 0.60;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      [[-0.46, -0.44], [0.50, -0.32]].forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.arc(s * tx, s * ty, s * 0.11, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'bolt': {
      ctx.beginPath();
      ctx.moveTo(s * 0.14, -s * 0.72);
      ctx.lineTo(-s * 0.42, s * 0.08);
      ctx.lineTo(s * 0.04, s * 0.08);
      ctx.lineTo(-s * 0.16, s * 0.74);
      ctx.lineTo(s * 0.44, -s * 0.06);
      ctx.lineTo(-s * 0.02, -s * 0.06);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'crown': {
      ctx.beginPath();
      ctx.moveTo(-s * 0.62, s * 0.44);
      ctx.lineTo(-s * 0.72, -s * 0.34);
      ctx.lineTo(-s * 0.28, s * 0.05);
      ctx.lineTo(0, -s * 0.56);
      ctx.lineTo(s * 0.28, s * 0.05);
      ctx.lineTo(s * 0.72, -s * 0.34);
      ctx.lineTo(s * 0.62, s * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(-s * 0.58, s * 0.52, s * 1.16, s * 0.15);
      break;
    }
    case 'fish': {
      ctx.beginPath();
      ctx.ellipse(-s * 0.12, 0, s * 0.46, s * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.26, 0);
      ctx.lineTo(s * 0.68, -s * 0.36);
      ctx.lineTo(s * 0.68, s * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.beginPath();
      ctx.arc(-s * 0.32, -s * 0.08, s * 0.07, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'flame': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.72);
      ctx.bezierCurveTo(s * 0.56, -s * 0.22, s * 0.64, s * 0.48, 0, s * 0.68);
      ctx.bezierCurveTo(-s * 0.64, s * 0.48, -s * 0.56, -s * 0.12, -s * 0.15, -s * 0.35);
      ctx.bezierCurveTo(-s * 0.12, -s * 0.05, -s * 0.04, -s * 0.52, 0, -s * 0.72);
      ctx.fill();
      break;
    }
    case 'moon': {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.58, -0.35 * Math.PI, 0.55 * Math.PI, true);
      ctx.bezierCurveTo(-s * 0.04, s * 0.18, s * 0.02, -s * 0.28, -s * 0.22, -s * 0.52);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'diamond': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.68);
      ctx.lineTo(s * 0.56, 0);
      ctx.lineTo(0, s * 0.68);
      ctx.lineTo(-s * 0.56, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'heart': {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.58);
      ctx.bezierCurveTo(-s * 0.78, s * 0.08, -s * 0.68, -s * 0.64, 0, -s * 0.22);
      ctx.bezierCurveTo(s * 0.68, -s * 0.64, s * 0.78, s * 0.08, 0, s * 0.58);
      ctx.fill();
      break;
    }
    case 'shield': {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.66);
      ctx.lineTo(s * 0.54, -s * 0.42);
      ctx.quadraticCurveTo(s * 0.5, s * 0.28, 0, s * 0.68);
      ctx.quadraticCurveTo(-s * 0.5, s * 0.28, -s * 0.54, -s * 0.42);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'paw':
    default: {
      // Main metacarpal pad
      ctx.beginPath();
      ctx.ellipse(0, s * 0.22, s * 0.34, s * 0.26, 0, 0, Math.PI * 2);
      ctx.fill();
      // 4 toe beans
      const toes = [
        [-s * 0.42, -s * 0.08, 0.12],
        [-s * 0.16, -s * 0.32, 0.13],
        [s * 0.16, -s * 0.32, 0.13],
        [s * 0.42, -s * 0.08, 0.12]
      ];
      toes.forEach(([tx, ty, tr]) => {
        ctx.beginPath();
        ctx.arc(tx, ty, s * tr, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
  }
  ctx.restore();
}

function drawFourPointStar(ctx, cx, cy, r, innerRatio = 0.26) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * innerRatio;
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

function drawBackgroundStage(ctx, bgId, rect, energy, options = {}) {
  const { x, y, w, h } = rect;
  const radius = options.radius ?? 8;
  const isBack = Boolean(options.isBack);
  const preset = BACKGROUND_PRESETS.find((b) => b.id === bgId) || BACKGROUND_PRESETS[1];
  const cols = preset.colors;

  ctx.save();
  roundPath(ctx, x, y, w, h, radius);
  ctx.clip();

  // Base gradient fill
  ctx.fillStyle = makeLinearGrad(ctx, x, y, x + w * 0.25, y + h, cols);
  ctx.fillRect(x, y, w, h);

  const cx = x + w * 0.5;
  const cy = y + h * (isBack ? 0.48 : 0.54);

  if (bgId === 'neonCityBolt') {
    // 赛博霓虹都市夜空 + 紫色摩天大楼剪影 + 金白裂空闪电
    const sky = ctx.createRadialGradient(cx, y + h * 0.28, 8, cx, cy, Math.max(w, h) * 0.72);
    sky.addColorStop(0, 'rgba(139, 92, 246, 0.72)');
    sky.addColorStop(0.5, 'rgba(49, 18, 118, 0.45)');
    sky.addColorStop(1, 'rgba(12, 8, 34, 0.82)');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    const towers = [
      [0.02, 0.44, 0.14], [0.15, 0.30, 0.13], [0.27, 0.50, 0.12],
      [0.62, 0.42, 0.13], [0.74, 0.26, 0.14], [0.87, 0.38, 0.14]
    ];
    towers.forEach(([tx, ty, tw], idx) => {
      const bx = x + w * tx, by = y + h * ty, bw = w * tw, bh = h - h * ty;
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(18, 12, 52, 0.78)' : 'rgba(28, 18, 76, 0.72)';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 224, 102, 0.42)' : 'rgba(56, 224, 255, 0.42)';
      for (let wy = by + 6; wy < y + h - 6; wy += 9) {
        for (let wx = bx + 4; wx < bx + bw - 5; wx += 7) {
          if (((Math.round(wx + wy) + idx) % 3) !== 0) ctx.fillRect(wx, wy, 3.2, 4.5);
        }
      }
    });
    drawLightningBolt(ctx, x + w * 0.08, y + h * 0.06, x + w * 0.46, y + h * 0.42, 10, true, '#ffe04a');
    drawLightningBolt(ctx, x + w * 0.92, y + h * 0.08, x + w * 0.56, y + h * 0.48, 10, true, '#ffd230');
  } else if (bgId === 'abyssalOcean') {
    // 深海赤蓝怒涛霸主背景（超级巨牙鲨 ex 灵感）
    const clash = ctx.createLinearGradient(x, y, x + w, y + h);
    clash.addColorStop(0, '#5c0b24');
    clash.addColorStop(0.35, '#0b3a5e');
    clash.addColorStop(0.72, '#0a6f8f');
    clash.addColorStop(1, '#042336');
    ctx.fillStyle = clash;
    ctx.fillRect(x, y, w, h);
    const redBurst = ctx.createRadialGradient(x + w * 0.28, y + h * 0.25, 6, x + w * 0.28, y + h * 0.25, Math.max(w, h) * 0.56);
    redBurst.addColorStop(0, 'rgba(244, 63, 94, 0.65)');
    redBurst.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = redBurst;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.34)';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 10, y + h * (0.28 + i * 0.13));
      ctx.bezierCurveTo(x + w * 0.35, y + h * (0.18 + i * 0.12), x + w * 0.68, y + h * (0.38 + i * 0.12), x + w + 10, y + h * (0.22 + i * 0.11));
      ctx.stroke();
    }
    [[0.16, 0.58, 7], [0.24, 0.64, 4.5], [0.78, 0.54, 8], [0.85, 0.62, 5], [0.52, 0.72, 6]].forEach(([bx, by, br]) => {
      ctx.beginPath();
      ctx.arc(x + w * bx, y + h * by, br, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(224, 252, 255, 0.26)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });
  } else if (bgId === 'festivalConfetti') {
    // 30周年庆典晴空 + 爆发阳光 + 缤纷彩纸
    const sky = ctx.createRadialGradient(x + w * 0.62, y + h * 0.22, 6, cx, cy, Math.max(w, h) * 0.74);
    sky.addColorStop(0, 'rgba(255, 255, 240, 0.96)');
    sky.addColorStop(0.28, 'rgba(255, 236, 130, 0.58)');
    sky.addColorStop(0.65, 'rgba(56, 189, 248, 0.42)');
    sky.addColorStop(1, 'rgba(30, 144, 255, 0.28)');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 16; i += 1) {
      const a0 = (i * Math.PI * 2) / 16;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.62, y + h * 0.22);
      ctx.lineTo(x + w * 0.62 + Math.cos(a0) * Math.max(w, h), y + h * 0.22 + Math.sin(a0) * Math.max(w, h));
      ctx.lineTo(x + w * 0.62 + Math.cos(a0 + 0.12) * Math.max(w, h), y + h * 0.22 + Math.sin(a0 + 0.12) * Math.max(w, h));
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fill();
    }
    const confColors = ['#ff4d8d', '#ffd43b', '#38bdf8', '#4ade80', '#c084fc', '#fb923c'];
    for (let i = 0; i < 26; i += 1) {
      const px = x + (((i * 73 + 19) % 94) / 100) * w;
      const py = y + (((i * 41 + 11) % 92) / 100) * h;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate((i * 0.65) % Math.PI);
      ctx.fillStyle = confColors[i % confColors.length];
      ctx.globalAlpha = 0.78;
      ctx.fillRect(-4.5, -2.4, 9, 4.8);
      ctx.restore();
    }
  } else if (bgId === 'retroGalaxyFoil') {
    // 元祖复古宇宙碎闪全息箔背景（皮卡丘 136/103 灵感）
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.70);
    g.addColorStop(0, '#f472b6');
    g.addColorStop(0.38, '#7c3aed');
    g.addColorStop(0.72, '#1e3a8a');
    g.addColorStop(1, '#0f172a');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    const sparkCols = ['#fef08a', '#f9a8d4', '#67e8f9', '#86efac', '#ffffff', '#fde047'];
    for (let i = 0; i < 88; i += 1) {
      const sx = x + (((i * 37 + 13) % 98) / 100) * w;
      const sy = y + (((i * 53 + 7) % 98) / 100) * h;
      const sr = 1.2 + (i % 4) * 0.75;
      ctx.fillStyle = sparkCols[i % sparkCols.length];
      ctx.globalAlpha = 0.55 + (i % 3) * 0.15;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    [[0.16, 0.22, 6.5, '#fef08a'], [0.84, 0.26, 7.5, '#67e8f9'], [0.22, 0.76, 5.5, '#f9a8d4'], [0.78, 0.72, 6.5, '#ffffff']].forEach(([sx, sy, sr, col]) => {
      ctx.fillStyle = col;
      drawFourPointStar(ctx, x + w * sx, y + h * sy, sr, 0.26);
    });
  } else if (bgId === 'sunlitMeadow') {
    // 暖阳林间庭院（经典皮卡丘林间场景灵感）
    const meadow = ctx.createLinearGradient(x, y, x, y + h);
    meadow.addColorStop(0, '#d8f3dc');
    meadow.addColorStop(0.45, '#74c69d');
    meadow.addColorStop(0.78, '#40916c');
    meadow.addColorStop(1, '#2d6a4f');
    ctx.fillStyle = meadow;
    ctx.fillRect(x, y, w, h);
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + w * (0.1 + i * 0.22), y);
      ctx.lineTo(x + w * (0.24 + i * 0.22), y);
      ctx.lineTo(x + w * (0.04 + i * 0.22), y + h);
      ctx.lineTo(x + w * (-0.08 + i * 0.22), y + h);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255, 252, 212, 0.20)';
      ctx.fill();
    }
    [[0.20, 0.26, 20], [0.76, 0.22, 26], [0.32, 0.68, 16], [0.68, 0.74, 22]].forEach(([bx, by, br]) => {
      ctx.fillStyle = 'rgba(255, 254, 232, 0.26)';
      ctx.beginPath();
      ctx.arc(x + w * bx, y + h * by, br, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (bgId === 'sunburstArena' || bgId === 'solarCelebration') {
    const isSolar = bgId === 'solarCelebration';
    const rayCount = isSolar ? 22 : 18;
    const focusY = isSolar ? y + h * 0.44 : cy;
    for (let i = 0; i < rayCount; i += 1) {
      const a0 = (i * Math.PI * 2) / rayCount;
      const a1 = a0 + Math.PI / rayCount;
      ctx.beginPath();
      ctx.moveTo(cx, focusY);
      ctx.lineTo(cx + Math.cos(a0) * Math.max(w, h) * 1.1, focusY + Math.sin(a0) * Math.max(w, h) * 1.1);
      ctx.lineTo(cx + Math.cos(a1) * Math.max(w, h) * 1.1, focusY + Math.sin(a1) * Math.max(w, h) * 1.1);
      ctx.closePath();
      ctx.fillStyle = isSolar
        ? (i % 2 === 0 ? 'rgba(255,252,216,0.20)' : 'rgba(255,96,0,0.11)')
        : (i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,140,20,0.08)');
      ctx.fill();
    }
    const g = ctx.createRadialGradient(cx, focusY, 4, cx, focusY, Math.max(w, h) * 0.62);
    g.addColorStop(0, isSolar ? 'rgba(255,254,228,0.92)' : 'rgba(255,252,210,0.88)');
    g.addColorStop(0.5, isSolar ? 'rgba(255,186,44,0.34)' : 'rgba(255,204,72,0.22)');
    g.addColorStop(1, 'rgba(255,180,40,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    if (isSolar) {
      [[0.16, 0.20, 4], [0.84, 0.24, 5], [0.22, 0.74, 4.5], [0.80, 0.78, 3.8]].forEach(([sx, sy, sr]) => {
        ctx.fillStyle = 'rgba(255, 250, 224, 0.75)';
        drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.5 : 1), 0.26);
      });
    }
  } else if (bgId === 'waveRiderCyan') {
    const sky = ctx.createRadialGradient(cx, y + h * 0.24, 8, cx, cy, Math.max(w, h) * 0.68);
    sky.addColorStop(0, 'rgba(220, 252, 255, 0.85)');
    sky.addColorStop(0.45, 'rgba(24, 186, 246, 0.25)');
    sky.addColorStop(1, 'rgba(2, 74, 176, 0.28)');
    ctx.fillStyle = sky;
    ctx.fillRect(x, y, w, h);
    // Flowing aqua wave ribbons
    [0.24, 0.44, 0.66, 0.82].forEach((wy, idx) => {
      ctx.beginPath();
      ctx.moveTo(x - 10, y + h * wy);
      ctx.bezierCurveTo(
        x + w * 0.3, y + h * (wy - 0.14),
        x + w * 0.7, y + h * (wy + 0.14),
        x + w + 10, y + h * (wy - 0.04)
      );
      ctx.lineTo(x + w + 10, y + h + 10);
      ctx.lineTo(x - 10, y + h + 10);
      ctx.closePath();
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 255, 255, 0.14)' : 'rgba(6, 108, 220, 0.18)';
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    [[0.18, 0.22, 3.4], [0.82, 0.18, 4.2], [0.74, 0.64, 3.2], [0.22, 0.76, 3.0]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.4 : 1), 0.24);
    });
  } else if (bgId === 'emeraldGale') {
    const core = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.65);
    core.addColorStop(0, 'rgba(176, 255, 214, 0.78)');
    core.addColorStop(0.5, 'rgba(11, 178, 128, 0.28)');
    core.addColorStop(1, 'rgba(3, 30, 26, 0.46)');
    ctx.fillStyle = core;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      const baseR = w * (0.28 + i * 0.11);
      ctx.arc(cx, cy, baseR, i * 0.55 - 0.8, i * 0.55 + 1.15);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(164, 255, 214, 0.42)' : 'rgba(42, 238, 172, 0.28)';
      ctx.lineWidth = isBack ? 3.2 : 2.2;
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(205, 255, 228, 0.86)';
    [[0.14, 0.26, 3.8], [0.85, 0.20, 4.5], [0.20, 0.80, 3.2]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.4 : 1), 0.22);
    });
  } else if (bgId === 'rainbowPrismHolo') {
    const spectrum = ctx.createLinearGradient(x, y, x + w, y + h);
    spectrum.addColorStop(0.0, '#ff86c8');
    spectrum.addColorStop(0.22, '#ffd65c');
    spectrum.addColorStop(0.46, '#6df4b8');
    spectrum.addColorStop(0.70, '#59d2ff');
    spectrum.addColorStop(1.0, '#c77eff');
    ctx.fillStyle = spectrum;
    ctx.fillRect(x, y, w, h);
    const pearl = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.58);
    pearl.addColorStop(0, 'rgba(255,255,255,0.72)');
    pearl.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = pearl;
    ctx.fillRect(x, y, w, h);
    // Diagonal prism facets
    ctx.save();
    ctx.globalAlpha = 0.24;
    for (let s = -h; s < w + h; s += 34) {
      ctx.fillStyle = s % 68 === 0 ? '#ffffff' : 'rgba(255, 240, 175, 0.75)';
      ctx.beginPath();
      ctx.moveTo(x + s, y);
      ctx.lineTo(x + s + 12, y);
      ctx.lineTo(x + s - h * 0.45 + 12, y + h);
      ctx.lineTo(x + s - h * 0.45, y + h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    [[0.16, 0.18, 5], [0.84, 0.22, 6], [0.22, 0.72, 4.5], [0.78, 0.76, 5.2], [0.5, 0.14, 3.8]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.35 : 1), 0.24);
    });
  } else if (bgId === 'silkChampagne') {
    const silk = ctx.createRadialGradient(cx, y + h * 0.38, 12, cx, cy, Math.max(w, h) * 0.68);
    silk.addColorStop(0, 'rgba(255, 253, 244, 0.94)');
    silk.addColorStop(0.52, 'rgba(246, 212, 138, 0.35)');
    silk.addColorStop(1, 'rgba(196, 138, 48, 0.25)');
    ctx.fillStyle = silk;
    ctx.fillRect(x, y, w, h);
    // Flowing golden silk waves (m6_modal inspiration)
    for (let i = 0; i < 4; i += 1) {
      const yOff = y + h * (0.22 + i * 0.18);
      ctx.beginPath();
      ctx.moveTo(x - 10, yOff);
      ctx.bezierCurveTo(x + w * 0.28, yOff - 28, x + w * 0.68, yOff + 32, x + w + 10, yOff - 10);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(255, 248, 220, 0.62)' : 'rgba(226, 174, 72, 0.34)';
      ctx.lineWidth = isBack ? 14 : 9;
      ctx.stroke();
    }
    [[0.20, 0.26, 24], [0.78, 0.30, 20], [0.28, 0.74, 18]].forEach(([bx, by, br]) => {
      ctx.fillStyle = 'rgba(255, 252, 232, 0.26)';
      ctx.beginPath();
      ctx.arc(x + w * bx, y + h * by, br, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (bgId === 'azurePaperGlow') {
    // m6a section 4 textured royal cobalt paper + golden stardust
    const royal = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.64);
    royal.addColorStop(0, 'rgba(116, 176, 255, 0.56)');
    royal.addColorStop(0.55, 'rgba(32, 86, 198, 0.28)');
    royal.addColorStop(1, 'rgba(8, 24, 72, 0.42)');
    ctx.fillStyle = royal;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 0.7;
    for (let d = -h; d < w + h; d += 8) {
      ctx.beginPath();
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d + 20, y + h);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255, 232, 162, 0.85)';
    [[0.16, 0.20, 3.6], [0.84, 0.24, 4.4], [0.20, 0.76, 3.2], [0.80, 0.72, 3.8]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.45 : 1), 0.25);
    });
  } else if (bgId === 'cyberNeonViolet') {
    // m6a night neon violet-magenta beams
    const n1 = ctx.createRadialGradient(x + w * 0.26, y + h * 0.28, 6, x + w * 0.26, y + h * 0.28, Math.max(w, h) * 0.58);
    n1.addColorStop(0, 'rgba(255, 68, 198, 0.64)');
    n1.addColorStop(1, 'rgba(255, 68, 198, 0)');
    ctx.fillStyle = n1;
    ctx.fillRect(x, y, w, h);
    const n2 = ctx.createRadialGradient(x + w * 0.78, y + h * 0.72, 6, x + w * 0.78, y + h * 0.72, Math.max(w, h) * 0.56);
    n2.addColorStop(0, 'rgba(54, 214, 255, 0.52)');
    n2.addColorStop(1, 'rgba(54, 214, 255, 0)');
    ctx.fillStyle = n2;
    ctx.fillRect(x, y, w, h);
    // Neon diagonal prism stripes
    ctx.strokeStyle = 'rgba(255, 134, 232, 0.34)';
    ctx.lineWidth = isBack ? 2.4 : 1.6;
    [0.2, 0.5, 0.8].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(x, y + h * offset);
      ctx.lineTo(x + w, y + h * (offset - 0.26));
      ctx.stroke();
    });
    ctx.fillStyle = 'rgba(255, 224, 255, 0.9)';
    [[0.15, 0.22, 4.2], [0.85, 0.25, 4.8], [0.76, 0.78, 3.8]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.4 : 1), 0.22);
    });
  } else if (bgId === 'abyssStarlight') {
    // m5 deep abyss indigo glow & bioluminescent twin rings
    const abyss = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.max(w, h) * 0.62);
    abyss.addColorStop(0, 'rgba(72, 222, 255, 0.58)');
    abyss.addColorStop(0.48, 'rgba(24, 72, 168, 0.30)');
    abyss.addColorStop(1, 'rgba(4, 8, 24, 0.56)');
    ctx.fillStyle = abyss;
    ctx.fillRect(x, y, w, h);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(84, 232, 255, 0.34)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.42, h * 0.18, -0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(134, 152, 255, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.36, h * 0.14, 0.38, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(205, 248, 255, 0.9)';
    [[0.16, 0.18, 3.6], [0.84, 0.22, 4.2], [0.22, 0.78, 3.0], [0.80, 0.74, 3.6]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.4 : 1), 0.22);
    });
  } else if (bgId === 'emeraldForest') {
    // Misty bamboo / foliage beams
    const stalks = [0.08, 0.19, 0.78, 0.91];
    stalks.forEach((sx, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? 'rgba(9, 44, 34, 0.34)' : 'rgba(15, 78, 56, 0.28)';
      ctx.fillRect(x + w * sx, y, 8 + (idx % 2) * 5, h);
    });
    const haze = ctx.createRadialGradient(cx, y + h * 0.25, 10, cx, cy, Math.max(w, h) * 0.62);
    haze.addColorStop(0, 'rgba(205, 255, 178, 0.65)');
    haze.addColorStop(0.6, 'rgba(35, 209, 154, 0.2)');
    haze.addColorStop(1, 'rgba(8, 36, 28, 0.35)');
    ctx.fillStyle = haze;
    ctx.fillRect(x, y, w, h);
    [
      [0.24, 0.26, 22], [0.72, 0.32, 26], [0.36, 0.7, 16], [0.64, 0.62, 18]
    ].forEach(([bx, by, br]) => {
      ctx.fillStyle = 'rgba(220, 255, 205, 0.16)';
      ctx.beginPath();
      ctx.arc(x + w * bx, y + h * by, br, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (bgId === 'cosmosNebula') {
    const neb1 = ctx.createRadialGradient(x + w * 0.28, y + h * 0.32, 6, x + w * 0.28, y + h * 0.32, Math.max(w, h) * 0.58);
    neb1.addColorStop(0, 'rgba(130, 82, 255, 0.65)');
    neb1.addColorStop(1, 'rgba(130, 82, 255, 0)');
    ctx.fillStyle = neb1;
    ctx.fillRect(x, y, w, h);

    const neb2 = ctx.createRadialGradient(x + w * 0.76, y + h * 0.68, 8, x + w * 0.76, y + h * 0.68, Math.max(w, h) * 0.54);
    neb2.addColorStop(0, 'rgba(45, 206, 245, 0.45)');
    neb2.addColorStop(1, 'rgba(45, 206, 245, 0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(x, y, w, h);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.24);
    ctx.strokeStyle = 'rgba(162, 224, 255, 0.26)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.44, h * 0.17, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(218, 164, 255, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 0, w * 0.32, h * 0.11, 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const stars = [
      [0.14, 0.18, 3.2], [0.84, 0.22, 4.2], [0.22, 0.76, 3.0],
      [0.78, 0.8, 3.6], [0.62, 0.16, 2.5], [0.1, 0.5, 2.8], [0.9, 0.48, 2.6]
    ];
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    stars.forEach(([sx, sy, sr]) => drawFourPointStar(ctx, x + w * sx, y + h * sy, sr * (isBack ? 1.3 : 1), 0.24));
  } else if (bgId === 'sakuraPastel') {
    const glow = ctx.createRadialGradient(cx, y + h * 0.4, 8, cx, cy, Math.max(w, h) * 0.62);
    glow.addColorStop(0, 'rgba(255, 252, 254, 0.92)');
    glow.addColorStop(0.55, 'rgba(255, 198, 225, 0.35)');
    glow.addColorStop(1, 'rgba(219, 110, 187, 0.25)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y, w, h);
    const petals = [
      [0.15, 0.24, 0.4, 7], [0.82, 0.2, -0.5, 8], [0.22, 0.68, 0.9, 6],
      [0.76, 0.62, -0.8, 7], [0.46, 0.15, 0.2, 5.5], [0.64, 0.82, 1.1, 6]
    ];
    petals.forEach(([px, py, rot, sz]) => {
      ctx.save();
      ctx.translate(x + w * px, y + h * py);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(0, 0, sz, sz * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (bgId === 'flameCanyon') {
    const lava = ctx.createRadialGradient(cx, y + h * 0.82, 10, cx, y + h * 0.65, Math.max(w, h) * 0.68);
    lava.addColorStop(0, 'rgba(255, 214, 92, 0.9)');
    lava.addColorStop(0.45, 'rgba(235, 68, 22, 0.5)');
    lava.addColorStop(1, 'rgba(34, 4, 8, 0.2)');
    ctx.fillStyle = lava;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(24, 6, 8, 0.65)';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + h * 0.62);
    ctx.lineTo(x + w * 0.18, y + h * 0.78);
    ctx.lineTo(x + w * 0.34, y + h * 0.9);
    ctx.lineTo(x + w * 0.72, y + h * 0.88);
    ctx.lineTo(x + w * 0.88, y + h * 0.68);
    ctx.lineTo(x + w, y + h * 0.56);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 224, 112, 0.9)';
    [[0.18, 0.38, 2.2], [0.28, 0.22, 1.8], [0.76, 0.32, 2.5], [0.84, 0.54, 1.9], [0.58, 0.16, 1.7]].forEach(([ex, ey, er]) => {
      ctx.beginPath();
      ctx.arc(x + w * ex, y + h * ey, er, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (bgId === 'frozenCrystal') {
    const ice = ctx.createRadialGradient(cx, cy * 0.95, 8, cx, cy, Math.max(w, h) * 0.62);
    ice.addColorStop(0, 'rgba(232, 251, 255, 0.9)');
    ice.addColorStop(0.55, 'rgba(84, 208, 245, 0.32)');
    ice.addColorStop(1, 'rgba(22, 62, 128, 0.25)');
    ctx.fillStyle = ice;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    const polyShards = [
      [[0.04, 0.22], [0.2, 0.08], [0.26, 0.36]],
      [[0.78, 0.12], [0.96, 0.28], [0.74, 0.4]],
      [[0.08, 0.78], [0.24, 0.64], [0.3, 0.92]],
      [[0.75, 0.68], [0.92, 0.86], [0.68, 0.96]]
    ];
    polyShards.forEach((pts) => {
      ctx.beginPath();
      pts.forEach(([px, py], i) => {
        if (i === 0) ctx.moveTo(x + w * px, y + h * py);
        else ctx.lineTo(x + w * px, y + h * py);
      });
      ctx.closePath();
      ctx.fill();
    });
  } else {
    // obsidianStudio enhanced with subtle mist clouds (m6a section 5 atmospheric haze)
    const spot = ctx.createRadialGradient(cx, y + h * 0.42, 10, cx, cy, Math.max(w, h) * 0.62);
    spot.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    spot.addColorStop(0.45, 'rgba(148, 168, 208, 0.12)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0.52)');
    ctx.fillStyle = spot;
    ctx.fillRect(x, y, w, h);
    [[0.24, 0.72, w * 0.28], [0.76, 0.68, w * 0.26], [0.5, 0.84, w * 0.34]].forEach(([mx, my, mr]) => {
      const fog = ctx.createRadialGradient(x + w * mx, y + h * my, 4, x + w * mx, y + h * my, mr);
      fog.addColorStop(0, 'rgba(210, 224, 245, 0.12)');
      fog.addColorStop(1, 'rgba(210, 224, 245, 0)');
      ctx.fillStyle = fog;
      ctx.fillRect(x, y, w, h);
    });
  }

  if (!isBack) {
    // Stage horizon floor & grounded aura (front stage window only)
    const floorG = ctx.createLinearGradient(0, y + h * 0.72, 0, y + h);
    floorG.addColorStop(0, 'rgba(0,0,0,0)');
    floorG.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = floorG;
    ctx.fillRect(x, y + h * 0.72, w, h * 0.28);

    const rimAura = ctx.createRadialGradient(cx, y + h * 0.85, 6, cx, y + h * 0.85, w * 0.38);
    rimAura.addColorStop(0, 'rgba(255,255,255,0.45)');
    rimAura.addColorStop(0.5, `${energy.orb[0]}55`);
    rimAura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rimAura;
    ctx.beginPath();
    ctx.ellipse(cx, y + h * 0.86, w * 0.38, h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawLightningBolt(ctx, x1, y1, x2, y2, jitter, branches, strokeColor) {
  const segs = 6;
  const pts = [[x1, y1]];
  for (let i = 1; i < segs; i += 1) {
    const t = i / segs;
    const bx = x1 + (x2 - x1) * t + Math.sin(i * 2.9 + x1) * jitter;
    const by = y1 + (y2 - y1) * t + Math.cos(i * 3.7 + y1) * jitter * 0.7;
    pts.push([bx, by]);
  }
  pts.push([x2, y2]);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = 3.2;
  ctx.shadowColor = strokeColor;
  ctx.shadowBlur = 8;
  ctx.beginPath();
  pts.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  if (branches && pts.length > 3) {
    const [mx, my] = pts[2];
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + jitter * 1.4, my + jitter * 1.1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFXOverlay(ctx, fxId, zone, intensity, rect, energy) {
  if (fxId === 'none' || intensity <= 0.02) return;
  const { x, y, w, h } = rect;
  const alpha = Math.min(1, Math.max(0.1, intensity));

  ctx.save();
  roundPath(ctx, x, y, w, h, 8);
  ctx.clip();
  ctx.globalAlpha = alpha;

  let anchorX = x + w * 0.5;
  let anchorY = y + h * 0.5;
  if (zone === 'leftSurge') anchorX = x + w * 0.22;
  if (zone === 'rightSurge') anchorX = x + w * 0.78;
  if (zone === 'groundWave') anchorY = y + h * 0.82;
  if (zone === 'orbitCrown') anchorY = y + h * 0.22;

  if (fxId === 'lightningSurge') {
    const color = energy.id === 'swift' ? '#4df0a4' : '#ffd84a';
    if (zone === 'closeupBurst' || zone === 'centerApex') {
      drawLightningBolt(ctx, x + 12, y + 18, x + 68, y + 66, 9, true, color);
      drawLightningBolt(ctx, x + w - 14, y + 20, x + w - 72, y + 70, 9, true, color);
      drawLightningBolt(ctx, x + 18, y + h - 16, x + 78, y + h - 62, 8, false, color);
      drawLightningBolt(ctx, x + w - 18, y + h - 14, x + w - 80, y + h - 58, 8, false, color);
    } else if (zone === 'rightSurge') {
      drawLightningBolt(ctx, x + w - 18, y + 18, x + w * 0.58, y + h * 0.52, 11, true, color);
      drawLightningBolt(ctx, x + w - 22, y + h - 22, x + w * 0.62, y + h * 0.58, 10, true, color);
    } else if (zone === 'leftSurge') {
      drawLightningBolt(ctx, x + 18, y + 18, x + w * 0.42, y + h * 0.52, 11, true, color);
      drawLightningBolt(ctx, x + 22, y + h - 22, x + w * 0.38, y + h * 0.58, 10, true, color);
    } else {
      drawLightningBolt(ctx, x + 20, anchorY - 20, anchorX, anchorY + 12, 10, true, color);
      drawLightningBolt(ctx, x + w - 20, anchorY - 18, anchorX, anchorY + 14, 10, true, color);
    }
  } else if (fxId === 'psychicOrbit') {
    ctx.strokeStyle = 'rgba(205, 130, 255, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.shadowColor = '#b76cff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.ellipse(anchorX, anchorY, w * 0.38, h * 0.19, -0.25, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(110, 232, 255, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(anchorX, anchorY, w * 0.32, h * 0.14, 0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    drawFourPointStar(ctx, anchorX - w * 0.32, anchorY - 12, 6, 0.25);
    drawFourPointStar(ctx, anchorX + w * 0.31, anchorY + 14, 5.5, 0.25);
  } else if (fxId === 'speedBlades') {
    ctx.strokeStyle = 'rgba(72, 245, 198, 0.85)';
    ctx.lineCap = 'round';
    [
      [0.08, 0.78, 0.44, 0.14, 3.2],
      [0.14, 0.88, 0.52, 0.26, 2.0],
      [0.54, 0.86, 0.94, 0.22, 3.0],
      [0.62, 0.94, 0.96, 0.38, 1.8]
    ].forEach(([sx0, sy0, sx1, sy1, lw]) => {
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(x + w * sx0, y + h * sy0);
      ctx.quadraticCurveTo(x + w * ((sx0 + sx1) * 0.5 - 0.06), y + h * ((sy0 + sy1) * 0.5 - 0.08), x + w * sx1, y + h * sy1);
      ctx.stroke();
    });
  } else if (fxId === 'rainbowSparkles') {
    const pts = [
      [0.14, 0.2, 8.5, '#ff8ce0'], [0.85, 0.22, 9.5, '#5be9ff'],
      [0.2, 0.82, 7.5, '#ffe455'], [0.82, 0.78, 8.5, '#4df0a4'],
      [0.12, 0.52, 5.5, '#ffffff'], [0.88, 0.48, 6.0, '#ffd478']
    ];
    pts.forEach(([px, py, sr, col]) => {
      ctx.fillStyle = col;
      drawFourPointStar(ctx, x + w * px, y + h * py, sr, 0.22);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      drawFourPointStar(ctx, x + w * px, y + h * py, sr * 0.46, 0.28);
    });
  } else if (fxId === 'crackedIce') {
    const shards = [
      [[0.02, 0.15], [0.22, 0.04], [0.28, 0.28], [0.06, 0.35]],
      [[0.74, 0.06], [0.98, 0.14], [0.92, 0.34], [0.7, 0.24]],
      [[0.04, 0.72], [0.26, 0.68], [0.22, 0.96], [0.02, 0.9]],
      [[0.76, 0.66], [0.96, 0.76], [0.92, 0.96], [0.72, 0.92]],
      [[0.44, 0.02], [0.58, 0.04], [0.52, 0.16]]
    ];
    shards.forEach((poly, i) => {
      ctx.beginPath();
      poly.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(x + w * px, y + h * py) : ctx.lineTo(x + w * px, y + h * py)));
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.22)' : 'rgba(130, 232, 255, 0.24)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    });
  } else if (fxId === 'cosmosSwirl') {
    ctx.save();
    ctx.translate(anchorX, anchorY);
    ctx.strokeStyle = 'rgba(198, 228, 255, 0.48)';
    ctx.setLineDash([8, 6]);
    for (let r = 46; r <= 120; r += 24) {
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.56, -0.18 + r * 0.004, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#ffffff';
    drawFourPointStar(ctx, x + w * 0.16, y + h * 0.2, 6, 0.24);
    drawFourPointStar(ctx, x + w * 0.84, y + h * 0.8, 6.5, 0.24);
  }

  ctx.restore();
}

function drawFoilMicroTexture(ctx, rect, foilIntensity) {
  if (foilIntensity <= 0.05) return;
  const { x, y, w, h } = rect;
  ctx.save();
  roundPath(ctx, x, y, w, h, 8);
  ctx.clip();

  // Diagonal prismatic sheen ribbon
  const g = ctx.createLinearGradient(x, y, x + w, y + h);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.32, `rgba(120, 240, 255, ${(0.12 * foilIntensity).toFixed(3)})`);
  g.addColorStop(0.5, `rgba(255, 255, 255, ${(0.22 * foilIntensity).toFixed(3)})`);
  g.addColorStop(0.68, `rgba(255, 168, 238, ${(0.12 * foilIntensity).toFixed(3)})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);

  // Subtle etched diagonal foil grain
  ctx.strokeStyle = `rgba(255,255,255,${(0.055 * foilIntensity).toFixed(3)})`;
  ctx.lineWidth = 0.8;
  for (let d = -h; d < w + h; d += 9) {
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d - h * 0.55, y + h);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBorderMaterialOverlay(ctx, border, W, H, foilIntensity = 1) {
  if (!border) return;
  const alphaScale = Math.min(1.2, Math.max(0.45, foilIntensity));

  if (border.glitter === 'silver' || border.glitter === 'gold') {
    const isGold = border.glitter === 'gold';
    const colors = isGold
      ? ['#fff9c4', '#fde047', '#f59e0b', '#ffffff', '#fbcfe8', '#a5f3fc']
      : ['#ffffff', '#e0f2fe', '#f5d0fe', '#fef08a', '#bae6fd', '#e2e8f0'];
    ctx.save();
    // Clip to outer 12px border ring only
    roundPath(ctx, 0, 0, W, H, CARD_OUTER_RADIUS);
    ctx.clip();
    // Dense deterministic glitter sparkles along the border perimeter
    for (let i = 0; i < 140; i += 1) {
      const side = i % 4;
      let px, py;
      if (side === 0) { px = ((i * 29) % 100) / 100 * W; py = ((i * 7) % 11) + 0.5; }
      else if (side === 1) { px = ((i * 31) % 100) / 100 * W; py = H - 11.5 + ((i * 5) % 11); }
      else if (side === 2) { px = ((i * 7) % 11) + 0.5; py = ((i * 37) % 100) / 100 * H; }
      else { px = W - 11.5 + ((i * 5) % 11); py = ((i * 41) % 100) / 100 * H; }
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = (0.45 + (i % 4) * 0.14) * alphaScale;
      if (i % 7 === 0) {
        drawFourPointStar(ctx, px, py, 3.6 + (i % 3) * 1.1, 0.28);
      } else {
        ctx.beginPath();
        ctx.arc(px, py, 0.9 + (i % 3) * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (border.auraRibbon) {
    // 超级进化极光波导流光边（品红 / 霓虹青 / 流金丝带缠绕边框四角）
    ctx.save();
    roundPath(ctx, 0, 0, W, H, CARD_OUTER_RADIUS);
    ctx.clip();
    const ribG1 = ctx.createLinearGradient(0, 0, W, H * 0.45);
    ribG1.addColorStop(0, 'rgba(236, 72, 153, 0.85)');
    ribG1.addColorStop(0.5, 'rgba(34, 211, 238, 0.78)');
    ribG1.addColorStop(1, 'rgba(250, 204, 21, 0.82)');
    ctx.strokeStyle = ribG1;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-6, 54);
    ctx.bezierCurveTo(18, 12, 54, 4, 122, 6);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(W + 6, H - 68);
    ctx.bezierCurveTo(W - 18, H - 16, W - 70, H - 4, W - 148, H - 6);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(236, 72, 153, 0.72)';
    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(W + 6, 86);
    ctx.bezierCurveTo(W - 14, 40, W - 26, 10, W - 92, 4);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCardBodyRetroFoil(ctx, plate, energy, foilIntensity) {
  if (foilIntensity <= 0.08) return;
  ctx.save();
  roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
  ctx.clip();
  const cx = plate.x + plate.w * 0.5;
  const cy = plate.y + plate.h * 0.68;
  const rays = 28;
  const maxR = Math.max(plate.w, plate.h) * 0.9;
  for (let i = 0; i < rays; i += 1) {
    const a0 = (i * Math.PI * 2) / rays;
    const a1 = a0 + Math.PI / rays;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * maxR, cy + Math.sin(a0) * maxR);
    ctx.lineTo(cx + Math.cos(a1) * maxR, cy + Math.sin(a1) * maxR);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0
      ? `rgba(255, 255, 255, ${(0.085 * foilIntensity).toFixed(3)})`
      : `rgba(255, 224, 110, ${(0.055 * foilIntensity).toFixed(3)})`;
    ctx.fill();
  }
  ctx.restore();
}

function getRimTintForCard(bgId, energy) {
  const bg = BACKGROUND_PRESETS.find((b) => b.id === bgId);
  if (bg && bg.colors && bg.colors.length >= 2) {
    return bg.colors[bg.colors.length - 1] || energy.orb[0];
  }
  return energy.orb[0] || '#ffe066';
}

function drawRimLitSubject(ctx, cutoutImg, dx, dy, drawW, drawH, rimColor, options = {}) {
  const { softBottomFade = false, rimStrength = 0.72, clipRect = null } = options;
  ctx.save();
  if (clipRect) {
    roundPath(ctx, clipRect.x, clipRect.y, clipRect.w, clipRect.h, clipRect.r ?? 8);
    ctx.clip();
  }

  // 1. Colored ambient rim-light silhouette halo (makes the pet feel illuminated by the card's own energy!)
  ctx.save();
  ctx.shadowColor = rimColor;
  ctx.shadowBlur = 13;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.globalAlpha = Math.min(0.85, rimStrength);
  ctx.drawImage(cutoutImg, dx, dy, drawW, drawH);
  ctx.restore();

  // 2. Grounding depth shadow + crisp original pet cutout
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.44)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.drawImage(cutoutImg, dx, dy, drawW, drawH);
  ctx.restore();

  // 3. Soft directional rim light sheen on upper/side contour via small offscreen tint pass
  try {
    const rw = Math.max(32, Math.min(240, Math.round(drawW)));
    const rh = Math.max(32, Math.min(280, Math.round(drawH)));
    const off = document.createElement('canvas');
    off.width = rw;
    off.height = rh;
    const octx = off.getContext('2d');
    octx.drawImage(cutoutImg, 0, 0, rw, rh);
    octx.globalCompositeOperation = 'source-atop';
    const rg = octx.createRadialGradient(rw * 0.5, rh * 0.48, Math.min(rw, rh) * 0.24, rw * 0.5, rh * 0.48, Math.max(rw, rh) * 0.58);
    rg.addColorStop(0, 'rgba(255,255,255,0)');
    rg.addColorStop(0.72, 'rgba(255,255,255,0)');
    rg.addColorStop(1, rimColor);
    octx.fillStyle = rg;
    octx.fillRect(0, 0, rw, rh);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.28 * Math.min(1.2, rimStrength);
    ctx.drawImage(off, dx, dy, drawW, drawH);
    ctx.restore();
  } catch { /* ignore if tainted */ }

  // 4. Optional soft bottom aura mist so full-art / half-breakout bottom edge merges smoothly
  if (softBottomFade) {
    const mistY = dy + drawH * 0.80;
    const mistH = Math.max(18, drawH * 0.24);
    const mist = ctx.createLinearGradient(0, mistY, 0, mistY + mistH);
    mist.addColorStop(0, 'rgba(255,255,255,0)');
    mist.addColorStop(0.55, `${rimColor}38`);
    mist.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = mist;
    ctx.fillRect(dx - 16, mistY, drawW + 32, mistH);
    ctx.restore();
  }

  ctx.restore();
}

function drawBackActionAura(ctx, fxId, plate, subjectBox, energy, foilIntensity) {
  if (fxId === 'none' || foilIntensity <= 0.05) return;
  const alpha = Math.min(1, Math.max(0.25, foilIntensity));
  const scx = subjectBox.x + subjectBox.w * 0.5;
  const scy = subjectBox.y + subjectBox.h * 0.5;

  ctx.save();
  roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
  ctx.clip();
  ctx.globalAlpha = alpha;

  if (fxId === 'auraRibbons') {
    // 背面半圈极光波导能量带（与前景半圈形成 3D 环绕宠物的视觉夹心！）
    const bands = [
      { c1: '#ec4899', c2: '#22d3ee', lw: 13, yOff: -28, ctrl: -56 },
      { c1: '#facc15', c2: '#ec4899', lw: 8, yOff: 16, ctrl: 52 }
    ];
    bands.forEach((b) => {
      const g = ctx.createLinearGradient(plate.x, scy + b.yOff, plate.x + plate.w, scy - b.yOff);
      g.addColorStop(0, b.c1);
      g.addColorStop(1, b.c2);
      ctx.strokeStyle = g;
      ctx.lineWidth = b.lw;
      ctx.lineCap = 'round';
      ctx.shadowColor = b.c1;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(plate.x - 10, scy + b.yOff + 36);
      ctx.bezierCurveTo(
        scx - 65, scy + b.ctrl,
        scx + 65, scy - b.ctrl,
        plate.x + plate.w + 10, scy - b.yOff - 26
      );
      ctx.stroke();
    });
  } else if (fxId === 'clawSlash' || fxId === 'eyeGlintAura') {
    // 动漫战斗压迫速度线（居中避让宠物主体，四周向心爆发）
    ctx.strokeStyle = fxId === 'clawSlash' ? 'rgba(255, 110, 145, 0.36)' : 'rgba(120, 232, 255, 0.34)';
    for (let i = 0; i < 24; i += 1) {
      const a = (i * Math.PI * 2) / 24;
      const r0 = 78 + (i % 3) * 14;
      const r1 = 210;
      ctx.lineWidth = (i % 2 === 0) ? 2.0 : 1.0;
      ctx.beginPath();
      ctx.moveTo(scx + Math.cos(a) * r0, scy + Math.sin(a) * r0);
      ctx.lineTo(scx + Math.cos(a) * r1, scy + Math.sin(a) * r1);
      ctx.stroke();
    }
  } else if (fxId === 'flameClaws') {
    // 烈焰火环背光
    const fire = ctx.createRadialGradient(scx, scy + 10, 12, scx, scy + 10, 128);
    fire.addColorStop(0, 'rgba(255, 245, 160, 0.75)');
    fire.addColorStop(0.45, 'rgba(255, 115, 24, 0.45)');
    fire.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = fire;
    ctx.beginPath();
    ctx.arc(scx, scy + 10, 128, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawClawSlashMarks(ctx, cx, cy, angleRad, scale = 1, color = '#ff3b7f') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  [-11, 0, 11].forEach((offsetY, idx) => {
    const len = idx === 1 ? 54 : 44;
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(-len * 0.5, offsetY + 6);
    ctx.quadraticCurveTo(0, offsetY - 9, len * 0.5, offsetY + 3);
    ctx.quadraticCurveTo(0, offsetY - 2, -len * 0.5, offsetY + 6);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(-len * 0.38, offsetY + 4);
    ctx.quadraticCurveTo(0, offsetY - 6.5, len * 0.38, offsetY + 2);
    ctx.quadraticCurveTo(0, offsetY - 3, -len * 0.38, offsetY + 4);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

function drawEyeLensFlare(ctx, ex, ey, size = 16, color = '#5be9ff') {
  ctx.save();
  ctx.translate(ex, ey);
  // Soft radial bloom
  const bloom = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 1.15);
  bloom.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  bloom.addColorStop(0.32, `${color}cc`);
  bloom.addColorStop(1, `${color}00`);
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(0, 0, size * 1.15, 0, Math.PI * 2);
  ctx.fill();

  // Horizontal anamorphic streak
  const streak = ctx.createLinearGradient(-size * 2.1, 0, size * 2.1, 0);
  streak.addColorStop(0, `${color}00`);
  streak.addColorStop(0.5, '#ffffff');
  streak.addColorStop(1, `${color}00`);
  ctx.fillStyle = streak;
  ctx.fillRect(-size * 2.1, -1.2, size * 4.2, 2.4);

  // Crisp 4-point cross star
  ctx.fillStyle = '#ffffff';
  drawFourPointStar(ctx, 0, 0, size * 0.85, 0.16);
  ctx.restore();
}

function drawFlamePlume(ctx, cx, cy, angleRad, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleRad);
  ctx.scale(scale, scale);

  const tongues = [
    { x: -12, y: 0, w: 12, h: 36, c: '#ff4500' },
    { x: 0, y: -6, w: 15, h: 48, c: '#ff8c00' },
    { x: 12, y: 2, w: 11, h: 34, c: '#ffb703' }
  ];
  tongues.forEach((t) => {
    ctx.save();
    ctx.shadowColor = '#ff6b00';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y + t.h * 0.4);
    ctx.bezierCurveTo(t.x - t.w, t.y, t.x - t.w * 0.4, t.y - t.h * 0.6, t.x + 2, t.y - t.h);
    ctx.bezierCurveTo(t.x + t.w * 0.7, t.y - t.h * 0.45, t.x + t.w, t.y, t.x, t.y + t.h * 0.4);
    ctx.closePath();
    ctx.fillStyle = t.c;
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 250, 205, 0.88)';
    ctx.beginPath();
    ctx.ellipse(t.x, t.y - t.h * 0.12, t.w * 0.28, t.h * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

function drawForegroundSubjectFX(ctx, fxId, plate, subjectBox, metrics, energy, foilIntensity, layout) {
  if (fxId === 'none' || foilIntensity <= 0.05) return;
  const alpha = Math.min(1, Math.max(0.25, foilIntensity));
  const mapPt = (pt) => ({
    x: subjectBox.x + pt.x * subjectBox.w,
    y: subjectBox.y + pt.y * subjectBox.h
  });
  const anchors = metrics?.anchors || {
    eyeLeft: { x: 0.41, y: 0.26 },
    eyeRight: { x: 0.59, y: 0.26 },
    cheekLeft: { x: 0.34, y: 0.36 },
    cheekRight: { x: 0.66, y: 0.36 },
    pawLeft: { x: 0.16, y: 0.68 },
    pawRight: { x: 0.84, y: 0.66 }
  };

  const eyeR = mapPt(anchors.eyeRight);
  const eyeL = mapPt(anchors.eyeLeft);
  const pawL = mapPt(anchors.pawLeft);
  const pawR = mapPt(anchors.pawRight);
  const cheekR = mapPt(anchors.cheekRight);

  ctx.save();
  roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
  ctx.clip();
  ctx.globalAlpha = alpha;

  if (fxId === 'clawSlash') {
    // 爪部能量斩击弧光 + 霸气战意眼芒！
    const slashCol = energy.id === 'swift' ? '#22e5a8' : (energy.id === 'brawl' ? '#d946ef' : '#ff3b6b');
    drawClawSlashMarks(ctx, pawL.x - 4, pawL.y - 2, -0.52, 0.95, slashCol);
    drawClawSlashMarks(ctx, pawR.x + 4, pawR.y - 6, 0.48, 0.92, '#ffd84a');
    drawEyeLensFlare(ctx, eyeR.x, eyeR.y, 13, '#ffe066');
    // Flying impact sparks
    ctx.fillStyle = '#ffffff';
    [[pawL.x - 22, pawL.y - 20, 4], [pawR.x + 18, pawR.y - 24, 5], [pawR.x + 26, pawR.y + 12, 3.5]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, sx, sy, sr, 0.22);
    });
  } else if (fxId === 'flameClaws') {
    // 喷火龙 ex 风格：烈焰爪焰 + 火星飞溅跨界！
    drawFlamePlume(ctx, pawL.x - 2, pawL.y + 8, -0.42, 0.95);
    drawFlamePlume(ctx, pawR.x + 4, pawR.y + 4, 0.46, 1.05);
    drawEyeLensFlare(ctx, eyeR.x, eyeR.y, 11, '#ff9f1c');
    // Hot embers crossing lower body
    const embers = [
      [0.14, 0.56, 2.8], [0.24, 0.64, 2.2], [0.78, 0.58, 3.0],
      [0.86, 0.48, 2.0], [0.58, 0.68, 2.4], [0.38, 0.72, 1.9]
    ];
    embers.forEach(([ex, ey, er]) => {
      ctx.fillStyle = '#fde047';
      ctx.shadowColor = '#ff5400';
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(plate.x + plate.w * ex, plate.y + plate.h * ey, er, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (fxId === 'auraRibbons') {
    // 前景半圈波导能量丝带：从左下方横扫宠物身前跃向右上，营造立体缠绕感
    const g = ctx.createLinearGradient(plate.x, subjectBox.y + subjectBox.h, plate.x + plate.w, subjectBox.y);
    g.addColorStop(0, '#ec4899');
    g.addColorStop(0.45, '#fde047');
    g.addColorStop(1, '#22d3ee');
    ctx.strokeStyle = g;
    ctx.lineWidth = layout === 'fullArt' ? 9.5 : 7.5;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#ec4899';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(plate.x - 8, subjectBox.y + subjectBox.h * 0.88);
    ctx.bezierCurveTo(
      subjectBox.x + subjectBox.w * 0.25, subjectBox.y + subjectBox.h * 1.04,
      subjectBox.x + subjectBox.w * 0.82, subjectBox.y + subjectBox.h * 0.74,
      plate.x + plate.w + 10, subjectBox.y + subjectBox.h * 0.46
    );
    ctx.stroke();

    // Inner bright core ribbon
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Scattered micro glitter along the ribbon
    ctx.fillStyle = '#ffffff';
    [[0.18, 0.56, 5], [0.76, 0.50, 6], [0.88, 0.42, 4.5]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, plate.x + plate.w * sx, plate.y + plate.h * sy, sr, 0.22);
    });
  } else if (fxId === 'partyConfetti') {
    // 30周年皮卡丘 ex 风格：电光腮红星芒 + 缤纷立体彩纸飘落前景！
    drawEyeLensFlare(ctx, cheekR.x + 4, cheekR.y, 12, '#ff4d8d');
    const pieces = [
      [0.10, 0.26, 0.4, '#ff4d8d', 10, 5], [0.88, 0.20, -0.6, '#38bdf8', 11, 5.5],
      [0.14, 0.54, 0.8, '#fde047', 12, 6], [0.86, 0.56, -0.4, '#4ade80', 11, 5.5],
      [0.24, 0.64, -0.7, '#c084fc', 9, 4.5], [0.74, 0.62, 0.5, '#fb923c', 10, 5],
      [0.08, 0.78, 0.3, '#f43f5e', 9, 4.5], [0.92, 0.74, -0.5, '#38bdf8', 10, 5]
    ];
    pieces.forEach(([px, py, rot, col, pw, ph]) => {
      ctx.save();
      ctx.translate(plate.x + plate.w * px, plate.y + plate.h * py);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.shadowColor = 'rgba(0,0,0,0.22)';
      ctx.shadowBlur = 4;
      ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
      ctx.restore();
    });
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    drawFourPointStar(ctx, pawL.x - 8, pawL.y, 6.5, 0.24);
    drawFourPointStar(ctx, pawR.x + 8, pawR.y - 10, 7.5, 0.24);
  } else if (fxId === 'eyeGlintAura') {
    // 霸气眼芒闪星（精准锚定眼神）
    const glintCol = energy.id === 'dark' ? '#c084fc' : (energy.id === 'swift' ? '#4df0a4' : '#5be9ff');
    drawEyeLensFlare(ctx, eyeL.x, eyeL.y, 11, glintCol);
    drawEyeLensFlare(ctx, eyeR.x, eyeR.y, 17, glintCol);
  } else if (fxId === 'retroStarburst') {
    // 复古星爆放射箔 + 前景星尘
    ctx.fillStyle = '#fef08a';
    [[0.12, 0.24, 6.5], [0.88, 0.28, 7.5], [0.16, 0.58, 5.5], [0.84, 0.56, 6.0], [0.76, 0.72, 5.0]].forEach(([sx, sy, sr]) => {
      drawFourPointStar(ctx, plate.x + plate.w * sx, plate.y + plate.h * sy, sr, 0.24);
    });
  } else if (layout !== 'classicFrame') {
    // 半面破框 / 全幅满画下，为原有闪电/疾风/星轨等特效补充前景穿插闪光，增强主体融合度
    ctx.fillStyle = '#ffffff';
    drawFourPointStar(ctx, pawL.x - 6, pawL.y - 4, 6, 0.24);
    drawFourPointStar(ctx, pawR.x + 6, pawR.y - 8, 7, 0.24);
    if (fxId === 'lightningSurge') {
      drawLightningBolt(ctx, pawR.x - 6, pawR.y, plate.x + plate.w - 8, pawR.y + 18, 7, true, '#ffe04a');
      drawLightningBolt(ctx, pawL.x + 6, pawL.y, plate.x + 8, pawL.y + 14, 7, false, '#ffe04a');
    }
  }

  ctx.restore();
}

export function renderCardFrontToCanvas(canvas, card, cutoutImg, scale = 2, options = {}) {
  if (!canvas) return;
  const layer = options?.layer || 'all';
  // 铁律 #10：分版式层级规则
  // - 全幅满画 (fullArt)：卡底 -> 宠物主体与前景特效（可大幅放大） -> 下半区压底与全部文字/胶囊 -> 顶栏 Header（文字/按钮盖住宠物）
  // - 经典有框 / 半面破窗：卡底与画窗 -> 下半区 UI -> 宠物主体与前景特效（自然破窗覆盖画窗框与 No.xxx） -> 顶栏 Header（始终置顶）
  const drawBg = layer === 'all' || layer === 'bg' || layer === 'bgWithLowerUi';
  const drawLowerUi = layer === 'all' || layer === 'bgWithLowerUi' || layer === 'ui';
  const drawSubject = layer === 'all' || layer === 'subject';
  const drawHeader = layer === 'all' || layer === 'header' || layer === 'ui';
  const W = CARD_LOGICAL_W;
  const H = CARD_LOGICAL_H;

  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(canvas.width * (CARD_MM_H / CARD_MM_W));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, W, H);

  const sharpCutout = getEnhancedCutoutSource(cutoutImg) || cutoutImg;
  const energy = getEnergyConfig(card.energyType);
  const metrics = cutoutImg ? analyzeCutoutMoodMetrics(cutoutImg) : null;
  const layout = resolveEffectiveLayout(card, cutoutImg); // 'classicFrame' | 'halfBreakout' | 'fullArt'
  const isFullArt = layout === 'fullArt';
  const isClassic = layout === 'classicFrame';
  const frameShape = resolveEffectiveFrameShape(card, cutoutImg);
  const breakoutCfg = resolveBreakoutConfig(card);
  // 画窗内背景 (backgroundStyle) 与 整张卡底背景 (cardBodyBgStyle) 100% 独立，绝不联动！
  const bgId = resolveEffectiveBgId(card, cutoutImg);
  const windowBgPreset = BACKGROUND_PRESETS.find((b) => b.id === bgId) || null;
  const bodyBgId = card.cardBodyBgStyle || 'energy';
  const bodyBgPreset = bodyBgId !== 'energy' ? (BACKGROUND_PRESETS.find((b) => b.id === bodyBgId) || null) : null;
  // 全幅满画同样随场景明暗自适应（亮色晴空/樱花用深墨字+柔白底衬，深色夜空用亮白字+深邃底衬）
  const effectiveDarkBody = isFullArt
    ? (windowBgPreset ? !windowBgPreset.bright : true)
    : (bodyBgPreset ? !bodyBgPreset.bright : !energy.bright);
  const rawPanelStyle = card?.cardPanelStyle;
  const panelStyle = (rawPanelStyle && rawPanelStyle !== 'auto' && CARD_PANEL_STYLES.some((p) => p.id === rawPanelStyle))
    ? rawPanelStyle
    : (isFullArt && effectiveDarkBody ? 'glassDark' : 'tcgClassic');

  const borderId = resolveEffectiveBorderId(card);
  const border = BORDER_PRESETS.find((b) => b.id === borderId) || BORDER_PRESETS[1];
  const fxId = resolveEffectiveFXId(card, cutoutImg);
  const pCfg = resolvePersonalityConfig(card);
  const petTitle = resolvePetTitle(card);
  const badgeId = resolveEffectiveBadgeId(card);
  const foilIntensity = card.foilIntensity ?? 0.85;
  const rimTint = getRimTintForCard(bgId, energy);

  // 顶部标题文字色（始终随整张卡底背景明暗保持高对比）
  const headerLightText = effectiveDarkBody;
  const headerInk = headerLightText ? '#ffffff' : '#14171c';
  const headerSubInk = headerLightText ? 'rgba(240, 246, 255, 0.88)' : 'rgba(20, 24, 30, 0.78)';

  // 下半区自由搭配面板主题（除极简透明外，性格/爱好三栏与 ex 档案始终保持高质感 3D 金属银！）
  const panelTheme = (() => {
    switch (panelStyle) {
      case 'glassDark':
        return {
          useLight: true,
          ink: '#ffffff',
          subInk: 'rgba(238, 245, 255, 0.90)',
          abilityBg: '#e11d48',
          abilityInk: '#ff4f5a',
          abilityStroke: 'rgba(10, 14, 24, 0.85)',
          divider: 'rgba(255, 255, 255, 0.20)',
          panelBg: isFullArt ? null : 'rgba(10, 16, 30, 0.56)',
          panelStroke: isFullArt ? null : 'rgba(255, 255, 255, 0.16)',
          barBg: 'metallic',
          barStroke: 'rgba(20, 26, 38, 0.45)',
          barInk: '#141820',
          flavBg: 'metallic',
          flavStroke: 'rgba(24, 30, 44, 0.52)',
          shadow: true
        };
      case 'glassLight':
        return {
          useLight: false,
          ink: '#151922',
          subInk: 'rgba(24, 28, 38, 0.84)',
          abilityBg: '#dc2626',
          abilityInk: '#d91926',
          abilityStroke: 'rgba(255, 255, 255, 0.92)',
          divider: 'rgba(20, 24, 34, 0.16)',
          panelBg: 'rgba(255, 251, 244, 0.78)',
          panelStroke: 'rgba(255, 255, 255, 0.85)',
          barBg: 'metallic',
          barStroke: 'rgba(40, 46, 58, 0.42)',
          barInk: '#141820',
          flavBg: 'metallic',
          flavStroke: 'rgba(40, 46, 58, 0.48)',
          shadow: false
        };
      case 'neonCyber':
        return {
          useLight: true,
          ink: '#eefaff',
          subInk: 'rgba(206, 242, 255, 0.90)',
          abilityBg: '#db2777',
          abilityInk: '#67e8f9',
          abilityStroke: 'rgba(8, 16, 40, 0.88)',
          divider: 'rgba(56, 189, 248, 0.36)',
          panelBg: 'rgba(10, 16, 42, 0.68)',
          panelStroke: 'rgba(56, 189, 248, 0.65)',
          barBg: 'metallic',
          barStroke: 'rgba(56, 189, 248, 0.55)',
          barInk: '#141820',
          flavBg: 'metallic',
          flavStroke: 'rgba(56, 189, 248, 0.55)',
          shadow: true
        };
      case 'goldRoyal':
        return {
          useLight: true,
          ink: '#fff7dc',
          subInk: 'rgba(248, 232, 188, 0.90)',
          abilityBg: '#c2410c',
          abilityInk: '#fde047',
          abilityStroke: 'rgba(18, 14, 10, 0.88)',
          divider: 'rgba(234, 179, 8, 0.38)',
          panelBg: 'rgba(16, 14, 22, 0.72)',
          panelStroke: 'rgba(234, 179, 8, 0.72)',
          barBg: 'metallic',
          barStroke: 'rgba(234, 179, 8, 0.65)',
          barInk: '#141820',
          flavBg: 'metallic',
          flavStroke: 'rgba(234, 179, 8, 0.62)',
          shadow: true
        };
      case 'minimalClear':
        return {
          useLight: headerLightText,
          ink: headerInk,
          subInk: headerSubInk,
          abilityBg: '#d91f2a',
          abilityInk: headerLightText ? '#ff525a' : '#d81924',
          abilityStroke: headerLightText ? 'rgba(12, 16, 26, 0.78)' : 'rgba(255, 255, 255, 0.88)',
          divider: headerLightText ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.14)',
          panelBg: null,
          panelStroke: null,
          barBg: headerLightText ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.42)',
          barStroke: headerLightText ? 'rgba(255,255,255,0.28)' : 'rgba(0,0,0,0.18)',
          barInk: headerInk,
          flavBg: 'rgba(0,0,0,0)',
          flavStroke: null,
          shadow: true
        };
      case 'tcgClassic':
      default:
        return {
          useLight: effectiveDarkBody,
          ink: effectiveDarkBody ? '#ffffff' : '#12151c',
          subInk: effectiveDarkBody ? 'rgba(242, 247, 255, 0.90)' : 'rgba(20, 24, 32, 0.82)',
          abilityBg: '#df1d28',
          abilityInk: effectiveDarkBody ? '#ff4646' : '#e01622',
          abilityStroke: effectiveDarkBody ? 'rgba(16, 10, 28, 0.78)' : 'rgba(255, 255, 255, 0.90)',
          divider: effectiveDarkBody ? 'rgba(255,255,255,0.20)' : 'rgba(0,0,0,0.15)',
          panelBg: null,
          panelStroke: null,
          barBg: 'metallic',
          barStroke: 'rgba(24, 30, 42, 0.45)',
          barInk: '#141820',
          flavBg: 'metallic',
          flavStroke: 'rgba(24, 30, 42, 0.50)',
          shadow: effectiveDarkBody
        };
    }
  })();

  // Master rounded clip (clean edges, zero outer bleed)
  ctx.save();
  roundPath(ctx, 0, 0, W, H, CARD_OUTER_RADIUS);
  ctx.clip();

  // 2. Inner card plate（7px 纤细边宽，精确同心内圆角 r = 19.5 - 7 = 12.5）
  const plate = { x: 7, y: 7, w: W - 14, h: H - 14, r: CARD_OUTER_RADIUS - 7 };
  // 半面破窗直接放大「破窗画窗本身」，并固定为下方银色编号胶囊条与底部档案留白预留黄金比例
  const artRect = isFullArt
    ? { x: plate.x, y: plate.y, w: plate.w, h: plate.h }
    : (isClassic
      ? { x: 15, y: 44, w: 296, h: 164 }
      : { x: breakoutCfg.winX || 13, y: breakoutCfg.winY || 41, w: breakoutCfg.winW || 300, h: breakoutCfg.winH || 204 });

  if (drawBg) {
  // 1. 精致纤细高质感金属外框（7px 等宽 + 100% 数学同心圆角，彻底告别粗黑缝与切边感）
  ctx.fillStyle = makeLinearGrad(ctx, 0, 0, W, H, border.grad);
  ctx.fillRect(0, 0, W, H);

  const rimGloss = ctx.createLinearGradient(0, 0, W, H * 0.78);
  rimGloss.addColorStop(0, 'rgba(255,255,255,0.42)');
  rimGloss.addColorStop(0.45, 'rgba(255,255,255,0.03)');
  rimGloss.addColorStop(1, 'rgba(0,0,0,0.26)');
  ctx.fillStyle = rimGloss;
  ctx.fillRect(0, 0, W, H);

  drawBorderMaterialOverlay(ctx, border, W, H, foilIntensity);

  // 外沿高光倒角细线（精确同心）
  roundPath(ctx, 0.8, 0.8, W - 1.6, H - 1.6, CARD_OUTER_RADIUS - 0.8);
  ctx.strokeStyle = makeLinearGrad(ctx, 0, 0, W, H, ['rgba(255,255,255,0.88)', 'rgba(255,255,255,0.28)', 'rgba(0,0,0,0.34)']);
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 黑金/古铜专属精细内金线（精确同心 r = 19.5 - 2.6 = 16.9）
  if (border.innerGold) {
    roundPath(ctx, 2.6, 2.6, W - 5.2, H - 5.2, CARD_OUTER_RADIUS - 2.6);
    ctx.strokeStyle = makeLinearGrad(ctx, 0, 0, W, H, ['rgba(255, 224, 118, 0.86)', 'rgba(196, 146, 48, 0.56)']);
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }

  ctx.save();
  roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
  ctx.clip();

  if (isFullArt) {
    // ── 全幅满画版：整卡满铺背景 + 全息箔纹 ──
    drawBackgroundStage(ctx, bgId, plate, energy, { radius: plate.r, isBack: true });
    const adaptive = resolveAdaptiveFX(card);
    drawFXOverlay(ctx, fxId, adaptive.zone, foilIntensity * 0.88, plate, energy);
    drawFoilMicroTexture(ctx, plate, foilIntensity * 1.05);
  } else if (bodyBgPreset) {
    // ── 独立卡底背景（仅由 cardBodyBgStyle 控制，绝不和框内背景联动）──
    drawBackgroundStage(ctx, bodyBgPreset.id, plate, energy, { radius: plate.r, isBack: true });
    drawFoilMicroTexture(ctx, plate, foilIntensity * 0.65);
    if (border.innerGold) {
      roundPath(ctx, plate.x + 2.5, plate.y + 2.5, plate.w - 5, plate.h - 5, plate.r - 2);
      ctx.strokeStyle = 'rgba(232, 190, 74, 0.72)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }
  } else {
    // ── 默认属性卡底 + 经典宝可梦斜菱格暗纹 + 复古星爆放射箔 ──
    ctx.fillStyle = makeLinearGrad(ctx, plate.x, plate.y, plate.x + plate.w * 0.4, plate.y + plate.h, energy.base);
    ctx.fillRect(plate.x, plate.y, plate.w, plate.h);

    ctx.save();
    ctx.strokeStyle = energy.bright ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)';
    ctx.lineWidth = 0.6;
    const step = 14;
    for (let d = -plate.h; d < plate.w + plate.h; d += step) {
      ctx.beginPath();
      ctx.moveTo(plate.x + d, plate.y);
      ctx.lineTo(plate.x + d - plate.h * 0.48, plate.y + plate.h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(plate.x + d, plate.y);
      ctx.lineTo(plate.x + d + plate.h * 0.48, plate.y + plate.h);
      ctx.stroke();
    }
    ctx.restore();

    const cardLight = ctx.createRadialGradient(W * 0.5, H * 0.34, 16, W * 0.5, H * 0.5, W * 0.85);
    cardLight.addColorStop(0, energy.bright ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.10)');
    cardLight.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = cardLight;
    ctx.fillRect(plate.x, plate.y, plate.w, plate.h);

    if (isClassic || fxId === 'retroStarburst' || border.glitter) {
      drawCardBodyRetroFoil(ctx, plate, energy, foilIntensity);
    }

  }
  ctx.restore();

  // 内外卡面超精细双层金属分隔线（仅 0.9px 暗槽 + 0.9px 亮沿，内外色彩分隔极其干脆且毫不占宽！）
  ctx.save();
  roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
  ctx.strokeStyle = 'rgba(8, 12, 20, 0.52)';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  roundPath(ctx, plate.x + 0.9, plate.y + 0.9, plate.w - 1.8, plate.h - 1.8, Math.max(4, plate.r - 0.9));
  ctx.strokeStyle = border.innerGold
    ? 'rgba(248, 214, 108, 0.68)'
    : (effectiveDarkBody ? 'rgba(255, 255, 255, 0.34)' : 'rgba(255, 255, 255, 0.62)');
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.restore();
  } // end drawBg (Z0-Z1)

  // Compute subject bounding box upfront so back-aura & foreground VFX align with the pet's exact coordinates!
  const hasFrontCutout = sharpCutout && (sharpCutout.naturalWidth || sharpCutout.width) > 0 && (sharpCutout.naturalHeight || sharpCutout.height) > 0;
  let subjectBox = { x: artRect.x + 40, y: artRect.y + 10, w: artRect.w - 80, h: artRect.h - 20 };
  if (hasFrontCutout) {
    const iw = sharpCutout.naturalWidth || sharpCutout.width;
    const ih = sharpCutout.naturalHeight || sharpCutout.height;
    const userScale = Math.max(0.55, Math.min(2.1, Number(card.subjectScale || 1)));
    let baseW, baseH, dx, dy;

    if (isFullArt) {
      // 对齐 iOS 全幅满画黄金构图：萌宠自然站立于 No.xxx 上方展示区，缩放放大时平滑延展至文字背后
      const targetW = plate.w * 0.94;
      const targetH = 206;
      const fit = Math.min(targetW / iw, targetH / ih);
      baseW = iw * fit * 1.04;
      baseH = ih * fit * 1.04;
      const drawW = baseW * userScale;
      const drawH = baseH * userScale;
      const ox = Number(card.subjectOffsetX || 0) * plate.w;
      const oy = Number(card.subjectOffsetY || 0) * plate.h;
      dx = plate.x + (plate.w - drawW) * 0.5 + ox;
      dy = plate.y + 40 + (targetH - drawH) * 0.88 + oy;
      subjectBox = { x: dx, y: dy, w: drawW, h: drawH };
    } else if (isClassic) {
      // 经典有框版：舒适收纳于画框内部
      const fit = Math.min((artRect.w * 0.88) / iw, (artRect.h * 0.90) / ih);
      const drawW = iw * fit * userScale;
      const drawH = ih * fit * userScale;
      const ox = Number(card.subjectOffsetX || 0) * artRect.w;
      const oy = Number(card.subjectOffsetY || 0) * artRect.h;
      dx = artRect.x + (artRect.w - drawW) * 0.5 + ox;
      dy = artRect.y + artRect.h - drawH - 2 + oy;
      subjectBox = { x: dx, y: dy, w: drawW, h: drawH };
    } else {
      // 半面破窗版：画窗本身大幅放大，宠物保持自然舒展比例（仅轻度跃出画窗边缘）
      const pScale = breakoutCfg.petScale || 1.12;
      const bPopY = breakoutCfg.popY || 10;
      const fit = Math.min((artRect.w * 0.90) / iw, (artRect.h * 0.92) / ih);
      baseW = iw * fit * pScale;
      baseH = ih * fit * pScale;
      const maxW = plate.w * 0.96;
      if (baseW > maxW) {
        const k = maxW / baseW;
        baseW *= k;
        baseH *= k;
      }
      const drawW = baseW * userScale;
      const drawH = baseH * userScale;
      const ox = Number(card.subjectOffsetX || 0) * artRect.w;
      const oy = Number(card.subjectOffsetY || 0) * artRect.h;
      dx = artRect.x + (artRect.w - drawW) * 0.5 + ox;
      dy = artRect.y + artRect.h - drawH + bPopY + oy;
      subjectBox = { x: dx, y: dy, w: drawW, h: drawH };
    }
  }

  // 3. Artwork Window Frame & Stage Background (Z2 — 宠物主体移至下半区 UI 之后绘制，确保宠物层级高于其余元素)
  if (!isFullArt) {
    if (drawBg) {
      // 三层立体金属画窗框（外暗槽 + 金属拉丝框体 + 内高光沿；禁止在渐变填充上叠 shadowBlur 以杜绝 iOS Safari 矩形灰底 Bug）
      ctx.save();
      ctx.translate(0, 1.4);
      traceFrameShapePath(ctx, artRect, frameShape, 2.8);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fill();
      ctx.restore();

      ctx.save();
      traceFrameShapePath(ctx, artRect, frameShape, 2.6);
      ctx.fillStyle = makeLinearGrad(ctx, artRect.x, artRect.y, artRect.x + artRect.w, artRect.y + artRect.h, border.grad);
      ctx.fill();
      ctx.restore();

      ctx.save();
      traceFrameShapePath(ctx, artRect, frameShape, 2.6);
      ctx.strokeStyle = 'rgba(10, 14, 24, 0.62)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.restore();

      // Clipped interior of the chosen frame shape (roundedRect / arch / ellipse / diagonal / wave)
      ctx.save();
      traceFrameShapePath(ctx, artRect, frameShape, 0);
      ctx.clip();

      drawBackgroundStage(ctx, bgId, artRect, energy, { radius: frameShape === 'roundedRect' ? 8 : 0 });
      const adaptive = resolveAdaptiveFX(card);
      drawFXOverlay(ctx, fxId, adaptive.zone, foilIntensity, artRect, energy);
      drawFoilMicroTexture(ctx, artRect, foilIntensity);
      drawBackActionAura(ctx, fxId, artRect, subjectBox, energy, foilIntensity);
      ctx.restore();

      // 内沿暗槽 + 亮金属反光线，让画窗内外色彩分隔得一清二楚
      ctx.save();
      traceFrameShapePath(ctx, artRect, frameShape, 0.3);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      traceFrameShapePath(ctx, artRect, frameShape, -0.5);
      ctx.strokeStyle = border.innerGold ? 'rgba(255, 226, 128, 0.88)' : 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 1.05;
      ctx.stroke();
      ctx.restore();
    }
  } else {
    if (drawBg) {
      drawBackActionAura(ctx, fxId, plate, subjectBox, energy, foilIntensity);
    }
    // 全幅满画：先绘制宠物主体与前景特效，再在其上叠加压底与全部文字/胶囊，防止放大宠物遮挡按钮与文案
    if (drawSubject) {
      if (hasFrontCutout) {
        drawRimLitSubject(ctx, sharpCutout, subjectBox.x, subjectBox.y, subjectBox.w, subjectBox.h, rimTint, {
          softBottomFade: true,
          rimStrength: 0.85,
          clipRect: plate
        });
        drawForegroundSubjectFX(ctx, fxId, plate, subjectBox, metrics, energy, foilIntensity, layout);
      } else {
        ctx.save();
        drawBadgeVector(ctx, 'paw', plate.x + plate.w * 0.5, plate.y + 135, 40, 'rgba(255,255,255,0.62)');
        ctx.restore();
      }
    }
    if (drawLowerUi) {
      ctx.save();
      roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
      ctx.clip();
      if (panelStyle === 'glassDark' || panelStyle === 'minimalClear' || panelStyle === 'tcgClassic') {
        const veil = ctx.createLinearGradient(0, 232, 0, H - 10);
        if (effectiveDarkBody) {
          veil.addColorStop(0, 'rgba(6, 12, 24, 0)');
          veil.addColorStop(0.24, panelStyle === 'minimalClear' ? 'rgba(8, 14, 28, 0.28)' : 'rgba(8, 14, 28, 0.56)');
          veil.addColorStop(0.62, panelStyle === 'minimalClear' ? 'rgba(6, 11, 24, 0.46)' : 'rgba(6, 11, 24, 0.72)');
          veil.addColorStop(1, panelStyle === 'minimalClear' ? 'rgba(4, 8, 18, 0.64)' : 'rgba(4, 8, 18, 0.84)');
        } else {
          veil.addColorStop(0, 'rgba(255, 255, 255, 0)');
          veil.addColorStop(0.24, panelStyle === 'minimalClear' ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.38)');
          veil.addColorStop(0.65, panelStyle === 'minimalClear' ? 'rgba(255, 255, 255, 0.32)' : 'rgba(255, 255, 255, 0.52)');
          veil.addColorStop(1, panelStyle === 'minimalClear' ? 'rgba(255, 255, 255, 0.44)' : 'rgba(255, 255, 255, 0.64)');
        }
        ctx.fillStyle = veil;
        ctx.fillRect(plate.x, 232, plate.w, H - 242);
      }
      ctx.restore();
    }
  }

  // 4. 下半区 UI（No.xxx 银色胶囊、特性、招式、三栏档案条、ex 档案胶囊、底栏版权）
  if (drawLowerUi) {
  // 5. 固定常驻「No.001 品种 体态·体重 【花色】」拟物金属银圆柱胶囊条（所有版式都固定保留！）
  const ribY = isFullArt
    ? 250
    : Math.min(266, artRect.y + artRect.h + 4);
  const ribX = 16;
  const ribW = W - 32;
  const ribH = 16.5;
  ctx.save();
  roundPath(ctx, ribX, ribY + 1.2, ribW, ribH, ribH * 0.5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fill();
  roundPath(ctx, ribX, ribY, ribW, ribH, ribH * 0.5);
  ctx.fillStyle = makeLinearGrad(ctx, ribX, ribY, ribX, ribY + ribH, ['#ffffff', '#dfe5ef', '#bcc6d6', '#e3e9f2']);
  ctx.fill();
  ctx.strokeStyle = 'rgba(18, 24, 36, 0.48)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  roundPath(ctx, ribX + 0.8, ribY + 0.8, ribW - 1.6, ribH - 1.6, (ribH - 1.6) * 0.5);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  const shortNo = String(card.serialNumber || '001').split('/')[0].replace(/[^0-9A-Za-z]/g, '') || '001';
  const bodyLen = card.bodyLength || (card.species === 'dog' ? '48cm' : '36cm');
  const bodyWt = card.bodyWeight || (card.species === 'dog' ? '12.5kg' : '4.8kg');
  const leftSpec = `No.${shortNo}  ${card.breedName || '中华田园猫'}  ${bodyLen} · ${bodyWt}${card.tnrClipped ? ' · TNR' : ''}`;
  const coatTag = `【${(card.coatPattern || '全息珍藏').slice(0, 6)}】`;

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#141820';
  ctx.font = `800 7.3px ${FONT_STACK}`;
  ctx.fillText(leftSpec.slice(0, 28), ribX + 9, ribY + ribH * 0.5 + 0.5);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#9e4708';
  ctx.font = `900 7.4px ${FONT_STACK}`;
  ctx.fillText(coatTag, ribX + ribW - 8, ribY + ribH * 0.5 + 0.5);
  ctx.restore();

  // 5b. 下半区面板底衬（若用户主动选了玻璃/赛博/黑金，严格满宽贴合内卡边 plate.x..plate.x+plate.w，彻底零左右宽缝隙！）
  const skillTopY = ribY + ribH + 7;
  if (panelTheme.panelBg) {
    const pTop = skillTopY - 5;
    const pH = plate.y + plate.h - pTop;
    ctx.save();
    roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
    ctx.clip();
    ctx.fillStyle = panelTheme.panelBg;
    ctx.fillRect(plate.x, pTop, plate.w, pH);
    if (panelTheme.panelStroke) {
      ctx.strokeStyle = panelTheme.panelStroke;
      ctx.lineWidth = panelStyle === 'neonCyber' || panelStyle === 'goldRoyal' ? 1.2 : 0.8;
      ctx.beginPath();
      ctx.moveTo(plate.x, pTop + 0.5);
      ctx.lineTo(plate.x + plate.w, pTop + 0.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 6. 特性（统一展示 9 大标准性格 + 完整表现说明）& 互动栏（左侧去球、右侧以 1~5 枚专属性格图标代表数值星级）
  let cursorY = skillTopY;
  const compactSkills = cursorY >= 274;
  const contentLeft = 15;
  const contentRight = W - 15;
  const contentW = contentRight - contentLeft;

  ctx.save();
  // 1:1 官方立体红药丸胶囊「特  性」
  ctx.save();
  roundPath(ctx, contentLeft, cursorY + 1.2, 44, 15.5, 7.8);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.fill();
  roundPath(ctx, contentLeft, cursorY, 44, 15.5, 7.8);
  ctx.fillStyle = makeLinearGrad(ctx, contentLeft, cursorY, contentLeft, cursorY + 15.5, ['#f22630', '#c7111c', '#9c0a13']);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90, 6, 12, 0.72)';
  ctx.lineWidth = 0.75;
  ctx.stroke();
  roundPath(ctx, contentLeft + 0.8, cursorY + 0.8, 42.4, 13.9, 7.0);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.lineWidth = 0.65;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 8.4px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('特  性', contentLeft + 22, cursorY + 8.0);

  // 特性标题：统一显示 9 大标准性格名（如「高冷独立型」）
  ctx.save();
  ctx.font = `900 13.0px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = panelTheme.abilityStroke || 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 2.4;
  ctx.strokeText(pCfg.name, contentLeft + 51, cursorY + 8.0);
  ctx.fillStyle = panelTheme.abilityInk;
  ctx.fillText(pCfg.name, contentLeft + 51, cursorY + 8.0);
  ctx.restore();

  cursorY += 18.0;
  ctx.save();
  if (panelTheme.shadow) {
    ctx.shadowColor = 'rgba(0,0,0,0.62)';
    ctx.shadowBlur = 2.5;
  }
  ctx.fillStyle = panelTheme.subInk;
  ctx.font = `600 ${compactSkills ? 8.6 : 9.1}px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const abLineH = compactSkills ? 10.6 : 11.6;
  const abLines = wrapTextLines(ctx, pCfg.desc, contentW - 2, 2);
  abLines.forEach((line, i) => {
    ctx.fillText(line, contentLeft + 1, cursorY + i * abLineH);
  });
  ctx.restore();
  cursorY += Math.max(11, abLines.length * abLineH) + (compactSkills ? 4.0 : 5.5);

  // 柔和微分隔线
  ctx.strokeStyle = panelTheme.divider;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(contentLeft, cursorY);
  ctx.lineTo(contentRight, cursorY);
  ctx.stroke();

  const rawAttacks = Array.isArray(card.attacks) && card.attacks.length
    ? card.attacks.filter((a) => a && a.name)
    : [{
        name: card.attackName || '呼噜震击',
        damage: card.attackDamage ?? 120,
        description: card.attackDesc || ''
      }];
  const maxVisibleAttacks = (layout === 'halfBreakout' && (card.breakoutLevel || 'normal') === 'mega') ? 1 : 2;
  const visibleAttacks = rawAttacks.slice(0, maxVisibleAttacks);
  const isMultiAttack = visibleAttacks.length >= 2;

  cursorY += compactSkills ? 9.5 : (isMultiAttack ? 10.5 : 13);

  // 互动/技能行（左侧直接左对齐名称；右侧以 1~5 枚专属性格图标代表数值星级，绝不溢出底部档案条）
  visibleAttacks.forEach((atk) => {
    if (cursorY > 362) return;
    const rating = damageToIconRating(atk.damage);
    const iconR = isMultiAttack ? 5.6 : 6.2;
    const iconStep = isMultiAttack ? 13.0 : 14.4;
    const iconsTotalW = iconStep * 4 + iconR * 2;
    const iconsStartX = contentRight - iconsTotalW + iconR;

    for (let i = 0; i < 5; i += 1) {
      const filled = i < rating;
      const ix = iconsStartX + i * iconStep;
      const iy = cursorY + 0.5;
      ctx.save();
      if (filled) {
        ctx.beginPath();
        ctx.arc(ix, iy + 0.8, iconR, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
        ctx.fill();
        const ig = ctx.createRadialGradient(ix - 1.5, iy - 1.5, 0.8, ix, iy, iconR);
        ig.addColorStop(0, pCfg.colors[0]);
        ig.addColorStop(1, pCfg.colors[1]);
        ctx.beginPath();
        ctx.arc(ix, iy, iconR, 0, Math.PI * 2);
        ctx.fillStyle = ig;
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 0.6;
        ctx.stroke();
        drawBadgeVector(ctx, badgeId, ix, iy + 0.1, iconR * 0.66, '#ffffff');
      } else {
        ctx.beginPath();
        ctx.arc(ix, iy, iconR, 0, Math.PI * 2);
        ctx.fillStyle = panelTheme.useLight ? 'rgba(255,255,255,0.14)' : 'rgba(15,20,30,0.12)';
        ctx.fill();
        ctx.strokeStyle = panelTheme.useLight ? 'rgba(255,255,255,0.28)' : 'rgba(15,20,30,0.22)';
        ctx.lineWidth = 0.55;
        ctx.stroke();
        drawBadgeVector(ctx, badgeId, ix, iy + 0.1, iconR * 0.62, panelTheme.useLight ? 'rgba(255,255,255,0.34)' : 'rgba(15,20,30,0.28)');
      }
      ctx.restore();
    }

    ctx.save();
    ctx.shadowColor = panelTheme.useLight ? 'rgba(0,0,0,0.62)' : 'rgba(255,255,255,0.65)';
    ctx.shadowBlur = 2.5;
    ctx.shadowOffsetY = 0.6;
    const maxAtkW = Math.max(60, iconsStartX - iconR - 8 - contentLeft);
    let atkFont = isMultiAttack ? 12.6 : 13.6;
    ctx.font = `900 ${atkFont}px ${FONT_STACK}`;
    const atkName = atk.name || '呼噜震击';
    while (ctx.measureText(atkName).width > maxAtkW && atkFont > 9.8) {
      atkFont -= 0.5;
      ctx.font = `900 ${atkFont}px ${FONT_STACK}`;
    }
    ctx.fillStyle = panelTheme.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(atkName, contentLeft, cursorY + 0.5);
    ctx.restore();

    const atkDesc = String(atk.description || '').trim();
    if (atkDesc && cursorY + 16 <= 368) {
      ctx.save();
      if (panelTheme.shadow) {
        ctx.shadowColor = 'rgba(0,0,0,0.58)';
        ctx.shadowBlur = 2;
      }
      ctx.fillStyle = panelTheme.subInk;
      ctx.font = `600 8.4px ${FONT_STACK}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const dLines = wrapTextLines(ctx, atkDesc, contentW - 4, 1);
      if (dLines[0]) ctx.fillText(dLines[0], contentLeft + 1, cursorY + 8.5);
      ctx.restore();
      cursorY += isMultiAttack ? 24.5 : 27;
    } else {
      cursorY += isMultiAttack ? 18 : 20;
    }
  });
  ctx.restore();

  // 7. 经典宝可梦 TCG 倾斜梯形 3D 金属银 3 栏档案条（下沉至 y=374，与上方技能区形成清晰分区呼吸感！）
  const statY = 374;
  const statH = 19;
  const slant = 5.5;
  const barLeft = 13;
  const barRight = W - 13;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(barLeft + slant, statY);
  ctx.lineTo(barRight - slant, statY);
  ctx.lineTo(barRight, statY + statH);
  ctx.lineTo(barLeft, statY + statH);
  ctx.closePath();
  ctx.save();
  ctx.translate(0, 1.3);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = panelTheme.barBg === 'metallic'
    ? makeLinearGrad(ctx, barLeft, statY, barLeft, statY + statH, ['#ffffff', '#dce3ed', '#b8c3d4', '#e8edf5'])
    : panelTheme.barBg;
  ctx.fill();
  ctx.strokeStyle = panelTheme.barBg === 'metallic' ? 'rgba(20, 26, 38, 0.52)' : (panelTheme.barStroke || 'rgba(255,255,255,0.35)');
  ctx.lineWidth = 0.85;
  ctx.stroke();
  if (panelTheme.barBg === 'metallic') {
    ctx.beginPath();
    ctx.moveTo(barLeft + slant + 1, statY + 0.9);
    ctx.lineTo(barRight - slant - 1, statY + 0.9);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  const pLabel = petTitle.slice(0, 6);
  const hLabel = (card.hobbyTag || card.attackName || '晒太阳贴贴').slice(0, 7);
  const wtLabel = card.bodyWeight || (card.species === 'dog' ? '12.5kg' : '4.8kg');

  ctx.textBaseline = 'middle';
  ctx.font = `900 7.6px ${FONT_STACK}`;
  ctx.fillStyle = panelTheme.barInk;
  ctx.textAlign = 'left';
  ctx.fillText(`称号 ${pLabel}`, barLeft + 10, statY + statH * 0.5 + 0.5);
  ctx.textAlign = 'center';
  ctx.fillText(`爱好 ${hLabel}`, W * 0.51, statY + statH * 0.5 + 0.5);
  ctx.textAlign = 'right';
  ctx.fillText(`体态 ${wtLabel}`, barRight - 10, statY + statH * 0.5 + 0.5);

  // 立体双线斜刻痕分割（暗槽 + 亮高光）
  [W * 0.36, W * 0.70].forEach((vx) => {
    ctx.strokeStyle = panelTheme.barBg === 'metallic' ? 'rgba(24, 30, 42, 0.45)' : panelTheme.divider;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(vx + 2.5, statY + 2.5);
    ctx.lineTo(vx - 1.5, statY + statH - 2.5);
    ctx.stroke();
    if (panelTheme.barBg === 'metallic') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(vx + 3.4, statY + 2.5);
      ctx.lineTo(vx - 0.6, statY + statH - 2.5);
      ctx.stroke();
    }
  });
  ctx.restore();

  // 8. 右下角经典「ex 档案」黑梯形顶标 + 立体金属银圆角胶囊（紧凑贴合底区）
  const capX = 136;
  const capY = 403;
  const capW = W - capX - 13;
  const capH = 28;
  const useMetallicCap = panelTheme.flavBg === 'metallic' || panelTheme.barBg === 'metallic';
  ctx.save();
  roundPath(ctx, capX, capY + 1.3, capW, capH, capH * 0.5);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fill();
  roundPath(ctx, capX, capY, capW, capH, capH * 0.5);
  ctx.fillStyle = useMetallicCap
    ? makeLinearGrad(ctx, capX, capY, capX, capY + capH, ['#ffffff', '#dce3ed', '#bcc6d6', '#eaeff6'])
    : (panelTheme.flavBg && panelTheme.flavBg !== 'rgba(0,0,0,0)' ? panelTheme.flavBg : 'rgba(20, 26, 40, 0.72)');
  ctx.fill();
  ctx.strokeStyle = useMetallicCap ? 'rgba(20, 26, 38, 0.56)' : (panelTheme.flavStroke || 'rgba(255,255,255,0.34)');
  ctx.lineWidth = 0.9;
  ctx.stroke();
  if (useMetallicCap) {
    roundPath(ctx, capX + 0.9, capY + 0.9, capW - 1.8, capH - 1.8, (capH - 1.8) * 0.5);
    ctx.strokeStyle = 'rgba(255,255,255,0.90)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
  }

  const tabLabel = card.suffix ? `${card.suffix.trim()} 档案` : '萌宠档案';
  const tabW = 58;
  const tabH = 11.5;
  const tabX = capX + (capW - tabW) * 0.5;
  const tabY = capY - 6;
  ctx.beginPath();
  ctx.moveTo(tabX + 4, tabY);
  ctx.lineTo(tabX + tabW - 4, tabY);
  ctx.lineTo(tabX + tabW, tabY + tabH);
  ctx.lineTo(tabX, tabY + tabH);
  ctx.closePath();
  ctx.fillStyle = makeLinearGrad(ctx, tabX, tabY, tabX, tabY + tabH, ['#222733', '#090b10']);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.70)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 italic 7.1px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(tabLabel, tabX + tabW * 0.5, tabY + tabH * 0.5 + 0.4);

  ctx.fillStyle = useMetallicCap ? '#12161e' : panelTheme.ink;
  ctx.font = `800 7.3px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const flavLines = wrapTextLines(ctx, card.flavorText || '珍藏级全息萌宠闪卡 · 专属日常印记。', capW - 20, 2);
  if (flavLines.length === 1) {
    ctx.fillText(flavLines[0], capX + capW * 0.5, capY + capH * 0.5 + 2.2);
  } else {
    flavLines.forEach((line, i) => {
      ctx.fillText(line, capX + capW * 0.5, capY + 11.5 + i * 9.0);
    });
  }
  ctx.restore();

  // 9. 左下角收藏家标识（Illus. + [J] [CAT1 F] 编号 RR）+ 最底行定位与版权
  ctx.save();
  ctx.fillStyle = panelTheme.ink;
  ctx.textBaseline = 'middle';
  ctx.font = `italic 800 7.5px ${FONT_STACK}`;
  ctx.textAlign = 'left';
  ctx.fillText('Illus. 抓宠大作战', 15, 408);

  roundPath(ctx, 15, 417, 15.5, 12, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 0.5;
  ctx.stroke();
  ctx.fillStyle = '#11141c';
  ctx.font = `900 7.5px ${MONO_STACK}`;
  ctx.textAlign = 'center';
  ctx.fillText('J', 22.75, 423.2);

  roundPath(ctx, 33.5, 417, 30, 12, 6);
  ctx.fillStyle = panelTheme.useLight ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.48)';
  ctx.fill();
  ctx.fillStyle = panelTheme.ink;
  ctx.font = `800 6.4px ${MONO_STACK}`;
  ctx.fillText('CAT1 F', 48.5, 423.2);

  const cleanSerial = String(card.serialNumber || '001/165').trim().split(/\s+/)[0].replace(/[◆★☆👑]+/g, '') || '001/165';
  ctx.textAlign = 'left';
  ctx.fillStyle = panelTheme.ink;
  ctx.font = `800 7.2px ${MONO_STACK}`;
  ctx.fillText(cleanSerial, 66.5, 423.2);
  const serW = ctx.measureText(cleanSerial).width;
  const suffixUpper = String(card.suffix || '').toUpperCase();
  const hpValNum = Number(card.hp || 0);
  const hasTwoAttacks = visibleAttacks.length >= 2;
  const rarityCode = suffixUpper === 'VSTAR'
    ? 'SAR'
    : ((suffixUpper.includes('EX') || hpValNum >= 200) ? 'RR' : ((card.abilityName && hasTwoAttacks) ? '◆◆◆' : (hpValNum >= 140 ? '◆◆' : '◆')));
  ctx.fillStyle = '#ffd447';
  ctx.font = `900 7.5px ${MONO_STACK}`;
  ctx.fillText(rarityCode, 66.5 + serW + 3, 423.2);

  ctx.fillStyle = panelTheme.subInk;
  ctx.font = `700 6.5px ${FONT_STACK}`;
  const locText = card.locationEnabled
    ? `📍 ${sanitizeStreetLocation(card.locationName).slice(0, 14)}`
    : '🛡️ 街区隐私保护';
  ctx.fillText(locText, 15, 440.5);

  ctx.textAlign = 'right';
  ctx.font = `600 6.2px ${MONO_STACK}`;
  ctx.fillText('©2026 CatchPet · 抓宠大作战', W - 15, 440.5);
  ctx.restore();

  } // end drawLowerUi

  // 10. Z3-Z4 宠物主体与前景特效（经典有框 / 半面破窗在此绘制，压在画窗框与 No.xxx 之上；全幅满画已在下半区 UI 之前绘制）
  if (!isFullArt && drawSubject) {
    if (hasFrontCutout) {
      drawRimLitSubject(ctx, sharpCutout, subjectBox.x, subjectBox.y, subjectBox.w, subjectBox.h, rimTint, {
        softBottomFade: !isClassic,
        rimStrength: isClassic ? 0.68 : 0.82,
        clipRect: plate
      });
      drawForegroundSubjectFX(ctx, fxId, plate, subjectBox, metrics, energy, isClassic ? foilIntensity * 0.85 : foilIntensity, layout);
    } else {
      ctx.save();
      drawBadgeVector(ctx, 'paw', artRect.x + artRect.w * 0.5, artRect.y + artRect.h * 0.45, 36, 'rgba(255,255,255,0.62)');
      ctx.restore();
    }
  }

  // 11. 顶栏 Header（唯一位于宠物之上的层级：金属银梯形阶级标 + 宠物名称 + 立体青绿 ex + HP + 水晶能量球）
  if (drawHeader) {
    if (isFullArt && effectiveDarkBody) {
      ctx.save();
      roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
      ctx.clip();
      const topScrim = ctx.createLinearGradient(0, plate.y, 0, 56);
      topScrim.addColorStop(0, 'rgba(6, 10, 22, 0.52)');
      topScrim.addColorStop(1, 'rgba(6, 10, 22, 0)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(plate.x, plate.y, plate.w, 46);
      ctx.restore();
    }
    // 左上角金属银梯形铭牌：展示专属趣味称号（如「大橘为重」「干饭粘人精」「脑洞永动机」）
    const stageText = petTitle.slice(0, 6);
    let stageFont = 8.0;
    ctx.font = `900 ${stageFont}px ${FONT_STACK}`;
    let stageW = Math.min(68, Math.max(46, ctx.measureText(stageText).width + 15));
    while (ctx.measureText(stageText).width > stageW - 11 && stageFont > 6.4) {
      stageFont -= 0.4;
      ctx.font = `900 ${stageFont}px ${FONT_STACK}`;
    }
    const stageX = 14;
    const stageY = 17;
    const stageH = 17.5;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(stageX, stageY + 3);
    ctx.quadraticCurveTo(stageX, stageY, stageX + 3.5, stageY);
    ctx.lineTo(stageX + stageW - 7, stageY);
    ctx.lineTo(stageX + stageW, stageY + stageH);
    ctx.lineTo(stageX + 3.5, stageY + stageH);
    ctx.quadraticCurveTo(stageX, stageY + stageH, stageX, stageY + stageH - 3);
    ctx.closePath();
    ctx.save();
    ctx.translate(0, 1.2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = makeLinearGrad(ctx, stageX, stageY, stageX + stageW, stageY + stageH, ['#ffffff', '#dce3ed', '#aeb8c7', '#eef2f8']);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20, 26, 38, 0.42)';
    ctx.lineWidth = 0.75;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 0.65;
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#12151c';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.fillText(stageText, stageX + (stageW - 4) * 0.5, stageY + stageH * 0.5 + 0.5);

    const orbX = 299;
    const orbY = 26;
    const orbR = 12;

    ctx.save();
    ctx.beginPath();
    ctx.arc(orbX, orbY + 1.2, orbR + 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fill();
    const orbG = ctx.createRadialGradient(orbX - 3.5, orbY - 3.5, 1.5, orbX, orbY, orbR);
    orbG.addColorStop(0, pCfg.colors[0]);
    orbG.addColorStop(1, pCfg.colors[1]);
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
    ctx.fillStyle = orbG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(15,20,30,0.42)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR - 0.7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.78)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(orbX - 3.2, orbY - 4.8, 5.4, 2.8, -0.45, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fill();

    drawBadgeVector(ctx, badgeId, orbX, orbY + 0.4, 8.2, '#ffffff');

    ctx.save();
    ctx.shadowColor = headerLightText ? 'rgba(0,0,0,0.68)' : 'rgba(255,255,255,0.82)';
    ctx.shadowBlur = 3;
    ctx.shadowOffsetY = 0.6;
    const hpVal = String(card.hp ?? 180);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = headerInk;
    ctx.font = `900 18.5px ${FONT_STACK}`;
    const hpNumW = ctx.measureText(hpVal).width;
    const hpNumX = orbX - orbR - 5;
    ctx.fillText(hpVal, hpNumX, 32.5);

    ctx.font = `italic 900 8.6px ${FONT_STACK}`;
    const hpLabelW = ctx.measureText('HP').width;
    ctx.fillStyle = headerSubInk;
    ctx.fillText('HP', hpNumX - hpNumW - 2.5, 32);

    const titleLeft = stageX + stageW + 6;
    const titleRight = hpNumX - hpNumW - hpLabelW - 7;
    const maxTitleW = Math.max(40, titleRight - titleLeft);
    const rawName = (card.customNickname && card.customNickname.trim()) || card.name || '神秘猫猫';
    const suffix = card.suffix ? card.suffix.trim() : '';

    let nameFontSize = 17.5;
    let suffixTextW = 0;
    let suffixReserveW = 0;
    if (suffix) {
      ctx.font = `italic 900 ${suffix.length > 2 ? 11.5 : 15.5}px ${FONT_STACK}`;
      suffixTextW = ctx.measureText(suffix).width;
      suffixReserveW = suffixTextW + 6;
    }
    ctx.font = `900 ${nameFontSize}px ${FONT_STACK}`;
    while (ctx.measureText(rawName).width + suffixReserveW > maxTitleW && nameFontSize > 11.0) {
      nameFontSize -= 0.5;
      ctx.font = `900 ${nameFontSize}px ${FONT_STACK}`;
    }

    let drawnName = rawName;
    while (drawnName.length > 1 && ctx.measureText(drawnName).width + suffixReserveW > maxTitleW) {
      drawnName = `${drawnName.slice(0, -2)}…`;
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = headerInk;
    ctx.fillText(drawnName, titleLeft, 32.5);
    const drawnNameWidth = ctx.measureText(drawnName).width;
    ctx.restore();

    if (suffix) {
      const sx = titleLeft + drawnNameWidth + 4.5;
      const sy = 32.5;
      const isVstar = suffix.toUpperCase() === 'VSTAR';
      ctx.save();
      ctx.font = `italic 900 ${isVstar ? 11.5 : 15.5}px ${FONT_STACK}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = 'rgba(10, 14, 22, 0.92)';
      ctx.lineWidth = 2.6;
      ctx.strokeText(suffix, sx, sy);
      ctx.fillStyle = makeLinearGrad(ctx, sx, sy - 12, sx + suffixTextW, sy, isVstar
        ? ['#fff5a0', '#ffbe2e', '#64e9ff']
        : ['#38e0ff', '#58f79b']);
      ctx.fillText(suffix, sx, sy);
      ctx.restore();
    }
  }

  ctx.restore();
}

export function renderCardBackToCanvas(canvas, card, cutoutImg = null, scale = 2, emblemImg = null, options = {}) {
  if (!canvas) return;
  if (typeof cutoutImg === 'number') {
    emblemImg = scale && typeof scale !== 'number' ? scale : null;
    scale = cutoutImg;
    cutoutImg = null;
  }

  const presentUpright = Boolean(options?.presentUpright);
  const backStyle = card.cardBackStyle || 'fullArtPet';
  const isLandscape = isLandscapeBackCard(card, cutoutImg);
  const drawUprightLandscape = isLandscape && presentUpright;

  const W = drawUprightLandscape ? CARD_LOGICAL_H : CARD_LOGICAL_W;
  const H = drawUprightLandscape ? CARD_LOGICAL_W : CARD_LOGICAL_H;

  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const energy = getEnergyConfig(card.energyType);
  const backBorderId = resolveEffectiveBorderId(card, { forBack: true });
  const border = BORDER_PRESETS.find((b) => b.id === backBorderId) || BORDER_PRESETS[1];
  const badgeId = resolveEffectiveBadgeId(card, { forBack: true });
  const backFXId = resolveEffectiveFXId(card, cutoutImg, { forBack: true });
  const backFoil = Number(card.backFoilIntensity ?? 1.0);
  const orbIcon = emblemImg || cachedBackEmblemImg;
  const generatedTimeStr = formatCardGeneratedTime(card.createdAt);

  ctx.save();
  roundPath(ctx, 0, 0, W, H, CARD_OUTER_RADIUS);
  ctx.clip();

  // Outer metallic rim (背面独立边框)
  const hasCustomBackBorder = card.backBorderStyle && card.backBorderStyle !== 'auto';
  ctx.fillStyle = makeLinearGrad(ctx, 0, 0, W, H, backStyle === 'fullArtPet'
    ? (hasCustomBackBorder ? border.grad : ['#fff3bd', '#e2bc5c', '#c39134', '#f7df94'])
    : border.grad);
  ctx.fillRect(0, 0, W, H);
  if (hasCustomBackBorder) {
    drawBorderMaterialOverlay(ctx, border, W, H, backFoil);
  }

  // 背面同样采用 7px 纤细金属框 + 100% 精确同心圆角（r = 19.5 - 7 = 12.5）
  roundPath(ctx, 0.8, 0.8, W - 1.6, H - 1.6, CARD_OUTER_RADIUS - 0.8);
  ctx.strokeStyle = makeLinearGrad(ctx, 0, 0, W, H, ['rgba(255,255,255,0.84)', 'rgba(255,255,255,0.24)', 'rgba(0,0,0,0.32)']);
  ctx.lineWidth = 1.3;
  ctx.stroke();

  if (hasCustomBackBorder && border.innerGold) {
    roundPath(ctx, 2.6, 2.6, W - 5.2, H - 5.2, CARD_OUTER_RADIUS - 2.6);
    ctx.strokeStyle = 'rgba(255, 224, 118, 0.82)';
    ctx.lineWidth = 1.0;
    ctx.stroke();
  }

  const plate = { x: 7, y: 7, w: W - 14, h: H - 14, r: CARD_OUTER_RADIUS - 7 };
  ctx.save();
  roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
  ctx.clip();

  // ── Variant 1 (Default): Vibrant Full-Art Holographic Pet Back (Portrait / Landscape) ──
  if (backStyle === 'fullArtPet') {
    const bgId = resolveEffectiveBgId(card, cutoutImg, { forBack: true });
    const bgPreset = BACKGROUND_PRESETS.find((b) => b.id === bgId) || BACKGROUND_PRESETS[1];
    const isBrightBg = Boolean(bgPreset.bright);

    ctx.save();
    if (isLandscape && !presentUpright) {
      ctx.translate(W * 0.5, H * 0.5);
      ctx.rotate(-Math.PI * 0.5);
      ctx.translate(-H * 0.5, -W * 0.5);
    }

    const BW = isLandscape ? CARD_LOGICAL_H : CARD_LOGICAL_W;
    const BH = isLandscape ? CARD_LOGICAL_W : CARD_LOGICAL_H;

    // 1. 背面独立炫彩背景
    drawBackgroundStage(ctx, bgId, { x: 0, y: 0, w: BW, h: BH }, energy, { radius: 0, isBack: true });

    // 2. 背面独立光效与箔纹
    drawFXOverlay(ctx, backFXId, 'centerApex', Math.min(0.85, backFoil * 0.72), { x: 0, y: 0, w: BW, h: BH }, energy);
    drawFoilMicroTexture(ctx, { x: 0, y: 0, w: BW, h: BH }, backFoil * 0.78);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sheenScale = (isBrightBg ? 0.95 : 0.42) * Math.min(1.3, Math.max(0.25, backFoil));
    const prism = ctx.createLinearGradient(0, 0, BW, BH);
    prism.addColorStop(0.00, `rgba(255, 224, 150, ${(0.18 * sheenScale).toFixed(3)})`);
    prism.addColorStop(0.28, `rgba(255, 130, 224, ${(0.24 * sheenScale).toFixed(3)})`);
    prism.addColorStop(0.54, `rgba(98, 232, 255, ${(0.28 * sheenScale).toFixed(3)})`);
    prism.addColorStop(0.80, `rgba(255, 236, 158, ${(0.22 * sheenScale).toFixed(3)})`);
    prism.addColorStop(1.00, `rgba(255, 178, 165, ${(0.18 * sheenScale).toFixed(3)})`);
    ctx.fillStyle = prism;
    ctx.fillRect(0, 0, BW, BH);
    ctx.restore();

    // 3. Edge vignette & filigree frame
    const vig = ctx.createRadialGradient(BW * 0.5, BH * 0.48, Math.min(BW, BH) * 0.24, BW * 0.5, BH * 0.5, Math.max(BW, BH) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, isBrightBg ? 'rgba(60,40,12,0.16)' : 'rgba(2,4,10,0.48)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, BW, BH);

    // 背面内沿超精细分隔线 + 同心礼框线（圆角精确贴合外框）
    roundPath(ctx, 7, 7, BW - 14, BH - 14, CARD_OUTER_RADIUS - 7);
    ctx.strokeStyle = 'rgba(8, 12, 20, 0.45)';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    roundPath(ctx, 12, 12, BW - 24, BH - 24, CARD_OUTER_RADIUS - 12);
    ctx.strokeStyle = isBrightBg ? 'rgba(255, 252, 228, 0.82)' : 'rgba(255, 240, 176, 0.58)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // 4. 背面独立平移/缩放的大画幅萌宠主体（应用智能超分锐化，杜绝背面模糊）
    const backOx = Math.max(-0.5, Math.min(0.5, Number(card.backSubjectOffsetX || 0)));
    const backOy = Math.max(-0.5, Math.min(0.5, Number(card.backSubjectOffsetY || 0)));
    const backSc = Math.max(0.6, Math.min(2.2, Number(card.backSubjectScale || 1)));
    const backSharpImg = getEnhancedCutoutSource(cutoutImg) || cutoutImg;
    const hasCutout = backSharpImg && (backSharpImg.naturalWidth || backSharpImg.width) > 0;
    if (hasCutout) {
      const iw = backSharpImg.naturalWidth || backSharpImg.width;
      const ih = backSharpImg.naturalHeight || backSharpImg.height;
      const availW = BW - 42;
      const availH = BH - (isLandscape ? 58 : 78);
      const fitScale = Math.min(availW / iw, availH / ih) * backSc;
      const dw = iw * fitScale;
      const dh = ih * fitScale;
      const dx = (BW - dw) * 0.5 + backOx * BW;
      const dy = (BH - dh) * 0.5 + (isLandscape ? 2 : -2) + backOy * BH;

      const auraR = Math.max(dw, dh) * 0.52;
      const auraCx = BW * 0.5 + backOx * BW * 0.5;
      const auraCy = BH * 0.47 + backOy * BH * 0.5;
      const aura = ctx.createRadialGradient(auraCx, auraCy, 10, auraCx, auraCy, auraR);
      aura.addColorStop(0, isBrightBg ? 'rgba(255, 255, 255, 0.70)' : 'rgba(220, 244, 255, 0.36)');
      aura.addColorStop(0.55, isBrightBg ? 'rgba(255, 244, 198, 0.24)' : 'rgba(130, 210, 255, 0.14)');
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(auraCx, auraCy, auraR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.shadowColor = isBrightBg ? 'rgba(54, 34, 8, 0.30)' : 'rgba(0, 0, 0, 0.56)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 6;
      ctx.drawImage(backSharpImg, dx, dy, dw, dh);
      ctx.restore();
    } else if (orbIcon && (orbIcon.naturalWidth || orbIcon.width)) {
      const r = 56;
      ctx.save();
      ctx.beginPath();
      ctx.arc(BW * 0.5, BH * 0.48, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(orbIcon, BW * 0.5 - r, BH * 0.48 - r, r * 2, r * 2);
      ctx.restore();
    }

    // 5. 顶底铭牌（自定义宠物名 + 生成卡片时间 + 街道级隐私定位，绝不显示 63×88mm）
    const primaryTextInk = isBrightBg ? 'rgba(32, 22, 8, 0.88)' : 'rgba(248, 250, 255, 0.94)';
    const secondaryTextInk = isBrightBg ? 'rgba(48, 32, 10, 0.74)' : 'rgba(218, 230, 252, 0.82)';

    ctx.save();
    ctx.shadowColor = isBrightBg ? 'rgba(255, 250, 232, 0.65)' : 'rgba(4, 8, 18, 0.65)';
    ctx.shadowBlur = 4;

    const leftStart = card.backBadgeIcon && card.backBadgeIcon !== 'auto' ? 38 : 24;
    if (card.backBadgeIcon && card.backBadgeIcon !== 'auto') {
      drawBadgeVector(ctx, badgeId, 28, 29, 7.5, isBrightBg ? '#9a6410' : '#ffd866');
    }
    ctx.fillStyle = primaryTextInk;
    ctx.font = `800 8.5px ${MONO_STACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`CATCHPET · ${getCardDisplayTitle(card)}`, leftStart, 29);

    ctx.textAlign = 'right';
    ctx.font = `700 8px ${FONT_STACK}`;
    ctx.fillStyle = secondaryTextInk;
    const topRightText = card.locationEnabled
      ? `📍 ${sanitizeStreetLocation(card.locationName)}`
      : (card.breedName || '全息萌宠典藏');
    ctx.fillText(topRightText, BW - 24, 29);
    ctx.restore();

    const badgeD = isLandscape ? 34 : 38;
    const badgeR = badgeD * 0.5;
    const bx = 22 + badgeR;
    const by = BH - (isLandscape ? 18 : 21) - badgeR;

    // 官方双宠星环抓宠球微章
    ctx.save();
    const glowGrad = ctx.createRadialGradient(bx, by, badgeR * 0.25, bx, by, badgeR * 1.35);
    glowGrad.addColorStop(0, 'rgba(255, 226, 128, 0.55)');
    glowGrad.addColorStop(1, 'rgba(255, 226, 128, 0)');
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.arc(bx, by, badgeR * 1.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bx, by, badgeR, Math.PI, 0, false);
    ctx.closePath();
    ctx.fillStyle = makeLinearGrad(ctx, bx - badgeR, by - badgeR, bx + badgeR, by, ['#ff8569', '#d62f42']);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bx, by, badgeR, 0, Math.PI, false);
    ctx.closePath();
    ctx.fillStyle = makeLinearGrad(ctx, bx - badgeR, by, bx + badgeR, by + badgeR, ['#f4f7fc', '#b6c2d6']);
    ctx.fill();

    ctx.fillStyle = '#101624';
    ctx.fillRect(bx - badgeR, by - 2.2, badgeD, 4.4);

    ctx.beginPath();
    ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
    ctx.strokeStyle = '#d49f2a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    const coreR = badgeR * 0.78;
    ctx.beginPath();
    ctx.arc(bx, by, coreR + 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#0e1526';
    ctx.fill();

    if (orbIcon && (orbIcon.naturalWidth || orbIcon.width)) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(bx, by, coreR, 0, Math.PI * 2);
      ctx.clip();
      const iw = orbIcon.naturalWidth || orbIcon.width;
      const ih = orbIcon.naturalHeight || orbIcon.height;
      const cov = Math.max((coreR * 2) / iw, (coreR * 2) / ih);
      const dw = iw * cov;
      const dh = ih * cov;
      ctx.drawImage(orbIcon, bx - dw * 0.5, by - dh * 0.5, dw, dh);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(bx, by, coreR, 0, Math.PI * 2);
      ctx.fillStyle = makeLinearGrad(ctx, bx - coreR, by - coreR, bx + coreR, by + coreR, energy.orb);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(bx, by, coreR, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffe58f';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // 图标右侧印章文字（生成卡片时间替代旧版 63×88mm）
    const textX = bx + badgeR + 8;
    const titleStr = '抓宠大作战 · CATCHPET';
    const subStr = `${card.serialNumber || '001/165 ★'} · ${generatedTimeStr}`;
    ctx.save();
    ctx.font = `800 8.5px ${FONT_STACK}`;
    const w1 = ctx.measureText(titleStr).width;
    ctx.font = `700 7.0px ${MONO_STACK}`;
    const w2 = ctx.measureText(subStr).width;
    const pillW = Math.max(w1, w2) + 14;
    const pillH = 26;
    roundPath(ctx, textX - 5, by - pillH * 0.5, pillW, pillH, 7);
    ctx.fillStyle = isBrightBg ? 'rgba(255, 250, 236, 0.72)' : 'rgba(8, 13, 28, 0.56)';
    ctx.fill();
    ctx.strokeStyle = isBrightBg ? 'rgba(182, 136, 48, 0.34)' : 'rgba(255, 226, 138, 0.28)';
    ctx.lineWidth = 0.7;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = primaryTextInk;
    ctx.font = `800 8.5px ${FONT_STACK}`;
    ctx.fillText(titleStr, textX + 2, by - 5.5);

    ctx.fillStyle = secondaryTextInk;
    ctx.font = `700 7.0px ${MONO_STACK}`;
    ctx.fillText(subStr, textX + 2, by + 6.5);
    ctx.restore();

    const showQR = card.showBackQRCode !== false;
    if (showQR) {
      const qSize = isLandscape ? 42 : 40;
      const qx = BW - 22 - qSize;
      const qy = BH - (isLandscape ? 18 : 21) - qSize;

      roundPath(ctx, qx, qy, qSize, qSize, 6);
      ctx.fillStyle = 'rgba(250, 247, 238, 0.96)';
      ctx.fill();
      ctx.strokeStyle = isBrightBg ? 'rgba(138, 96, 22, 0.55)' : 'rgba(255, 226, 138, 0.65)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const prevSmooth = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = false;
      drawQRToCanvas(ctx, 'https://catchcat-studio.netlify.app', qx + 3, qy + 3, qSize - 6, '#0b1221', '#faf7ee');
      ctx.imageSmoothingEnabled = prevSmooth;
    }

    ctx.restore();
    ctx.restore();
    ctx.restore();
    return;
  }

  // ── Variant 2: Classic CatchPet Collector Orb + Archive Plaque + QR ──
  const backGrad = ctx.createRadialGradient(W * 0.5, H * 0.40, 12, W * 0.5, H * 0.44, H * 0.68);
  backGrad.addColorStop(0, '#1e355e');
  backGrad.addColorStop(0.55, '#111d36');
  backGrad.addColorStop(1, '#090e1c');
  ctx.fillStyle = backGrad;
  ctx.fillRect(plate.x, plate.y, plate.w, plate.h);

  const cx = W * 0.5;
  const cy = 176;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = 'rgba(228, 189, 70, 0.16)';
  ctx.lineWidth = 1;
  for (let r = 42; r <= 190; r += 24) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let a = 0; a < 12; a += 1) {
    const rad = (a * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(rad) * 40, Math.sin(rad) * 40);
    ctx.lineTo(Math.cos(rad) * 185, Math.sin(rad) * 185);
    ctx.stroke();
  }
  ctx.restore();

  roundPath(ctx, plate.x + 6, plate.y + 6, plate.w - 12, plate.h - 12, 10);
  ctx.strokeStyle = 'rgba(232, 190, 74, 0.62)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  roundPath(ctx, plate.x + 10, plate.y + 10, plate.w - 20, plate.h - 20, 8);
  ctx.strokeStyle = 'rgba(232, 190, 74, 0.25)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.fillStyle = '#e7be56';
  ctx.font = `800 9.5px ${MONO_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CATCHPET · COLLECTOR EDITION', W * 0.5, 34);

  const outerR = 54;
  const halo = ctx.createRadialGradient(cx, cy, 20, cx, cy, outerR + 34);
  halo.addColorStop(0, `${energy.orb[0]}58`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR + 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, outerR, Math.PI, 0, false);
  ctx.closePath();
  ctx.fillStyle = makeLinearGrad(ctx, cx - outerR, cy - outerR, cx + outerR, cy, ['#ff8569', '#d62f42']);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = makeLinearGrad(ctx, cx - outerR, cy, cx + outerR, cy + outerR, ['#f4f7fc', '#aebad0']);
  ctx.fill();

  ctx.fillStyle = '#101624';
  ctx.fillRect(cx - outerR, cy - 5.5, outerR * 2, 11);
  ctx.fillStyle = 'rgba(245, 215, 127, 0.72)';
  ctx.fillRect(cx - outerR + 1, cy - 5.5, outerR * 2 - 2, 1);
  ctx.fillRect(cx - outerR + 1, cy + 4.5, outerR * 2 - 2, 1);

  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.strokeStyle = '#ebc454';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#0e1526';
  ctx.fill();
  ctx.strokeStyle = '#ecc85c';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  const innerIconR = 29;
  if (orbIcon && (orbIcon.naturalWidth || orbIcon.width)) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, innerIconR, 0, Math.PI * 2);
    ctx.clip();
    const iw = orbIcon.naturalWidth || orbIcon.width;
    const ih = orbIcon.naturalHeight || orbIcon.height;
    const cov = Math.max((innerIconR * 2) / iw, (innerIconR * 2) / ih);
    const dw = iw * cov;
    const dh = ih * cov;
    ctx.drawImage(orbIcon, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(cx, cy, innerIconR, 0, Math.PI * 2);
    ctx.fillStyle = makeLinearGrad(ctx, cx - 20, cy - 20, cx + 20, cy + 20, energy.orb);
    ctx.fill();
    drawBadgeVector(ctx, badgeId, cx, cy + 0.5, 16, '#ffffff');
  }

  ctx.beginPath();
  ctx.arc(cx, cy, innerIconR, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffe58f';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  const boxY = 248;
  roundPath(ctx, 28, boxY, W - 56, 92, 10);
  ctx.fillStyle = 'rgba(10, 15, 28, 0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 190, 74, 0.42)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#f8f9fc';
  ctx.font = `800 15px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getCardDisplayTitle(card), W * 0.5, boxY + 21);

  ctx.fillStyle = '#b9c6df';
  ctx.font = `600 10.5px ${FONT_STACK}`;
  ctx.fillText(`${card.breedName || '萌宠伙伴'} · ${card.coatPattern || '特色花色'}`, W * 0.5, boxY + 43);

  ctx.fillStyle = '#e7be56';
  ctx.font = `600 9.5px ${MONO_STACK}`;
  ctx.fillText(`${card.serialNumber || '001/165 ★'} · 性格 ${(card.personalityTag || card.abilityName || '元气粘人').slice(0, 6)}`, W * 0.5, boxY + 63);

  ctx.fillStyle = 'rgba(185, 198, 223, 0.78)';
  ctx.font = `500 8.6px ${FONT_STACK}`;
  const backLoc = card.locationEnabled ? sanitizeStreetLocation(card.locationName) : '保密街区';
  ctx.fillText(`${generatedTimeStr} · ${backLoc}`, W * 0.5, boxY + 80);

  const showQR = card.showBackQRCode !== false;
  if (showQR) {
    const qSize = 60;
    const qx = W - 28 - qSize;
    const qy = 357;

    roundPath(ctx, qx, qy, qSize, qSize, 8);
    ctx.fillStyle = '#faf7ee';
    ctx.fill();
    ctx.strokeStyle = 'rgba(232, 190, 74, 0.85)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    drawQRToCanvas(ctx, 'https://catchcat-studio.netlify.app', qx + 4, qy + 4, qSize - 8, '#0b1221', '#faf7ee');
    ctx.imageSmoothingEnabled = prevSmooth;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#e7be56';
    ctx.font = `800 9.5px ${FONT_STACK}`;
    ctx.fillText('抓宠大作战 · 全息萌宠闪卡', 30, 371);

    ctx.fillStyle = '#f2f5fc';
    ctx.font = `700 10.5px ${FONT_STACK}`;
    ctx.fillText('扫码直达 Web 制同款闪卡', 30, 390);

    ctx.fillStyle = 'rgba(185, 198, 223, 0.82)';
    ctx.font = `600 8px ${MONO_STACK}`;
    ctx.fillText('catchcat-studio.netlify.app', 30, 408);
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(232, 190, 74, 0.75)';
    ctx.font = `700 8.5px ${MONO_STACK}`;
    ctx.fillText('AUTHENTICATED PET TRADING CARD · CATCHPET', W * 0.5, H - 34);
  }

  ctx.restore();
  ctx.restore();
}

/**
 * 方案 A 核心：生成宝可梦 TCG Pocket 标准 Z6 灰度反光蒙版 (Foil Mask)
 * 白色 (#ffffff) = 金属外框/画窗金属边（强全息衍射与高光）
 * 中灰 (#929292) = 卡面底板与画窗背景（柔和全息流光）
 * 纯黑 (#000000) = 宠物主体剪影 + 顶栏/技能/底部档案文字区（100% 清透零泛白！）
 */
export function renderCardFoilMaskToCanvas(canvas, card, cutoutImg, scale = 1.5) {
  if (!canvas) return;
  const W = CARD_LOGICAL_W;
  const H = CARD_LOGICAL_H;
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(canvas.width * (CARD_MM_H / CARD_MM_W));
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const layout = resolveEffectiveLayout(card, cutoutImg);
  const isFullArt = layout === 'fullArt';
  const isClassic = layout === 'classicFrame';
  const frameShape = resolveEffectiveFrameShape(card, cutoutImg);
  const breakoutCfg = resolveBreakoutConfig(card);
  const plate = { x: 7, y: 7, w: W - 14, h: H - 14, r: CARD_OUTER_RADIUS - 7 };
  const artRect = isFullArt
    ? { x: plate.x, y: plate.y, w: plate.w, h: plate.h }
    : (isClassic
      ? { x: 15, y: 44, w: 296, h: 164 }
      : { x: breakoutCfg.winX || 13, y: breakoutCfg.winY || 41, w: breakoutCfg.winW || 300, h: breakoutCfg.winH || 204 });

  ctx.save();
  roundPath(ctx, 0, 0, W, H, CARD_OUTER_RADIUS);
  ctx.clip();

  // 1. 外金属框 = 纯白（强反光）
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, H);

  // 2. 内卡面 = 中灰（中等全息箔光泽）
  roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
  ctx.fillStyle = '#929292';
  ctx.fill();

  // 3. 画窗金属边框 = 亮白，画窗内部 = 中亮灰
  if (!isFullArt) {
    traceFrameShapePath(ctx, artRect, frameShape, 2.6);
    ctx.fillStyle = '#f2f2f2';
    ctx.fill();
    traceFrameShapePath(ctx, artRect, frameShape, 0);
    ctx.fillStyle = '#b4b4b4';
    ctx.fill();
  }

  // 4. 下半区关键 UI 文字与胶囊阅读区 = 深灰/纯黑
  ctx.fillStyle = '#181818';
  const ribY = isFullArt ? 250 : Math.min(266, artRect.y + artRect.h + 4);
  roundPath(ctx, 15, ribY, W - 30, 17, 8);
  ctx.fill();
  roundPath(ctx, 13, 373, W - 26, 20, 6);
  ctx.fill();
  roundPath(ctx, 135, 401, W - 148, 31, 14);
  ctx.fill();
  roundPath(ctx, 14, 402, 118, 30, 4);
  ctx.fill();
  ctx.fillStyle = '#323232';
  const skillTopY = ribY + 22;
  if (skillTopY < 370) {
    roundPath(ctx, 14, skillTopY, W - 28, Math.max(20, 370 - skillTopY), 6);
    ctx.fill();
  }

  // 5. 宠物主体剪影 = 纯黑（覆盖于下半区之上，仅受内板 plate 裁切，100% 保护宠物面部毛发通透）
  const hasCutout = cutoutImg && (cutoutImg.naturalWidth || cutoutImg.width) > 0 && (cutoutImg.naturalHeight || cutoutImg.height) > 0;
  if (hasCutout) {
    const iw = cutoutImg.naturalWidth || cutoutImg.width;
    const ih = cutoutImg.naturalHeight || cutoutImg.height;
    const userScale = Math.max(0.55, Math.min(2.1, Number(card.subjectScale || 1)));
    let dx, dy, drawW, drawH;
    if (isFullArt) {
      const targetW = plate.w * 0.94;
      const targetH = 206;
      const fit = Math.min(targetW / iw, targetH / ih);
      drawW = iw * fit * 1.04 * userScale;
      drawH = ih * fit * 1.04 * userScale;
      dx = plate.x + (plate.w - drawW) * 0.5 + Number(card.subjectOffsetX || 0) * plate.w;
      dy = plate.y + 40 + (targetH - drawH) * 0.88 + Number(card.subjectOffsetY || 0) * plate.h;
    } else if (isClassic) {
      const fit = Math.min((artRect.w * 0.88) / iw, (artRect.h * 0.90) / ih);
      drawW = iw * fit * userScale;
      drawH = ih * fit * userScale;
      dx = artRect.x + (artRect.w - drawW) * 0.5 + Number(card.subjectOffsetX || 0) * artRect.w;
      dy = artRect.y + artRect.h - drawH - 2 + Number(card.subjectOffsetY || 0) * artRect.h;
    } else {
      const pScale = breakoutCfg.petScale || 1.12;
      const bPopY = breakoutCfg.popY || 10;
      const fit = Math.min((artRect.w * 0.90) / iw, (artRect.h * 0.92) / ih);
      let baseW = iw * fit * pScale;
      let baseH = ih * fit * pScale;
      const maxW = plate.w * 0.96;
      if (baseW > maxW) {
        const k = maxW / baseW;
        baseW *= k;
        baseH *= k;
      }
      drawW = baseW * userScale;
      drawH = baseH * userScale;
      dx = artRect.x + (artRect.w - drawW) * 0.5 + Number(card.subjectOffsetX || 0) * artRect.w;
      dy = artRect.y + artRect.h - drawH + bPopY + Number(card.subjectOffsetY || 0) * artRect.h;
    }
    try {
      const sil = document.createElement('canvas');
      sil.width = Math.max(16, Math.round(drawW * scale));
      sil.height = Math.max(16, Math.round(drawH * scale));
      const sctx = sil.getContext('2d');
      sctx.drawImage(cutoutImg, 0, 0, sil.width, sil.height);
      sctx.globalCompositeOperation = 'source-in';
      sctx.fillStyle = '#000000';
      sctx.fillRect(0, 0, sil.width, sil.height);

      ctx.save();
      roundPath(ctx, plate.x, plate.y, plate.w, plate.h, plate.r);
      ctx.clip();
      ctx.drawImage(sil, dx, dy, drawW, drawH);
      ctx.restore();
    } catch { /* ignore tainted */ }
  }

  // 6. 顶栏文字区 = 深黑（始终置顶）
  ctx.fillStyle = '#181818';
  roundPath(ctx, 13, 14, W - 26, 24, 6);
  ctx.fill();

  ctx.restore();
}

/**
 * 烘焙三端统一标准成图（scale=2 -> 652x911 PNG，体积小巧、加载极快、三端 100% 像素级一致）
 */
export async function renderStandardCardBundle(card, cutoutImg, { scale = 2 } = {}) {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }
  const resolvedImg = cutoutImg || (card.cutoutSrc ? await loadImageCached(card.cutoutSrc) : null);
  const emblem = await loadImageCached('assets/app-icon.png');

  const frontCanvas = document.createElement('canvas');
  renderCardFrontToCanvas(frontCanvas, card, resolvedImg, scale);

  const backCanvas = document.createElement('canvas');
  renderCardBackToCanvas(backCanvas, card, resolvedImg, scale, emblem, { presentUpright: true });

  const maskCanvas = document.createElement('canvas');
  renderCardFoilMaskToCanvas(maskCanvas, card, resolvedImg, Math.min(1.5, scale));

  return {
    frontDataUrl: frontCanvas.toDataURL('image/png'),
    backDataUrl: backCanvas.toDataURL('image/png'),
    foilMaskDataUrl: maskCanvas.toDataURL('image/png')
  };
}

export async function exportCard4KBlob(card, cutoutImg, { side = 'front' } = {}) {
  const offscreen = document.createElement('canvas');
  const resolvedImg = cutoutImg || (card.cutoutSrc ? await loadImageCached(card.cutoutSrc) : null);
  const printScale = CARD_EXPORT_PX_W / CARD_LOGICAL_W; // exact 3024 x 4224 (63mm x 88mm)
  if (side === 'back') {
    const emblem = await loadImageCached('assets/app-icon.png');
    renderCardBackToCanvas(offscreen, card, resolvedImg, printScale, emblem, { presentUpright: true });
  } else {
    renderCardFrontToCanvas(offscreen, card, resolvedImg, printScale);
  }
  const rawBlob = await new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), 'image/png');
  });
  return rawBlob ? injectPngPhysicalSize63x88(rawBlob, 48000) : null;
}

