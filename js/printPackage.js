import {
  CARD_LOGICAL_W,
  CARD_LOGICAL_H,
  getCardDisplayTitle,
  isLandscapeBackCard,
  loadImageCached,
  renderCardFrontToCanvas,
  renderCardBackToCanvas
} from './cardRenderer.js?v=20261130c';

// ═══════════════════════════════════════════════════════════════
// 抓宠大作战 Web 端 · 印厂级分层工程包导出引擎 (600 DPI · 3mm 出血)
// 1:1 对齐 iOS PrintPackageExporter.swift 规格：
//   - 成品尺寸：63mm × 88mm，圆角 R = 3.0mm
//   - 四边出血：各外扩 3mm -> 画布 69mm × 94mm @ 600 DPI = 1630 × 2220 px
//   - 1D 边缘外延出血（Edge-Clamp），杜绝放大重影与白边
//   - 标准 Adobe Photoshop .psd (RGBA 8-bit, 600 DPI, Unicode 图层名, PackBits 压缩)
//   - 双面 PSD + 8 张 600 DPI 独立 PNG + 印厂说明 TXT 打包为 .zip
// ═══════════════════════════════════════════════════════════════

export const PRINT_DPI = 600;
export const PRINT_PX_PER_METER = 23622; // round(600 / 0.0254)
export const PRINT_BLEED_PX = 71;        // 3.0mm @ 600 DPI
export const PRINT_TRIM_W = 1488;        // 63.0mm @ 600 DPI
export const PRINT_TRIM_H = 2078;        // 88.0mm @ 600 DPI
export const PRINT_FULL_W = PRINT_TRIM_W + PRINT_BLEED_PX * 2; // 1630
export const PRINT_FULL_H = PRINT_TRIM_H + PRINT_BLEED_PX * 2; // 2220
export const PRINT_CORNER_R = 71;        // R = 3.0mm @ 600 DPI

export const PRINT_CRAFT_PRESETS = [
  {
    id: 'holoFlash',
    name: '镭射闪卡 + 局部逆向光油（推荐）',
    badge: '印厂首选',
    desc: '宠物主体、文字与角标 100% 实白墨垫底防透底，背景留空透出镭射彩虹闪光，金属边框与星芒叠加局部 UV 浮雕光油。'
  },
  {
    id: 'matteSpotUV',
    name: '哑膜特种卡 + 局部亮油浮雕',
    badge: '高级磨砂',
    desc: '全幅满版 100% 实白墨垫底，适合黑卡/哑膜铜版纸印刷，金属框与宠物边缘局部光油提亮呈现立体触感。'
  },
  {
    id: 'foilGold',
    name: '烫金浮雕典藏卡（金边高光）',
    badge: '典藏工艺',
    desc: '主体实白垫底防偏色，金属外框、标题与能量徽章区域满版光油/烫金专色，适合宝可梦全图 SR/SAR 风格。'
  }
];

function crc32Bytes(u8) {
  let c = 0xffffffff;
  for (let i = 0; i < u8.length; i += 1) {
    c ^= u8[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

async function canvasTo600DpiPngBytes(canvas) {
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('PNG 编码失败');
  const ab = await blob.arrayBuffer();
  const u8 = new Uint8Array(ab);
  if (u8.length < 40 || u8[0] !== 0x89 || u8[1] !== 0x50) return u8;

  // Inject pHYs chunk (23622 px/m = 600 DPI) immediately after IHDR (offset 33)
  const chunk = new Uint8Array(21);
  const dv = new DataView(chunk.buffer);
  dv.setUint32(0, 9, false);
  chunk[4] = 0x70; chunk[5] = 0x48; chunk[6] = 0x59; chunk[7] = 0x73;
  dv.setUint32(8, PRINT_PX_PER_METER, false);
  dv.setUint32(12, PRINT_PX_PER_METER, false);
  chunk[16] = 1;
  dv.setUint32(17, crc32Bytes(chunk.subarray(4, 17)), false);

  const out = new Uint8Array(u8.length + chunk.length);
  out.set(u8.subarray(0, 33), 0);
  out.set(chunk, 33);
  out.set(u8.subarray(33), 33 + chunk.length);
  return out;
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, rad);
  } else {
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }
}

/**
 * 1D 边缘像素外延出血（Edge-Clamp Bleed）
 * 将成品 1488×2078 内的最外圈有效像素（回缩圆角安全内距 6px）水平+垂直延展到 1630×2220，
 * 再将高清成品贴回中心，彻底消除双影/重影/白边，并保留成品区 100% 原始清晰度。
 */
function buildEdgeClampedBleedCanvas(trimCanvas) {
  const fullW = PRINT_FULL_W;
  const fullH = PRINT_FULL_H;
  const bleed = PRINT_BLEED_PX;
  const tw = trimCanvas.width;
  const th = trimCanvas.height;

  const srcCtx = trimCanvas.getContext('2d', { willReadFrequently: true });
  const srcData = srcCtx.getImageData(0, 0, tw, th).data;

  // 为了避免圆角透明像素被拉入出血区，先在四个角内缩 76px 采样边缘有效边框颜色
  const cornerSafe = Math.min(PRINT_CORNER_R + 6, Math.floor(tw * 0.12));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = fullW;
  outCanvas.height = fullH;
  const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
  const outImg = outCtx.createImageData(fullW, fullH);
  const dst = outImg.data;

  const sampleOpaquePixel = (sx, sy) => {
    let cx = Math.max(0, Math.min(tw - 1, sx));
    let cy = Math.max(0, Math.min(th - 1, sy));
    let idx = (cy * tw + cx) * 4;
    if (srcData[idx + 3] >= 245) return idx;
    // 若落在圆角透明区域，向内回缩到不透明金属框像素
    if (cx < cornerSafe && cy < cornerSafe) {
      cx = cornerSafe;
      cy = 4;
    } else if (cx >= tw - cornerSafe && cy < cornerSafe) {
      cx = tw - cornerSafe - 1;
      cy = 4;
    } else if (cx < cornerSafe && cy >= th - cornerSafe) {
      cx = cornerSafe;
      cy = th - 5;
    } else if (cx >= tw - cornerSafe && cy >= th - cornerSafe) {
      cx = tw - cornerSafe - 1;
      cy = th - 5;
    } else {
      cx = Math.max(4, Math.min(tw - 5, cx));
      cy = Math.max(4, Math.min(th - 5, cy));
    }
    idx = (cy * tw + cx) * 4;
    return idx;
  };

  for (let y = 0; y < fullH; y += 1) {
    const sy = Math.max(0, Math.min(th - 1, y - bleed));
    const rowOff = y * fullW;
    for (let x = 0; x < fullW; x += 1) {
      const sx = Math.max(0, Math.min(tw - 1, x - bleed));
      const sIdx = sampleOpaquePixel(sx, sy);
      const dIdx = (rowOff + x) * 4;
      dst[dIdx] = srcData[sIdx];
      dst[dIdx + 1] = srcData[sIdx + 1];
      dst[dIdx + 2] = srcData[sIdx + 2];
      dst[dIdx + 3] = 255;
    }
  }
  outCtx.putImageData(outImg, 0, 0);

  // 将成品图无损覆写到中央（保持圆角以内 100% 原貌）
  outCtx.drawImage(trimCanvas, bleed, bleed, PRINT_TRIM_W, PRINT_TRIM_H);
  return outCanvas;
}

/**
 * 在成品坐标系 (1488×2078) 中绘制正面或背面的宠物抠图剪影（带纯色填充），用于精确生成白墨层与光油层。
 */
function drawCutoutSilhouetteInTrim(ctx, card, cutoutImg, { isBack = false, fillColor = '#00e5ff' } = {}) {
  if (!cutoutImg || !(cutoutImg.naturalWidth || cutoutImg.width)) return;

  const scaleX = PRINT_TRIM_W / CARD_LOGICAL_W;
  const scaleY = PRINT_TRIM_H / CARD_LOGICAL_H;

  // 创建临时离屏 canvas 着色剪影
  const sil = document.createElement('canvas');
  sil.width = PRINT_TRIM_W;
  sil.height = PRINT_TRIM_H;
  const sctx = sil.getContext('2d');
  sctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);

  const iw = cutoutImg.naturalWidth || cutoutImg.width;
  const ih = cutoutImg.naturalHeight || cutoutImg.height;

  if (!isBack) {
    // 严格复用 cardRenderer.js 正面破框宠物的精确坐标算法
    const plate = { x: 10, y: 10, w: CARD_LOGICAL_W - 20, h: CARD_LOGICAL_H - 20, r: 13.5 };
    const artRect = { x: 20, y: 49, w: 286, h: 184 };
    roundRectPath(sctx, plate.x, plate.y, plate.w, plate.h, plate.r);
    sctx.clip();

    const aspect = iw / Math.max(1, ih);
    const maxPopW = artRect.w * 1.04;
    let baseW;
    let baseH;
    if (aspect < 0.78) {
      const rawH = artRect.h * 1.15;
      baseW = Math.min(maxPopW, rawH * aspect);
      baseH = baseW / aspect;
    } else if (aspect < 1.12) {
      const rawH = artRect.h * 1.13;
      baseW = Math.min(maxPopW, rawH * aspect);
      baseH = Math.min(artRect.h * 1.16, baseW / aspect);
    } else {
      baseW = maxPopW;
      baseH = Math.min(artRect.h * 1.14, baseW / aspect);
      baseW = baseH * aspect;
    }
    const userScale = Math.max(0.55, Math.min(2.1, Number(card.subjectScale || 1)));
    const drawW = baseW * userScale;
    const drawH = baseH * userScale;
    const ox = Number(card.subjectOffsetX || 0) * artRect.w;
    const oy = Number(card.subjectOffsetY || 0) * artRect.h;
    const dx = artRect.x + (artRect.w - drawW) * 0.5 + ox;
    const dy = artRect.y + artRect.h - drawH + 5 + oy;
    sctx.drawImage(cutoutImg, dx, dy, drawW, drawH);
  } else if ((card.cardBackStyle || 'fullArtPet') === 'fullArtPet') {
    const plate = { x: 10, y: 10, w: CARD_LOGICAL_W - 20, h: CARD_LOGICAL_H - 20, r: 11 };
    roundRectPath(sctx, plate.x, plate.y, plate.w, plate.h, plate.r);
    sctx.clip();

    const isLand = isLandscapeBackCard(card, cutoutImg);
    if (isLand) {
      sctx.translate(CARD_LOGICAL_W * 0.5, CARD_LOGICAL_H * 0.5);
      sctx.rotate(-Math.PI * 0.5);
      sctx.translate(-CARD_LOGICAL_H * 0.5, -CARD_LOGICAL_W * 0.5);
    }
    const BW = isLand ? CARD_LOGICAL_H : CARD_LOGICAL_W;
    const BH = isLand ? CARD_LOGICAL_W : CARD_LOGICAL_H;
    const backOx = Math.max(-0.5, Math.min(0.5, Number(card.backSubjectOffsetX || 0)));
    const backOy = Math.max(-0.5, Math.min(0.5, Number(card.backSubjectOffsetY || 0)));
    const backSc = Math.max(0.6, Math.min(2.2, Number(card.backSubjectScale || 1)));
    const availW = BW - 42;
    const availH = BH - (isLand ? 58 : 78);
    const fitScale = Math.min(availW / iw, availH / ih) * backSc;
    const dw = iw * fitScale;
    const dh = ih * fitScale;
    const dx = (BW - dw) * 0.5 + backOx * BW;
    const dy = (BH - dh) * 0.5 + (isLand ? 2 : -2) + backOy * BH;
    sctx.drawImage(cutoutImg, dx, dy, dw, dh);
  }

  sctx.setTransform(1, 0, 0, 1, 0, 0);
  sctx.globalCompositeOperation = 'source-in';
  sctx.fillStyle = fillColor;
  sctx.fillRect(0, 0, PRINT_TRIM_W, PRINT_TRIM_H);

  ctx.drawImage(sil, PRINT_BLEED_PX, PRINT_BLEED_PX);
}

/**
 * 生成 02_白墨层_WhiteInk (专色品红 #FF00AA 示意，100% 实白区不透底，透明区透出镭射闪光)
 */
function buildWhiteInkCanvas(card, cutoutImg, { isBack = false, craft = 'holoFlash' } = {}) {
  const c = document.createElement('canvas');
  c.width = PRINT_FULL_W;
  c.height = PRINT_FULL_H;
  const ctx = c.getContext('2d');
  const spotColor = '#ff00aa'; // 印厂通用专色白墨示意色（100% 品红）

  if (craft === 'matteSpotUV') {
    ctx.fillStyle = spotColor;
    ctx.fillRect(0, 0, PRINT_FULL_W, PRINT_FULL_H);
    return c;
  }

  const sx = PRINT_TRIM_W / CARD_LOGICAL_W;
  const sy = PRINT_TRIM_H / CARD_LOGICAL_H;
  const bx = PRINT_BLEED_PX;
  const by = PRINT_BLEED_PX;

  ctx.save();
  ctx.fillStyle = spotColor;

  if (!isBack) {
    // 1. 顶部标题区 + 能量球
    roundRectPath(ctx, bx + 14 * sx, by + 16 * sy, (CARD_LOGICAL_W - 28) * sx, 28 * sy, 10 * sx);
    ctx.fill();

    // 2. 下半部文字技能区（品种丝带 + 特性 + 招式 + 档案条 + 语录 + 版权）100% 实白确保字迹锐利
    roundRectPath(ctx, bx + 15 * sx, by + 236 * sy, (CARD_LOGICAL_W - 30) * sx, 206 * sy, 12 * sx);
    ctx.fill();

    // 3. 宠物主体剪影 100% 实白垫底（精确对齐破框坐标）
    drawCutoutSilhouetteInTrim(ctx, card, cutoutImg, { isBack: false, fillColor: spotColor });
  } else {
    // 背面：宠物主体 + 顶部铭牌 + 底部抓宠球/印章/二维码区域 100% 实白垫底，背景透镭射
    drawCutoutSilhouetteInTrim(ctx, card, cutoutImg, { isBack: true, fillColor: spotColor });

    const isLand = isLandscapeBackCard(card, cutoutImg);
    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(sx, sy);
    if (isLand && (card.cardBackStyle || 'fullArtPet') === 'fullArtPet') {
      ctx.translate(CARD_LOGICAL_W * 0.5, CARD_LOGICAL_H * 0.5);
      ctx.rotate(-Math.PI * 0.5);
      ctx.translate(-CARD_LOGICAL_H * 0.5, -CARD_LOGICAL_W * 0.5);
    }
    const BW = isLand && (card.cardBackStyle || 'fullArtPet') === 'fullArtPet' ? CARD_LOGICAL_H : CARD_LOGICAL_W;
    const BH = isLand && (card.cardBackStyle || 'fullArtPet') === 'fullArtPet' ? CARD_LOGICAL_W : CARD_LOGICAL_H;

    // 顶部文字铭牌实白
    roundRectPath(ctx, 18, 18, BW - 36, 22, 6);
    ctx.fill();
    // 底部印章 + 抓宠球 + 二维码保护区实白
    roundRectPath(ctx, 18, BH - 66, BW - 36, 50, 10);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
  return c;
}

/**
 * 生成 03_光油层_SpotUV (专色青 #00D4FF 示意，局部 UV 浮雕 / 逆向光油；自动避开背面二维码与徽章防止扫码失真)
 */
function buildSpotUVCanvas(card, cutoutImg, { isBack = false, craft = 'holoFlash' } = {}) {
  const c = document.createElement('canvas');
  c.width = PRINT_FULL_W;
  c.height = PRINT_FULL_H;
  const ctx = c.getContext('2d');
  const uvColor = '#00d4ff'; // 印厂通用专色光油示意色（100% 青）

  const sx = PRINT_TRIM_W / CARD_LOGICAL_W;
  const sy = PRINT_TRIM_H / CARD_LOGICAL_H;
  const bx = PRINT_BLEED_PX;
  const by = PRINT_BLEED_PX;

  ctx.save();

  // 1. 外围金属边框局部光油（含 3mm 出血，采用 evenodd 挖空内芯）
  ctx.fillStyle = uvColor;
  ctx.beginPath();
  ctx.rect(0, 0, PRINT_FULL_W, PRINT_FULL_H);
  const innerInsetX = bx + 10 * sx;
  const innerInsetY = by + 10 * sy;
  const innerW = (CARD_LOGICAL_W - 20) * sx;
  const innerH = (CARD_LOGICAL_H - 20) * sy;
  roundRectPath(ctx, innerInsetX, innerInsetY, innerW, innerH, 13.5 * sx);
  ctx.fill('evenodd');

  if (!isBack) {
    // 2. 正面原画框内框描边浮雕
    ctx.strokeStyle = uvColor;
    ctx.lineWidth = Math.round(3.5 * sx);
    roundRectPath(ctx, bx + 19 * sx, by + 48 * sy, 288 * sx, 186 * sy, 9 * sx);
    ctx.stroke();

    // 3. 顶部能量球高亮光油
    ctx.fillStyle = uvColor;
    ctx.beginPath();
    ctx.arc(bx + 294 * sx, by + 29 * sy, 13.5 * sx, 0, Math.PI * 2);
    ctx.fill();

    // 4. 宝可梦 SR/SAR 风格精细指纹理斜纹（仅在原画框内，排除宠物剪影）
    if (craft === 'holoFlash' || craft === 'foilGold') {
      ctx.save();
      roundRectPath(ctx, bx + 20 * sx, by + 49 * sy, 286 * sx, 184 * sy, 8 * sx);
      ctx.clip();
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.78)';
      ctx.lineWidth = Math.max(3, Math.round(1.1 * sx));
      const step = Math.round(4.6 * sx);
      for (let d = -PRINT_TRIM_H; d < PRINT_TRIM_W + PRINT_TRIM_H; d += step) {
        ctx.beginPath();
        ctx.moveTo(bx + d, by + 49 * sy);
        ctx.lineTo(bx + d - 184 * sy * 0.65, by + 233 * sy);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. 宠物主体边缘浮雕提亮（保留主体清透，可选轻浮雕）
    if (craft === 'matteSpotUV') {
      drawCutoutSilhouetteInTrim(ctx, card, cutoutImg, { isBack: false, fillColor: uvColor });
    }
  } else {
    // 背面：内框浮雕细线 + 背景轻纹理，严禁覆盖底部二维码和抓宠球徽章（已通过 destination-out 清除）
    ctx.strokeStyle = uvColor;
    ctx.lineWidth = Math.round(2.4 * sx);
    roundRectPath(ctx, bx + 16 * sx, by + 16 * sy, (CARD_LOGICAL_W - 32) * sx, (CARD_LOGICAL_H - 32) * sy, 8 * sx);
    ctx.stroke();

    if (craft === 'holoFlash' || craft === 'foilGold') {
      ctx.save();
      roundRectPath(ctx, bx + 16 * sx, by + 16 * sy, (CARD_LOGICAL_W - 32) * sx, (CARD_LOGICAL_H - 32) * sy, 8 * sx);
      ctx.clip();
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.55)';
      ctx.lineWidth = Math.max(3, Math.round(1.0 * sx));
      const step = Math.round(6.0 * sx);
      for (let d = -PRINT_TRIM_H; d < PRINT_TRIM_W + PRINT_TRIM_H; d += step) {
        ctx.beginPath();
        ctx.moveTo(bx + d, by);
        ctx.lineTo(bx + d - PRINT_TRIM_H * 0.55, by + PRINT_TRIM_H);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 精确擦除底部抓宠球徽章 + 铭牌 + 二维码区域的光油，防止印后反光导致无法扫码
    const isLand = isLandscapeBackCard(card, cutoutImg);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000000';
    ctx.translate(bx, by);
    ctx.scale(sx, sy);
    if (isLand && (card.cardBackStyle || 'fullArtPet') === 'fullArtPet') {
      ctx.translate(CARD_LOGICAL_W * 0.5, CARD_LOGICAL_H * 0.5);
      ctx.rotate(-Math.PI * 0.5);
      ctx.translate(-CARD_LOGICAL_H * 0.5, -CARD_LOGICAL_W * 0.5);
    }
    const BW = isLand && (card.cardBackStyle || 'fullArtPet') === 'fullArtPet' ? CARD_LOGICAL_H : CARD_LOGICAL_W;
    const BH = isLand && (card.cardBackStyle || 'fullArtPet') === 'fullArtPet' ? CARD_LOGICAL_W : CARD_LOGICAL_H;
    // 清除底部 70pt 高保护带（含二维码、印章、抓宠球）
    ctx.fillRect(14, BH - 70, BW - 28, 60);
    // 同时清除背面宠物主体内部光油，避免遮脸
    ctx.restore();

    if (craft === 'holoFlash') {
      const clearSil = document.createElement('canvas');
      clearSil.width = PRINT_FULL_W;
      clearSil.height = PRINT_FULL_H;
      drawCutoutSilhouetteInTrim(clearSil.getContext('2d'), card, cutoutImg, { isBack: true, fillColor: '#000000' });
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.drawImage(clearSil, 0, 0);
      ctx.restore();
    }
  }

  ctx.restore();
  return c;
}

/**
 * 生成 04_刀模线_CutContour_请勿印刷 (63×88mm 成品裁切圆角框 R=3mm + 四角裁切角线 + 3mm 安全线)
 */
function buildCutContourCanvas() {
  const c = document.createElement('canvas');
  c.width = PRINT_FULL_W;
  c.height = PRINT_FULL_H;
  const ctx = c.getContext('2d');

  // 1. 成品刀模实线（亮品红 #FF0055，63×88mm R=3mm）
  ctx.strokeStyle = '#ff0055';
  ctx.lineWidth = 4;
  roundRectPath(ctx, PRINT_BLEED_PX, PRINT_BLEED_PX, PRINT_TRIM_W, PRINT_TRIM_H, PRINT_CORNER_R);
  ctx.stroke();

  // 2. 内缩 2mm 安全文字参考虚线（青绿）
  const safeInset = 47; // ~2mm @ 600 DPI
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 230, 160, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([14, 10]);
  roundRectPath(
    ctx,
    PRINT_BLEED_PX + safeInset,
    PRINT_BLEED_PX + safeInset,
    PRINT_TRIM_W - safeInset * 2,
    PRINT_TRIM_H - safeInset * 2,
    Math.max(12, PRINT_CORNER_R - 20)
  );
  ctx.stroke();
  ctx.restore();

  // 3. 四角出血区裁切十字标线
  ctx.strokeStyle = '#ff0055';
  ctx.lineWidth = 3;
  const m = PRINT_BLEED_PX;
  const len = 36;
  const corners = [
    [m, m, -1, -1],
    [PRINT_FULL_W - m, m, 1, -1],
    [m, PRINT_FULL_H - m, -1, 1],
    [PRINT_FULL_W - m, PRINT_FULL_H - m, 1, 1]
  ];
  corners.forEach(([cx, cy, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(cx + dx * 12, cy);
    ctx.lineTo(cx + dx * (12 + len), cy);
    ctx.moveTo(cx, cy + dy * 12);
    ctx.lineTo(cx, cy + dy * (12 + len));
    ctx.stroke();
  });

  return c;
}

// ═══════════════════════════════════════════════════════════════
// 纯 JS Adobe Photoshop .psd 二进制编码器 (v1, RGBA 8-bit, PackBits RLE, 600 DPI)
// ═══════════════════════════════════════════════════════════════

class BinaryWriter {
  constructor(initialCap = 65536) {
    this.buf = new Uint8Array(initialCap);
    this.dv = new DataView(this.buf.buffer);
    this.pos = 0;
  }
  ensure(extra) {
    if (this.pos + extra <= this.buf.length) return;
    let next = this.buf.length * 2;
    while (next < this.pos + extra) next *= 2;
    const grown = new Uint8Array(next);
    grown.set(this.buf.subarray(0, this.pos));
    this.buf = grown;
    this.dv = new DataView(this.buf.buffer);
  }
  u8(v) { this.ensure(1); this.buf[this.pos++] = v & 0xff; }
  u16(v) { this.ensure(2); this.dv.setUint16(this.pos, v, false); this.pos += 2; }
  i16(v) { this.ensure(2); this.dv.setInt16(this.pos, v, false); this.pos += 2; }
  u32(v) { this.ensure(4); this.dv.setUint32(this.pos, v >>> 0, false); this.pos += 4; }
  i32(v) { this.ensure(4); this.dv.setInt32(this.pos, v, false); this.pos += 4; }
  ascii(str) {
    this.ensure(str.length);
    for (let i = 0; i < str.length; i += 1) this.buf[this.pos++] = str.charCodeAt(i) & 0x7f;
  }
  bytes(u8) {
    this.ensure(u8.length);
    this.buf.set(u8, this.pos);
    this.pos += u8.length;
  }
  padToEven() {
    if (this.pos % 2 !== 0) this.u8(0);
  }
  toUint8Array() {
    return this.buf.subarray(0, this.pos);
  }
}

function packBitsRow(row) {
  const n = row.length;
  const out = [];
  let i = 0;
  while (i < n) {
    // Check run of identical bytes
    let run = 1;
    while (i + run < n && run < 128 && row[i + run] === row[i]) run += 1;
    if (run >= 3) {
      out.push((257 - run) & 0xff, row[i]);
      i += run;
    } else {
      const start = i;
      let lit = 0;
      while (i < n && lit < 128) {
        if (i + 2 < n && row[i] === row[i + 1] && row[i] === row[i + 2]) break;
        i += 1;
        lit += 1;
      }
      out.push((lit - 1) & 0xff);
      for (let k = 0; k < lit; k += 1) out.push(row[start + k]);
    }
  }
  return Uint8Array.from(out);
}

function encodeChannelPackBits(rgba, width, height, channelIndex) {
  const rowBuf = new Uint8Array(width);
  const rowCounts = new Uint16Array(height);
  const compressedRows = new Array(height);
  let totalBytes = 0;

  for (let y = 0; y < height; y += 1) {
    const base = y * width * 4 + channelIndex;
    for (let x = 0; x < width; x += 1) {
      rowBuf[x] = rgba[base + x * 4];
    }
    const packed = packBitsRow(rowBuf);
    compressedRows[y] = packed;
    rowCounts[y] = packed.length;
    totalBytes += packed.length;
  }

  const out = new Uint8Array(2 + height * 2 + totalBytes);
  const dv = new DataView(out.buffer);
  dv.setUint16(0, 1, false); // Compression = 1 (RLE PackBits)
  for (let y = 0; y < height; y += 1) {
    dv.setUint16(2 + y * 2, rowCounts[y], false);
  }
  let off = 2 + height * 2;
  for (let y = 0; y < height; y += 1) {
    out.set(compressedRows[y], off);
    off += compressedRows[y].length;
  }
  return out;
}

function buildLayeredPSD(width, height, layers) {
  // layers: [{ name, asciiName, canvas, visible }] ordered bottom-to-top
  const w = new BinaryWriter(2 * 1024 * 1024);

  // 1. File Header (26 bytes)
  w.ascii('8BPS');
  w.u16(1);       // Version 1
  w.u32(0); w.u16(0); // Reserved 6 bytes
  w.u16(4);       // 4 channels (RGBA)
  w.u32(height);
  w.u32(width);
  w.u16(8);       // 8-bit depth
  w.u16(3);       // RGB color mode

  // 2. Color Mode Data Section (empty)
  w.u32(0);

  // 3. Image Resources Section (600 DPI ResolutionInfo resource ID 1005)
  const res = new BinaryWriter(64);
  res.ascii('8BIM');
  res.u16(1005); // ResolutionInfo
  res.u16(0);    // Empty Pascal name (2 bytes)
  res.u32(16);   // Resource size = 16 bytes
  res.u32(PRINT_DPI << 16); // hRes fixed 16.16
  res.u16(1);    // hResUnit = pixels per inch
  res.u16(2);    // widthUnit = cm
  res.u32(PRINT_DPI << 16); // vRes fixed 16.16
  res.u16(1);    // vResUnit = pixels per inch
  res.u16(2);    // heightUnit = cm
  const resBytes = res.toUint8Array();
  w.u32(resBytes.length);
  w.bytes(resBytes);

  // 4. Layer and Mask Information Section
  const layerDataList = layers.map((layer) => {
    const rgba = layer.canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
    // PSD channels for each layer: A(-1), R(0), G(1), B(2)
    return {
      meta: layer,
      channels: [
        { id: -1, data: encodeChannelPackBits(rgba, width, height, 3) },
        { id: 0, data: encodeChannelPackBits(rgba, width, height, 0) },
        { id: 1, data: encodeChannelPackBits(rgba, width, height, 1) },
        { id: 2, data: encodeChannelPackBits(rgba, width, height, 2) }
      ]
    };
  });

  const layerInfo = new BinaryWriter(1024 * 1024);
  layerInfo.i16(-layers.length); // Negative count tells Photoshop first alpha is transparency

  for (const item of layerDataList) {
    layerInfo.i32(0);      // top
    layerInfo.i32(0);      // left
    layerInfo.i32(height); // bottom
    layerInfo.i32(width);  // right
    layerInfo.u16(4);      // 4 channels
    for (const ch of item.channels) {
      layerInfo.i16(ch.id);
      layerInfo.u32(ch.data.length);
    }
    layerInfo.ascii('8BIM');
    layerInfo.ascii('norm');
    layerInfo.u8(255); // opacity
    layerInfo.u8(0);   // clipping
    layerInfo.u8(item.meta.visible === false ? 2 : 0); // flags: bit 1 = hidden
    layerInfo.u8(0);   // filler

    // Extra data: mask(0) + blending ranges(0) + Pascal name (padded to 4 bytes) + Unicode name ('luni')
    const extra = new BinaryWriter(256);
    extra.u32(0); // layer mask data
    extra.u32(0); // blending ranges
    const asciiName = (item.meta.asciiName || 'Layer').slice(0, 60);
    extra.u8(asciiName.length);
    extra.ascii(asciiName);
    while ((1 + asciiName.length + (extra.pos - 8 - 1 - asciiName.length)) % 4 !== 0) {
      extra.u8(0);
    }
    // Unicode Layer Name ('luni') so Photoshop shows exact Chinese names!
    const uName = item.meta.name || asciiName;
    extra.ascii('8BIM');
    extra.ascii('luni');
    const luniLen = 4 + uName.length * 2;
    const luniPadded = (luniLen + 3) & ~3;
    extra.u32(luniPadded);
    extra.u32(uName.length);
    for (let i = 0; i < uName.length; i += 1) {
      extra.u16(uName.charCodeAt(i));
    }
    for (let p = luniLen; p < luniPadded; p += 1) extra.u8(0);

    const extraBytes = extra.toUint8Array();
    layerInfo.u32(extraBytes.length);
    layerInfo.bytes(extraBytes);
  }

  for (const item of layerDataList) {
    for (const ch of item.channels) {
      layerInfo.bytes(ch.data);
    }
  }
  layerInfo.padToEven();
  const layerInfoBytes = layerInfo.toUint8Array();

  const lmSection = new BinaryWriter(layerInfoBytes.length + 16);
  lmSection.u32(layerInfoBytes.length);
  lmSection.bytes(layerInfoBytes);
  lmSection.u32(0); // Global layer mask info (empty)
  const lmBytes = lmSection.toUint8Array();

  w.u32(lmBytes.length);
  w.bytes(lmBytes);

  // 5. Composite Image Data (Merged preview = base artwork layer)
  const baseRgba = layers[0].canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, width, height).data;
  const rowBuf = new Uint8Array(width);
  const allCounts = new Uint16Array(height * 4);
  const allPacked = new Array(height * 4);
  for (let ch = 0; ch < 4; ch += 1) {
    for (let y = 0; y < height; y += 1) {
      const base = y * width * 4 + ch;
      for (let x = 0; x < width; x += 1) rowBuf[x] = baseRgba[base + x * 4];
      const packed = packBitsRow(rowBuf);
      const idx = ch * height + y;
      allCounts[idx] = packed.length;
      allPacked[idx] = packed;
    }
  }
  w.u16(1); // RLE PackBits
  for (let i = 0; i < allCounts.length; i += 1) w.u16(allCounts[i]);
  for (let i = 0; i < allPacked.length; i += 1) w.bytes(allPacked[i]);

  return w.toUint8Array();
}

// ═══════════════════════════════════════════════════════════════
// 纯 JS 标准 ZIP 打包器（UTF-8 文件名支持 · Store 无损直存）
// ═══════════════════════════════════════════════════════════════

function buildZipBlob(entries) {
  const enc = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = enc.encode(entry.name);
    const data = entry.data instanceof Uint8Array ? entry.data : enc.encode(String(entry.data));
    const crc = crc32Bytes(data);
    const size = data.length;

    const local = new Uint8Array(30 + nameBytes.length);
    const ldv = new DataView(local.buffer);
    ldv.setUint32(0, 0x04034b50, true);
    ldv.setUint16(4, 20, true);
    ldv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    ldv.setUint16(8, 0, true);      // Store
    ldv.setUint16(10, 0, true);
    ldv.setUint16(12, 0x5621, true);
    ldv.setUint32(14, crc, true);
    ldv.setUint32(18, size, true);
    ldv.setUint32(22, size, true);
    ldv.setUint16(26, nameBytes.length, true);
    ldv.setUint16(28, 0, true);
    local.set(nameBytes, 30);

    localParts.push(local, data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(central.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0x0800, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0x5621, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, size, true);
    cdv.setUint32(24, size, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length + size;
  }

  let centralSize = 0;
  centralParts.forEach((p) => { centralSize += p.length; });

  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  return new Blob([...localParts, ...centralParts, eocd], { type: 'application/zip' });
}

function buildReadmeText(card, craftObj) {
  const title = getCardDisplayTitle(card);
  return [
    '═══════════════════════════════════════════════════════════',
    '  抓宠大作战 CatchPet · 印厂级分层印刷工程包使用说明',
    '═══════════════════════════════════════════════════════════',
    '',
    `卡牌名称：${title}`,
    `选定工艺：${craftObj.name}`,
    '成品规格：63mm × 88mm（宝可梦 TCG 标准尺寸，圆角 R = 3.0mm）',
    '出血画布：69mm × 94mm（四边各含 3.0mm 边缘延展防白边出血）',
    '分辨率：600 DPI（1630 × 2220 px，已写入 PSD & PNG 物理尺寸）',
    '',
    '【文件清单】',
    '1. 01_正面_63x88mm_含3mm出血_分层工程.psd（4 层独立命名，Photoshop / AI 可直接打开）',
    '2. 02_背面_63x88mm_含3mm出血_分层工程.psd（4 层独立命名，已自动避开二维码光油）',
    '3. 分图层_PNG单图(600DPI)/（正反面共 8 张 600 DPI 单层 PNG，方便不装 PS 的印厂直接套版）',
    '',
    '【PSD 4 层结构说明（由下至上）】',
    '- 01_印刷层_BaseArtwork：全幅四色底图（含 3mm 无重影出血）',
    '- 02_白墨层_WhiteInk：专色白墨遮罩（品红 #FF00AA 示意，100% 实白垫底防透镭射，透明区透出镭射闪光）',
    '- 03_光油层_SpotUV：局部逆向光油 / UV 浮雕专色层（青色 #00D4FF 示意，请开启叠印 Overprint）',
    '- 04_刀模线_CutContour_请勿印刷：63×88mm 圆角裁切刀模线与 2mm 安全线（默认隐藏，印刷前请勿输出）',
    '',
    '【发给淘宝 / 实体印厂的话术参考】',
    '“老板你好，这是 63×88mm 宝可梦标准闪卡的正反双面 600 DPI 分层 PSD（已自带四边 3mm 出血）。',
    '白墨层、光油层和刀模线都已经分好独立图层，请按正反面对位印在 350g 镭射卡纸上，做局部 UV 逆向光油 + R3 圆角模切。”'
  ].join('\n');
}

/**
 * 一键生成并导出完整双面 600 DPI 印厂分层工程包 (.zip)
 */
export async function exportPrintPackageZip(card, cutoutImg, { craft = 'holoFlash', onProgress } = {}) {
  const craftObj = PRINT_CRAFT_PRESETS.find((p) => p.id === craft) || PRINT_CRAFT_PRESETS[0];
  const resolvedCutout = cutoutImg || (card.cutoutSrc ? await loadImageCached(card.cutoutSrc) : null);
  const emblemImg = await loadImageCached('assets/app-icon.png');
  const printScale = PRINT_TRIM_W / CARD_LOGICAL_W; // exact 1488×2078

  const tick = (msg) => {
    if (typeof onProgress === 'function') onProgress(msg);
  };

  // 1. 渲染正面 4 层
  tick('正在渲染正面 600 DPI 底图与 3mm 边缘出血…');
  await new Promise((r) => setTimeout(r, 20));
  const frontTrim = document.createElement('canvas');
  renderCardFrontToCanvas(frontTrim, card, resolvedCutout, printScale);
  const frontBase = buildEdgeClampedBleedCanvas(frontTrim);
  const frontWhite = buildWhiteInkCanvas(card, resolvedCutout, { isBack: false, craft });
  const frontUV = buildSpotUVCanvas(card, resolvedCutout, { isBack: false, craft });
  const cutContour = buildCutContourCanvas();

  // 2. 渲染背面 4 层（印厂双面套印需与正面一致竖版 69×94mm，横版卡背已自动旋转 90° 贴合实体正反套印方向）
  tick('正在渲染背面 600 DPI 底图、白墨与避码光油层…');
  await new Promise((r) => setTimeout(r, 20));
  const backTrim = document.createElement('canvas');
  renderCardBackToCanvas(backTrim, card, resolvedCutout, printScale, emblemImg, { presentUpright: false });
  const backBase = buildEdgeClampedBleedCanvas(backTrim);
  const backWhite = buildWhiteInkCanvas(card, resolvedCutout, { isBack: true, craft });
  const backUV = buildSpotUVCanvas(card, resolvedCutout, { isBack: true, craft });

  // 3. 编码正面 & 背面 4 层 PSD
  tick('正在封装正面 4 层 Adobe Photoshop (.psd)…');
  await new Promise((r) => setTimeout(r, 20));
  const frontPsd = buildLayeredPSD(PRINT_FULL_W, PRINT_FULL_H, [
    { name: '01_印刷层_BaseArtwork', asciiName: '01_BaseArtwork', canvas: frontBase, visible: true },
    { name: '02_白墨层_WhiteInk', asciiName: '02_WhiteInk', canvas: frontWhite, visible: true },
    { name: '03_光油层_SpotUV', asciiName: '03_SpotUV', canvas: frontUV, visible: true },
    { name: '04_刀模线_CutContour_请勿印刷', asciiName: '04_CutContour', canvas: cutContour, visible: false }
  ]);

  tick('正在封装背面 4 层 Adobe Photoshop (.psd)…');
  await new Promise((r) => setTimeout(r, 20));
  const backPsd = buildLayeredPSD(PRINT_FULL_W, PRINT_FULL_H, [
    { name: '01_印刷层_BaseArtwork', asciiName: '01_BaseArtwork', canvas: backBase, visible: true },
    { name: '02_白墨层_WhiteInk', asciiName: '02_WhiteInk', canvas: backWhite, visible: true },
    { name: '03_光油层_SpotUV', asciiName: '03_SpotUV', canvas: backUV, visible: true },
    { name: '04_刀模线_CutContour_请勿印刷', asciiName: '04_CutContour', canvas: cutContour, visible: false }
  ]);

  // 4. 导出 8 张 600 DPI 独立单层 PNG
  tick('正在生成 8 张 600 DPI 分层独立 PNG…');
  const [
    fBasePng, fWhitePng, fUvPng, fCutPng,
    bBasePng, bWhitePng, bUvPng
  ] = await Promise.all([
    canvasTo600DpiPngBytes(frontBase),
    canvasTo600DpiPngBytes(frontWhite),
    canvasTo600DpiPngBytes(frontUV),
    canvasTo600DpiPngBytes(cutContour),
    canvasTo600DpiPngBytes(backBase),
    canvasTo600DpiPngBytes(backWhite),
    canvasTo600DpiPngBytes(backUV)
  ]);

  // 5. 打包 ZIP
  tick('正在打包双面印厂工程包 (.zip)…');
  const safeTitle = getCardDisplayTitle(card).replace(/[\\/:*?"<>|\s]+/g, '_');
  const rootDir = `CatchPet_${safeTitle}_63x88mm_含3mm出血_印厂工程包`;
  const pngDir = `${rootDir}/分图层_PNG单图(600DPI)`;

  const zipBlob = buildZipBlob([
    { name: `${rootDir}/01_正面_63x88mm_含3mm出血_分层工程.psd`, data: frontPsd },
    { name: `${rootDir}/02_背面_63x88mm_含3mm出血_分层工程.psd`, data: backPsd },
    { name: `${pngDir}/正面_01_印刷层_BaseArtwork_600DPI.png`, data: fBasePng },
    { name: `${pngDir}/正面_02_白墨层_WhiteInk_600DPI.png`, data: fWhitePng },
    { name: `${pngDir}/正面_03_光油层_SpotUV_600DPI.png`, data: fUvPng },
    { name: `${pngDir}/正面_04_刀模线_CutContour_600DPI.png`, data: fCutPng },
    { name: `${pngDir}/背面_01_印刷层_BaseArtwork_600DPI.png`, data: bBasePng },
    { name: `${pngDir}/背面_02_白墨层_WhiteInk_600DPI.png`, data: bWhitePng },
    { name: `${pngDir}/背面_03_光油层_SpotUV_600DPI.png`, data: bUvPng },
    { name: `${pngDir}/背面_04_刀模线_CutContour_600DPI.png`, data: fCutPng },
    { name: `${rootDir}/印厂制作说明_必读.txt`, data: buildReadmeText(card, craftObj) }
  ]);

  return {
    blob: zipBlob,
    filename: `${rootDir}.zip`
  };
}
