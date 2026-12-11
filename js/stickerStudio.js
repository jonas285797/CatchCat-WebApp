/**
 * CatchPet Local 0-Cost Animated Pet Sticker Studio (招财猫动态表情包工坊)
 * Pure local Canvas + LZW GIF89a transparent animated GIF encoder + 3x3 Poster + Dex persistence.
 * Zero external API calls.
 */

const STORAGE_KEY = 'CatchPet_StickerPacks_v1';

export const STICKER_THEMES = [
  {
    id: 'daily',
    label: '日常',
    accent: '#FF9E64',
    tint: 'rgba(255, 158, 100, 0.18)',
    items: [
      { id: 'beckon', caption: '招财进宝', motion: 'beckon', badge: '🐾', bg: ['#FFF6EA', '#FFE5C8'] },
      { id: 'hi', caption: '早安喵', motion: 'bounce', badge: '☀️', bg: ['#FFF9E6', '#FFECB3'] },
      { id: 'love', caption: '贴贴', motion: 'pulse', badge: '💗', bg: ['#FFF0F4', '#FFD6E2'] },
      { id: 'ok', caption: '收到啦', motion: 'nod', badge: '👌', bg: ['#EFFAF3', '#D4F4E0'] },
      { id: 'eat', caption: '干饭去', motion: 'wiggle', badge: '🐟', bg: ['#FFF5EB', '#FFE0C2'] },
      { id: 'sleep', caption: '困困', motion: 'float', badge: '💤', bg: ['#F1F4FF', '#DCE4FF'] },
      { id: 'wow', caption: '震惊', motion: 'pop', badge: '✨', bg: ['#FFF8E1', '#FFE8A3'] },
      { id: 'bye', caption: '下班咯', motion: 'sway', badge: '🌙', bg: ['#F4F0FF', '#E3D9FF'] },
      { id: 'rich', caption: '暴富', motion: 'beckon', badge: '🪙', bg: ['#FFF7E0', '#FFE299'] },
    ],
  },
  {
    id: 'festival',
    label: '传统节日',
    accent: '#E84A5F',
    tint: 'rgba(232, 74, 95, 0.18)',
    items: [
      { id: 'f_beckon', caption: '恭喜发财', motion: 'beckon', badge: '🧧', bg: ['#FFF0EE', '#FFD4CE'] },
      { id: 'f_fu', caption: '福气满满', motion: 'pulse', badge: '🏮', bg: ['#FFF3E6', '#FFDAB8'] },
      { id: 'f_gold', caption: '日进斗金', motion: 'bounce', badge: '🪙', bg: ['#FFF8E1', '#FFE49E'] },
      { id: 'f_moon', caption: '花好月圆', motion: 'float', badge: '🥮', bg: ['#FFF6E8', '#FFE2BC'] },
      { id: 'f_tea', caption: '岁岁平安', motion: 'sway', badge: '🍵', bg: ['#F2FAF3', '#D6F0DA'] },
      { id: 'f_fire', caption: '新年快乐', motion: 'pop', badge: '🎆', bg: ['#FFF0F3', '#FFD1DC'] },
      { id: 'f_lion', caption: '大吉大利', motion: 'wiggle', badge: '🍊', bg: ['#FFF4E5', '#FFDCB3'] },
      { id: 'f_nod', caption: '万事如意', motion: 'nod', badge: '✨', bg: ['#FFF7EB', '#FFE4BF'] },
      { id: 'f_rich', caption: '招财喵', motion: 'beckon', badge: '💰', bg: ['#FFF2EC', '#FFD6C4'] },
    ],
  },
  {
    id: 'christmas',
    label: '圣诞',
    accent: '#34C759',
    tint: 'rgba(52, 199, 89, 0.18)',
    items: [
      { id: 'x_beckon', caption: '圣诞快乐', motion: 'beckon', badge: '🎄', bg: ['#EFFAF2', '#D1F2DA'] },
      { id: 'x_gift', caption: '收礼物啦', motion: 'bounce', badge: '🎁', bg: ['#FFF0F0', '#FFD4D4'] },
      { id: 'x_snow', caption: '下雪啦', motion: 'float', badge: '❄️', bg: ['#EFF7FF', '#D4E9FF'] },
      { id: 'x_bell', caption: '铃儿响叮当', motion: 'wiggle', badge: '🔔', bg: ['#FFF8E6', '#FFE7B3'] },
      { id: 'x_coco', caption: '暖暖热可可', motion: 'sway', badge: '☕', bg: ['#F9F3EC', '#EBDAC8'] },
      { id: 'x_star', caption: '许个愿', motion: 'pulse', badge: '⭐', bg: ['#FFF9E5', '#FFECA8'] },
      { id: 'x_deer', caption: '驯鹿出动', motion: 'pop', badge: '🦌', bg: ['#FFF4EB', '#FFE0C7'] },
      { id: 'x_peace', caption: '平安夜', motion: 'nod', badge: '🍎', bg: ['#FFF1F2', '#FFD6D9'] },
      { id: 'x_lucky', caption: '冬日招财', motion: 'beckon', badge: '🧦', bg: ['#F0FAF5', '#D2F2E2'] },
    ],
  },
  {
    id: 'birthday',
    label: '生日',
    accent: '#FF6B9E',
    tint: 'rgba(255, 107, 158, 0.18)',
    items: [
      { id: 'b_cake', caption: '生日快乐', motion: 'bounce', badge: '🎂', bg: ['#FFF0F6', '#FFD4E6'] },
      { id: 'b_wish', caption: '吹蜡烛', motion: 'pulse', badge: '🕯️', bg: ['#FFF7E8', '#FFE4B8'] },
      { id: 'b_crown', caption: '今日寿星', motion: 'beckon', badge: '👑', bg: ['#FFF8E2', '#FFE8A6'] },
      { id: 'b_party', caption: '开派对啦', motion: 'pop', badge: '🎉', bg: ['#F4F0FF', '#E2D6FF'] },
      { id: 'b_gift', caption: '礼物归我', motion: 'wiggle', badge: '🎀', bg: ['#FFF0F4', '#FFD4DF'] },
      { id: 'b_balloon', caption: '永远18岁', motion: 'float', badge: '🎈', bg: ['#EFF8FF', '#D4ECFF'] },
      { id: 'b_cheers', caption: '干杯', motion: 'sway', badge: '🥂', bg: ['#FFF9EC', '#FFECC4'] },
      { id: 'b_thank', caption: '谢谢大家', motion: 'nod', badge: '💝', bg: ['#FFF2F7', '#FFD9E8'] },
      { id: 'b_lucky', caption: '岁岁招财', motion: 'beckon', badge: '✨', bg: ['#FFF6EA', '#FFE1BD'] },
    ],
  },
  {
    id: 'cool',
    label: '潮酷',
    accent: '#7C6CFF',
    tint: 'rgba(124, 108, 255, 0.2)',
    items: [
      { id: 'c_beckon', caption: '搞钱要紧', motion: 'beckon', badge: '⚡', bg: ['#1E1B2E', '#2D2747'] },
      { id: 'c_slay', caption: '拿捏了', motion: 'pop', badge: '😎', bg: ['#1A202C', '#2B3548'] },
      { id: 'c_vibe', caption: 'Chill一下', motion: 'sway', badge: '🎧', bg: ['#1B2430', '#29384A'] },
      { id: 'c_fire', caption: '燃起来了', motion: 'bounce', badge: '🔥', bg: ['#2A1B1E', '#42272D'] },
      { id: 'c_ok', caption: '没问题', motion: 'nod', badge: '🤘', bg: ['#1C2624', '#293B37'] },
      { id: 'c_rich', caption: '满载而归', motion: 'beckon', badge: '💎', bg: ['#1B1F33', '#2B3252'] },
      { id: 'c_wiggle', caption: '别催啦', motion: 'wiggle', badge: '⚡', bg: ['#272030', '#3C314A'] },
      { id: 'c_float', caption: '已读乱回', motion: 'float', badge: '👾', bg: ['#1D2230', '#2E364D'] },
      { id: 'c_pulse', caption: '全场焦点', motion: 'pulse', badge: '🌟', bg: ['#241F31', '#382F4D'] },
    ],
  },
  {
    id: 'denim',
    label: '丹宁',
    accent: '#5B8DEF',
    tint: 'rgba(91, 141, 239, 0.2)',
    items: [
      { id: 'd_beckon', caption: '丹宁招财', motion: 'beckon', badge: '👖', bg: ['#EEF4FC', '#D4E3F8'] },
      { id: 'd_chill', caption: '复古出街', motion: 'sway', badge: '🧢', bg: ['#F0F5FB', '#D8E5F5'] },
      { id: 'd_coffee', caption: '美式续命', motion: 'bounce', badge: '☕', bg: ['#F6F3EE', '#E6DFD3'] },
      { id: 'd_camera', caption: '拍一张', motion: 'pop', badge: '📷', bg: ['#EEF3F9', '#D6E2F0'] },
      { id: 'd_star', caption: '牛仔很忙', motion: 'wiggle', badge: '⭐', bg: ['#F4F6FA', '#DDE4F0'] },
      { id: 'd_ok', caption: '安排上了', motion: 'nod', badge: '🧵', bg: ['#EFF4FA', '#D6E3F4'] },
      { id: 'd_float', caption: '放空中', motion: 'float', badge: '☁️', bg: ['#F0F7FF', '#D6EAFF'] },
      { id: 'd_love', caption: '蓝调心动', motion: 'pulse', badge: '💙', bg: ['#EDF4FF', '#D1E3FF'] },
      { id: 'd_gold', caption: '好运常在', motion: 'beckon', badge: '🍀', bg: ['#EFF7F4', '#D4EBE2'] },
    ],
  },
];

export const ART_STYLES = [
  { id: 'whiteEdge', label: '潮酷白边' },
  { id: 'journal', label: '日系手账' },
  { id: 'popComic', label: '波普漫画' },
  { id: 'creamSoft', label: '软萌奶油' },
  { id: 'retroFilm', label: '复古胶片' },
];

export function formatSparkleBadge(label) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `✦ ${label} · ${hh}:${mm}`;
}

export function triggerFlightArc(fromEl, toSelector, color = '#FF9E64') {
  try {
    const targetEl = typeof toSelector === 'string' ? document.querySelector(toSelector) : toSelector;
    if (!fromEl || !targetEl) return;
    const fromRect = fromEl.getBoundingClientRect();
    const toRect = targetEl.getBoundingClientRect();
    if (!fromRect.width || !toRect.width) return;

    const startX = fromRect.left + fromRect.width / 2;
    const startY = fromRect.top + fromRect.height / 2;
    const endX = toRect.left + toRect.width / 2;
    const endY = toRect.top + toRect.height / 2;
    const ctrlX = (startX + endX) / 2;
    const ctrlY = Math.min(startY, endY) - 96;

    const orb = document.createElement('div');
    orb.className = 'flight-orb';
    orb.style.setProperty('--orb-color', color);
    orb.textContent = '✦';
    document.body.appendChild(orb);

    const duration = 560;
    const startTime = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3);
      const inv = 1 - ease;
      const x = inv * inv * startX + 2 * inv * ease * ctrlX + ease * ease * endX;
      const y = inv * inv * startY + 2 * inv * ease * ctrlY + ease * ease * endY;
      const scale = 1.15 - 0.55 * ease;
      orb.style.transform = `translate3d(${x - 14}px, ${y - 14}px, 0) scale(${scale})`;
      orb.style.opacity = t > 0.82 ? String((1 - t) / 0.18) : '1';
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        orb.remove();
        targetEl.classList.add('flight-target-pulse');
        setTimeout(() => targetEl.classList.remove('flight-target-pulse'), 420);
      }
    };
    requestAnimationFrame(step);
  } catch {
    // Non-critical visual flight effect
  }
}

// ============================================================================
// Pure-JS LZW GIF89a Transparent Animated GIF Encoder (zero external deps)
// ============================================================================
function encodeGif89a(frames, width, height, delayCs = 10) {
  // Build a shared 255-color + 1-transparent palette (index 255 = transparent)
  // 6x6x6 web-safe RGB cube (216 colors) + 39 grayscale/pastel accents = 255 colors
  const palette = new Uint8Array(256 * 3);
  let idx = 0;
  for (let r = 0; r < 6; r++) {
    for (let g = 0; g < 6; g++) {
      for (let b = 0; b < 6; b++) {
        palette[idx * 3] = Math.round((r * 255) / 5);
        palette[idx * 3 + 1] = Math.round((g * 255) / 5);
        palette[idx * 3 + 2] = Math.round((b * 255) / 5);
        idx++;
      }
    }
  }
  for (let i = 0; i < 39; i++) {
    const v = Math.round((i * 255) / 38);
    palette[idx * 3] = v;
    palette[idx * 3 + 1] = v;
    palette[idx * 3 + 2] = v;
    idx++;
  }
  const TRANSPARENT_IDX = 255;

  const out = [];
  const pushStr = (s) => {
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  };
  const pushU16 = (v) => {
    out.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Header
  pushStr('GIF89a');
  pushU16(width);
  pushU16(height);
  out.push(0xf7, TRANSPARENT_IDX, 0x00); // GCT flag=1, 8-bit color, size=256 (7)
  for (let i = 0; i < palette.length; i++) out.push(palette[i]);

  // NETSCAPE2.0 looping extension (infinite loop)
  out.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  out.push(0x03, 0x01, 0x00, 0x00, 0x00);

  const quantizeFrame = (rgba) => {
    const pixels = new Uint8Array(width * height);
    for (let i = 0, p = 0; i < pixels.length; i++, p += 4) {
      const a = rgba[p + 3];
      if (a < 100) {
        pixels[i] = TRANSPARENT_IDX;
      } else {
        const r = Math.round((rgba[p] * 5) / 255);
        const g = Math.round((rgba[p + 1] * 5) / 255);
        const b = Math.round((rgba[p + 2] * 5) / 255);
        pixels[i] = r * 36 + g * 6 + b;
      }
    }
    return pixels;
  };

  const lzwEncode = (indexed) => {
    const minCodeSize = 8;
    const clearCode = 1 << minCodeSize;
    const endCode = clearCode + 1;
    let codeSize = minCodeSize + 1;
    let nextCode = endCode + 1;

    const bytes = [];
    let bitBuf = 0;
    let bitCount = 0;
    const emit = (code) => {
      bitBuf |= code << bitCount;
      bitCount += codeSize;
      while (bitCount >= 8) {
        bytes.push(bitBuf & 0xff);
        bitBuf >>= 8;
        bitCount -= 8;
      }
    };

    let dict = new Map();
    const resetDict = () => {
      dict = new Map();
      codeSize = minCodeSize + 1;
      nextCode = endCode + 1;
    };

    emit(clearCode);
    let prefix = indexed[0];
    for (let i = 1; i < indexed.length; i++) {
      const k = indexed[i];
      const key = (prefix << 8) | k;
      const hit = dict.get(key);
      if (hit !== undefined) {
        prefix = hit;
      } else {
        emit(prefix);
        if (nextCode < 4096) {
          dict.set(key, nextCode++);
          if (nextCode > 1 << codeSize && codeSize < 12) {
            codeSize++;
          }
        } else {
          emit(clearCode);
          resetDict();
        }
        prefix = k;
      }
    }
    emit(prefix);
    emit(endCode);
    if (bitCount > 0) bytes.push(bitBuf & 0xff);

    const subBlocks = [minCodeSize];
    for (let i = 0; i < bytes.length; i += 255) {
      const len = Math.min(255, bytes.length - i);
      subBlocks.push(len);
      for (let j = 0; j < len; j++) subBlocks.push(bytes[i + j]);
    }
    subBlocks.push(0x00);
    return subBlocks;
  };

  for (const rgba of frames) {
    // Graphic Control Extension: disposal=2 (restore to bg), transparency=1
    out.push(0x21, 0xf9, 0x04, 0x09);
    pushU16(delayCs);
    out.push(TRANSPARENT_IDX, 0x00);

    // Image Descriptor
    out.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    out.push(0x00);

    const indexed = quantizeFrame(rgba);
    const lzwData = lzwEncode(indexed);
    for (let i = 0; i < lzwData.length; i++) out.push(lzwData[i]);
  }

  out.push(0x3b); // Trailer
  return new Uint8Array(out);
}

// ============================================================================
// Sticker Frame Canvas Renderer (supports 8 motions + 招财猫摆手 + 5 styles)
// ============================================================================
function renderStickerFrame(ctx, size, img, item, theme, opts, phase) {
  ctx.clearRect(0, 0, size, size);
  const { cropMode, artStyle, whiteBorder, showCaption, transparentBg } = opts;
  const cx = size / 2;
  const cy = size / 2;
  const rad = phase * Math.PI * 2;

  // Optional soft card backdrop (skipped when exporting transparent GIF)
  if (!transparentBg) {
    const grad = ctx.createLinearGradient(0, 0, size, size);
    grad.addColorStop(0, item.bg[0]);
    grad.addColorStop(1, item.bg[1]);
    ctx.fillStyle = grad;
    roundRectPath(ctx, 4, 4, size - 8, size - 8, size * 0.14);
    ctx.fill();
  }

  // Compute motion transform
  let dx = 0;
  let dy = 0;
  let rot = 0;
  let sx = 1;
  let sy = 1;

  switch (item.motion) {
    case 'bounce':
      dy = -Math.abs(Math.sin(rad)) * size * 0.08;
      sx = 1 + Math.sin(rad * 2) * 0.03;
      sy = 1 - Math.sin(rad * 2) * 0.03;
      break;
    case 'wiggle':
      rot = Math.sin(rad * 2) * 0.12;
      dx = Math.sin(rad * 2) * size * 0.025;
      break;
    case 'float':
      dy = Math.sin(rad) * size * 0.055;
      rot = Math.cos(rad) * 0.04;
      break;
    case 'pulse': {
      const s = 1 + Math.sin(rad) * 0.075;
      sx = s;
      sy = s;
      break;
    }
    case 'nod':
      rot = Math.sin(rad) * 0.09;
      dy = Math.abs(Math.sin(rad)) * size * 0.03;
      break;
    case 'pop': {
      const s = 0.94 + Math.abs(Math.sin(rad)) * 0.13;
      sx = s;
      sy = s;
      break;
    }
    case 'sway':
      rot = Math.sin(rad) * 0.08;
      dx = Math.sin(rad) * size * 0.03;
      break;
    case 'beckon':
    default:
      dy = Math.sin(rad) * size * 0.025;
      rot = Math.sin(rad) * 0.035;
      break;
  }

  // Art style color filter
  ctx.save();
  ctx.translate(cx + dx, cy - (showCaption ? size * 0.06 : 0) + dy);
  ctx.rotate(rot);
  ctx.scale(sx, sy);

  if (artStyle === 'popComic') {
    ctx.filter = 'contrast(1.22) saturate(1.38)';
  } else if (artStyle === 'creamSoft') {
    ctx.filter = 'brightness(1.08) saturate(0.92) contrast(0.95)';
  } else if (artStyle === 'retroFilm') {
    ctx.filter = 'sepia(0.28) contrast(1.08) saturate(0.9)';
  } else if (artStyle === 'journal') {
    ctx.filter = 'brightness(1.04) saturate(1.12)';
  } else {
    ctx.filter = 'contrast(1.06) saturate(1.1)';
  }

  const r = size * (cropMode === 'head' ? 0.34 : 0.37);

  // White die-cut sticker outline
  if (whiteBorder) {
    ctx.save();
    ctx.filter = 'none';
    ctx.beginPath();
    if (cropMode === 'head') {
      ctx.arc(0, 0, r + size * 0.036, 0, Math.PI * 2);
    } else {
      roundRectPath(ctx, -r - size * 0.032, -r - size * 0.032, (r + size * 0.032) * 2, (r + size * 0.032) * 2, r * 0.42);
    }
    ctx.fillStyle = artStyle === 'journal' ? '#FFFDF5' : '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.18)';
    ctx.shadowBlur = size * 0.04;
    ctx.shadowOffsetY = size * 0.02;
    ctx.fill();
    ctx.restore();
  }

  // Draw pet avatar clipped to circle (head) or rounded squircle (full)
  ctx.save();
  ctx.beginPath();
  if (cropMode === 'head') {
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  } else {
    roundRectPath(ctx, -r, -r, r * 2, r * 2, r * 0.38);
  }
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const minSide = Math.min(iw, ih);
    const cropSize = cropMode === 'head' ? minSide * 0.78 : minSide;
    const sxImg = (iw - cropSize) / 2;
    const syImg = cropMode === 'head' ? Math.max(0, (ih - cropSize) * 0.25) : (ih - cropSize) / 2;
    ctx.drawImage(img, sxImg, syImg, cropSize, cropSize, -r, -r, r * 2, r * 2);
  } else {
    // Fallback cute cat silhouette when no photo uploaded yet
    ctx.fillStyle = theme.accent;
    ctx.fillRect(-r, -r, r * 2, r * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 ${Math.round(r * 0.9)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🐱', 0, 2);
  }
  ctx.restore();
  ctx.restore();

  // Signature 招财猫循环摆手 (Beckoning Paw) animated overlay
  if (item.motion === 'beckon') {
    const pawAngle = -0.35 + Math.sin(rad * 2) * 0.48;
    ctx.save();
    ctx.translate(size * 0.78, size * 0.56);
    ctx.rotate(pawAngle);
    // Paw pad
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = Math.max(2, size * 0.018);
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.08, size * 0.085, size * 0.11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Pink toe beans
    ctx.fillStyle = '#FF9EB5';
    ctx.beginPath();
    ctx.arc(0, -size * 0.06, size * 0.032, 0, Math.PI * 2);
    ctx.arc(-size * 0.036, -size * 0.115, size * 0.018, 0, Math.PI * 2);
    ctx.arc(0, -size * 0.13, size * 0.018, 0, Math.PI * 2);
    ctx.arc(size * 0.036, -size * 0.115, size * 0.018, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Floating corner badge
  const badgeBob = Math.sin(rad * 2) * size * 0.02;
  ctx.save();
  ctx.font = `${Math.round(size * 0.17)}px system-ui, Apple Color Emoji, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.badge, size * 0.82, size * 0.18 + badgeBob);
  ctx.restore();

  // Caption pill
  if (showCaption && item.caption) {
    ctx.save();
    const fontSize = Math.round(size * 0.125);
    ctx.font = `800 ${fontSize}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textY = size * 0.86;
    ctx.lineWidth = Math.max(4, size * 0.042);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#FFFFFF';
    ctx.strokeText(item.caption, cx, textY);
    ctx.fillStyle = theme.id === 'cool' ? '#6B5CE7' : '#261D18';
    ctx.fillText(item.caption, cx, textY);
    ctx.restore();
  }
}

function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

// ============================================================================
// Persistence (localStorage)
// ============================================================================
export function loadStickerPacks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function getStickerPackCount() {
  return loadStickerPacks().length;
}

function saveStickerPackRecord(pack) {
  const list = loadStickerPacks();
  list.unshift(pack);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 24)));
}

function deleteStickerPackRecord(packId) {
  const list = loadStickerPacks().filter((p) => p.id !== packId);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

// ============================================================================
// Sticker Studio Modal Controller
// ============================================================================
let studioState = {
  themeId: 'daily',
  cropMode: 'head',
  artStyle: 'whiteEdge',
  whiteBorder: true,
  showCaption: true,
  sourceImage: null,
  sourceDataUrl: '',
  rafId: null,
  onPackSaved: null,
  getDefaultPhoto: null,
  showToast: null,
};

function ensureStudioModalDOM() {
  if (document.getElementById('modal-sticker-studio')) return;
  const modal = document.createElement('div');
  modal.id = 'modal-sticker-studio';
  modal.className = 'modal-backdrop sticker-studio-modal';
  modal.hidden = true;
  modal.innerHTML = `
    <div class="modal-sheet sticker-studio-sheet liquid-glass-surface" role="dialog" aria-modal="true" aria-label="招财猫动态表情包工坊">
      <div class="sticker-studio-header">
        <div>
          <div class="sticker-studio-eyebrow">LOCAL 0-COST GIF ENGINE · PURE CANVAS</div>
          <h3 class="sticker-studio-title">招财猫动态表情包工坊</h3>
        </div>
        <div class="sticker-studio-header-actions">
          <label class="btn-glass-pill" for="sticker-photo-input">📷 换主子照片</label>
          <input id="sticker-photo-input" type="file" accept="image/*" hidden />
          <button id="btn-close-sticker-studio" class="modal-close-btn" type="button" aria-label="关闭">✕</button>
        </div>
      </div>

      <div class="sticker-studio-controls">
        <div class="sticker-theme-pills" id="sticker-theme-pills">
          ${STICKER_THEMES.map((t) => `<button type="button" class="sticker-pill ${t.id === 'daily' ? 'is-active' : ''}" data-theme="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div class="sticker-sub-controls">
          <div class="sticker-segment" id="sticker-crop-segment">
            <button type="button" class="sticker-seg-btn is-active" data-crop="head">大头</button>
            <button type="button" class="sticker-seg-btn" data-crop="full">全身</button>
          </div>
          <select id="sticker-art-style" class="sticker-select" aria-label="画风选择">
            ${ART_STYLES.map((s) => `<option value="${s.id}">${s.label}</option>`).join('')}
          </select>
          <label class="sticker-toggle"><input type="checkbox" id="sticker-white-border" checked /> 白边</label>
          <label class="sticker-toggle"><input type="checkbox" id="sticker-show-caption" checked /> 配文</label>
        </div>
      </div>

      <div class="sticker-grid-3x3" id="sticker-preview-grid"></div>

      <div class="sticker-studio-footer">
        <div class="sticker-status-area">
          <span id="sticker-sparkle-badge" class="sparkle-badge">✦ 本地实时渲染 · 0 API 消耗</span>
        </div>
        <div class="sticker-footer-actions">
          <button id="btn-export-sticker-poster" class="btn-glass-pill" type="button">导出 3×3 九宫格海报</button>
          <button id="btn-save-sticker-pack" class="btn-liquid-primary" type="button">存为图鉴资产</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  // Detail modal for saved sticker pack in Dex (0.2s zoom reveal)
  const detailModal = document.createElement('div');
  detailModal.id = 'modal-sticker-detail';
  detailModal.className = 'modal-backdrop';
  detailModal.hidden = true;
  detailModal.innerHTML = `
    <div class="modal-sheet sticker-detail-sheet liquid-glass-surface" role="dialog" aria-modal="true" aria-label="表情包详情">
      <div class="sticker-studio-header">
        <div>
          <h3 id="sticker-detail-title" class="sticker-studio-title">表情包详情</h3>
          <span id="sticker-detail-meta" class="sparkle-badge"></span>
        </div>
        <button id="btn-close-sticker-detail" class="modal-close-btn" type="button" aria-label="关闭">✕</button>
      </div>
      <div class="sticker-detail-preview">
        <img id="sticker-detail-poster" alt="表情包九宫格海报" />
      </div>
      <div class="sticker-studio-footer">
        <button id="btn-delete-sticker-pack" class="btn-glass-pill danger" type="button">删除资产</button>
        <div class="sticker-footer-actions">
          <button id="btn-download-detail-poster" class="btn-liquid-primary" type="button">下载高清九宫格</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(detailModal);

  bindStudioEvents();
}

function getCurrentTheme() {
  return STICKER_THEMES.find((t) => t.id === studioState.themeId) || STICKER_THEMES[0];
}

function buildGridCanvases() {
  const grid = document.getElementById('sticker-preview-grid');
  if (!grid) return;
  const theme = getCurrentTheme();
  grid.innerHTML = '';
  theme.items.forEach((item, index) => {
    const cell = document.createElement('div');
    cell.className = 'sticker-cell liquid-glass-cell';
    cell.innerHTML = `
      <canvas width="200" height="200" data-idx="${index}"></canvas>
      <div class="sticker-cell-actions">
        <button type="button" class="sticker-mini-btn" data-action="gif" data-idx="${index}" title="下载透明动态 GIF">GIF</button>
        <button type="button" class="sticker-mini-btn" data-action="copy" data-idx="${index}" title="复制静态贴纸">复制</button>
      </div>
    `;
    grid.appendChild(cell);
  });
}

function startPreviewLoop() {
  stopPreviewLoop();
  const start = performance.now();
  const loop = (now) => {
    const modal = document.getElementById('modal-sticker-studio');
    if (!modal || modal.hidden) return;
    const phase = ((now - start) % 1200) / 1200;
    const theme = getCurrentTheme();
    const canvases = modal.querySelectorAll('#sticker-preview-grid canvas');
    canvases.forEach((cv, i) => {
      const ctx = cv.getContext('2d');
      if (!ctx || !theme.items[i]) return;
      renderStickerFrame(
        ctx,
        cv.width,
        studioState.sourceImage,
        theme.items[i],
        theme,
        {
          cropMode: studioState.cropMode,
          artStyle: studioState.artStyle,
          whiteBorder: studioState.whiteBorder,
          showCaption: studioState.showCaption,
          transparentBg: false,
        },
        (phase + i * 0.08) % 1
      );
    });
    studioState.rafId = requestAnimationFrame(loop);
  };
  studioState.rafId = requestAnimationFrame(loop);
}

function stopPreviewLoop() {
  if (studioState.rafId) {
    cancelAnimationFrame(studioState.rafId);
    studioState.rafId = null;
  }
}

function generateSingleGifBlob(itemIndex) {
  const theme = getCurrentTheme();
  const item = theme.items[itemIndex];
  const size = 180;
  const frameCount = 12;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d', { willReadFrequently: true });
  const frames = [];
  for (let f = 0; f < frameCount; f++) {
    renderStickerFrame(
      ctx,
      size,
      studioState.sourceImage,
      item,
      theme,
      {
        cropMode: studioState.cropMode,
        artStyle: studioState.artStyle,
        whiteBorder: studioState.whiteBorder,
        showCaption: studioState.showCaption,
        transparentBg: true,
      },
      f / frameCount
    );
    frames.push(ctx.getImageData(0, 0, size, size).data);
  }
  const bytes = encodeGif89a(frames, size, size, 9);
  return new Blob([bytes], { type: 'image/gif' });
}

function renderPosterDataUrl(scale = 1) {
  const theme = getCurrentTheme();
  const cell = Math.round(280 * scale);
  const pad = Math.round(24 * scale);
  const headerH = Math.round(74 * scale);
  const w = cell * 3 + pad * 4;
  const h = headerH + cell * 3 + pad * 4;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Calm obsidian + pastel corner ambient glow
  ctx.fillStyle = '#0B0D14';
  ctx.fillRect(0, 0, w, h);
  const glow = ctx.createRadialGradient(w * 0.15, h * 0.1, 10, w * 0.15, h * 0.1, w * 0.7);
  glow.addColorStop(0, theme.tint);
  glow.addColorStop(1, 'rgba(11,13,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Header
  ctx.fillStyle = '#F7F8FA';
  ctx.font = `700 ${Math.round(26 * scale)}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
  ctx.fillText(`抓宠大作战 · ${theme.label}招财猫动态表情包`, pad, Math.round(46 * scale));

  // 3x3 cells
  const temp = document.createElement('canvas');
  temp.width = cell;
  temp.height = cell;
  const tctx = temp.getContext('2d');
  theme.items.forEach((item, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    renderStickerFrame(
      tctx,
      cell,
      studioState.sourceImage,
      item,
      theme,
      {
        cropMode: studioState.cropMode,
        artStyle: studioState.artStyle,
        whiteBorder: studioState.whiteBorder,
        showCaption: studioState.showCaption,
        transparentBg: false,
      },
      0.18
    );
    ctx.drawImage(temp, pad + col * (cell + pad), headerH + pad + row * (cell + pad));
  });

  return canvas.toDataURL('image/png');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function bindStudioEvents() {
  const modal = document.getElementById('modal-sticker-studio');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeStickerStudio();
  });

  document.getElementById('btn-close-sticker-studio')?.addEventListener('click', closeStickerStudio);

  document.getElementById('sticker-theme-pills')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-theme]');
    if (!btn) return;
    studioState.themeId = btn.dataset.theme;
    modal.querySelectorAll('#sticker-theme-pills .sticker-pill').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
    });
    buildGridCanvases();
  });

  document.getElementById('sticker-crop-segment')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-crop]');
    if (!btn) return;
    studioState.cropMode = btn.dataset.crop;
    modal.querySelectorAll('#sticker-crop-segment .sticker-seg-btn').forEach((b) => {
      b.classList.toggle('is-active', b === btn);
    });
  });

  document.getElementById('sticker-art-style')?.addEventListener('change', (e) => {
    studioState.artStyle = e.target.value;
  });
  document.getElementById('sticker-white-border')?.addEventListener('change', (e) => {
    studioState.whiteBorder = Boolean(e.target.checked);
  });
  document.getElementById('sticker-show-caption')?.addEventListener('change', (e) => {
    studioState.showCaption = Boolean(e.target.checked);
  });

  document.getElementById('sticker-photo-input')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      loadPhotoIntoStudio(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  });

  document.getElementById('sticker-preview-grid')?.addEventListener('click', async (e) => {
    const btn = e.target.closest('.sticker-mini-btn');
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    const action = btn.dataset.action;
    const theme = getCurrentTheme();
    const item = theme.items[idx];
    if (!item) return;

    if (action === 'gif') {
      const blob = generateSingleGifBlob(idx);
      downloadBlob(blob, `CatchPet_${theme.id}_${item.id}.gif`);
      const badge = document.getElementById('sticker-sparkle-badge');
      if (badge) badge.textContent = formatSparkleBadge(`已导出透明 GIF「${item.caption}」`);
      studioState.showToast?.(`已导出透明动态 GIF「${item.caption}」`);
    } else if (action === 'copy') {
      const cv = modal.querySelector(`canvas[data-idx="${idx}"]`);
      if (cv && navigator.clipboard && window.ClipboardItem) {
        cv.toBlob(async (blob) => {
          if (!blob) return;
          try {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
            studioState.showToast?.(`已复制贴纸「${item.caption}」到剪贴板`);
          } catch {
            downloadBlob(blob, `CatchPet_${theme.id}_${item.id}.png`);
            studioState.showToast?.(`浏览器不支持直接复制，已下载 PNG`);
          }
        });
      }
    }
  });

  document.getElementById('btn-export-sticker-poster')?.addEventListener('click', () => {
    const dataUrl = renderPosterDataUrl(1.2);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `CatchPet_StickerPoster_${studioState.themeId}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    const badge = document.getElementById('sticker-sparkle-badge');
    if (badge) badge.textContent = formatSparkleBadge('已导出 3×3 高清海报');
    studioState.showToast?.('已导出 3×3 表情包高清海报');
  });

  document.getElementById('btn-save-sticker-pack')?.addEventListener('click', (e) => {
    const theme = getCurrentTheme();
    const posterThumb = renderPosterDataUrl(0.62);
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const pack = {
      id: `stk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      themeId: theme.id,
      themeLabel: theme.label,
      cropMode: studioState.cropMode,
      artStyle: studioState.artStyle,
      createdAt: Date.now(),
      sparkleTime: `${hh}:${mm}`,
      posterDataUrl: posterThumb,
      accent: theme.accent,
    };
    saveStickerPackRecord(pack);
    const badge = document.getElementById('sticker-sparkle-badge');
    if (badge) badge.textContent = formatSparkleBadge('已存为图鉴资产');
    triggerFlightArc(e.currentTarget, '[data-tab="dex"]', theme.accent);
    studioState.showToast?.(formatSparkleBadge(`${theme.label}表情包已存为图鉴资产`));
    studioState.onPackSaved?.(pack);
  });

  // Detail modal close
  const detailModal = document.getElementById('modal-sticker-detail');
  detailModal?.addEventListener('click', (e) => {
    if (e.target === detailModal) detailModal.hidden = true;
  });
  document.getElementById('btn-close-sticker-detail')?.addEventListener('click', () => {
    if (detailModal) detailModal.hidden = true;
  });
}

function loadPhotoIntoStudio(dataUrl) {
  if (!dataUrl) return;
  studioState.sourceDataUrl = dataUrl;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    studioState.sourceImage = img;
  };
  img.src = dataUrl;
}

export function initStickerStudio(options = {}) {
  studioState.onPackSaved = options.onPackSaved || null;
  studioState.getDefaultPhoto = options.getDefaultPhoto || null;
  studioState.showToast = options.showToast || null;
  ensureStudioModalDOM();
}

export function openStickerStudio(photoUrl = '') {
  ensureStudioModalDOM();
  const modal = document.getElementById('modal-sticker-studio');
  if (!modal) return;
  const candidate = photoUrl || studioState.getDefaultPhoto?.() || studioState.sourceDataUrl;
  if (candidate) loadPhotoIntoStudio(candidate);
  buildGridCanvases();
  modal.hidden = false;
  startPreviewLoop();
}

export function closeStickerStudio() {
  const modal = document.getElementById('modal-sticker-studio');
  if (modal) modal.hidden = true;
  stopPreviewLoop();
}

export function renderSavedStickersWall(container, onChange) {
  if (!container) return;
  const packs = loadStickerPacks();
  if (!packs.length) {
    container.innerHTML = `
      <div class="dex-empty-state liquid-glass-surface">
        <div class="dex-empty-icon">🐾</div>
        <h3>还没有专属招财猫动态表情包</h3>
        <p>本地 0 成本一键生成 9 宫格动态贴纸，支持透明 GIF 导出与 3×3 海报。</p>
        <button type="button" class="btn-liquid-primary" id="btn-empty-open-sticker">立即制作动态表情包</button>
      </div>
    `;
    container.querySelector('#btn-empty-open-sticker')?.addEventListener('click', () => openStickerStudio());
    return;
  }

  container.innerHTML = packs
    .map(
      (p) => `
      <article class="sticker-pack-card liquid-glass-surface" data-pack-id="${p.id}" style="--card-accent:${p.accent || '#FF9E64'}">
        <div class="sticker-pack-thumb">
          <img src="${p.posterDataUrl}" alt="${p.themeLabel}表情包" loading="lazy" />
        </div>
        <div class="sticker-pack-info">
          <div class="sticker-pack-name">${p.themeLabel} · 9 枚动态表情</div>
          <div class="sparkle-badge">✦ 已存为资产 · ${p.sparkleTime || '刚刚'}</div>
        </div>
      </article>
    `
    )
    .join('');

  container.querySelectorAll('.sticker-pack-card').forEach((card) => {
    card.addEventListener('click', () => {
      const pack = packs.find((x) => x.id === card.dataset.packId);
      if (pack) openStickerPackDetail(pack, onChange);
    });
  });
}

function openStickerPackDetail(pack, onChange) {
  ensureStudioModalDOM();
  const detailModal = document.getElementById('modal-sticker-detail');
  if (!detailModal) return;
  const titleEl = document.getElementById('sticker-detail-title');
  const metaEl = document.getElementById('sticker-detail-meta');
  const imgEl = document.getElementById('sticker-detail-poster');
  if (titleEl) titleEl.textContent = `${pack.themeLabel} · 招财猫动态表情包`;
  if (metaEl) metaEl.textContent = `✦ 已存为图鉴资产 · ${pack.sparkleTime || ''}`;
  if (imgEl) imgEl.src = pack.posterDataUrl;

  const dlBtn = document.getElementById('btn-download-detail-poster');
  if (dlBtn) {
    dlBtn.onclick = () => {
      const a = document.createElement('a');
      a.href = pack.posterDataUrl;
      a.download = `CatchPet_Sticker_${pack.themeId}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };
  }
  const delBtn = document.getElementById('btn-delete-sticker-pack');
  if (delBtn) {
    delBtn.onclick = () => {
      deleteStickerPackRecord(pack.id);
      detailModal.hidden = true;
      onChange?.();
    };
  }
  detailModal.hidden = false;
}
