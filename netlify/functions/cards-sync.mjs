import {
  getCloudStore,
  jsonResponse,
  optionsResponse,
  authenticateRequest,
  sanitizeId,
  publicUserView
} from '../lib/cloud.mjs';

function stripDataUrlPrefix(b64) {
  const s = String(b64 || '').trim();
  const idx = s.indexOf('base64,');
  return idx >= 0 ? s.slice(idx + 7) : s;
}

export default async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse();

  const store = getCloudStore();
  const user = await authenticateRequest(req, store);
  if (!user) {
    return jsonResponse({ error: '未登录或登录凭证已过期' }, 401);
  }

  const cardsPrefix = `cards/${user.userId}/`;

  if (req.method === 'GET') {
    try {
      const imagesPrefix = `images/${user.userId}/`;
      const [{ blobs }, { blobs: imgBlobs }] = await Promise.all([
        store.list({ prefix: cardsPrefix }),
        store.list({ prefix: imagesPrefix })
      ]);
      const realCutoutIds = new Set();
      const realFrontIds = new Set();
      const realBackIds = new Set();
      const realMaskIds = new Set();
      for (const ib of imgBlobs) {
        const key = String(ib.key || '');
        if (!key.startsWith(imagesPrefix)) continue;
        if (key.endsWith('_cutout.png')) realCutoutIds.add(key.slice(imagesPrefix.length, -'_cutout.png'.length));
        else if (key.endsWith('_front.png')) realFrontIds.add(key.slice(imagesPrefix.length, -'_front.png'.length));
        else if (key.endsWith('_back.png')) realBackIds.add(key.slice(imagesPrefix.length, -'_back.png'.length));
        else if (key.endsWith('_foil_mask.png')) realMaskIds.add(key.slice(imagesPrefix.length, -'_foil_mask.png'.length));
      }

      const rows = await Promise.all(
        blobs.map(async (b) => {
          const item = await store.get(b.key, { type: 'json', consistency: 'strong' });
          return item;
        })
      );
      const valid = rows
        .filter((r) => r && r.id && !r.deleted)
        .map((r) => ({
          ...r,
          hasCutout: realCutoutIds.has(r.id),
          hasFrontRender: realFrontIds.has(r.id),
          hasBackRender: realBackIds.has(r.id),
          hasFoilMask: realMaskIds.has(r.id)
        }))
        .sort((a, b) => Number(b.createdAt || b.updatedAt || 0) - Number(a.createdAt || a.updatedAt || 0));

      return jsonResponse({
        user: publicUserView(user),
        cards: valid
      });
    } catch (err) {
      return jsonResponse({ error: '读取云端卡册失败: ' + String(err?.message || err) }, 500);
    }
  }

  if (req.method === 'POST') {
    try {
      const body = await req.json();
      const cardInput = body?.card;
      if (!cardInput || typeof cardInput !== 'object') {
        return jsonResponse({ error: '缺少卡牌对象' }, 400);
      }

      const safeId = sanitizeId(cardInput.id);
      if (!safeId) {
        return jsonResponse({ error: '无效的卡牌 ID' }, 400);
      }

      const cutoutB64 = stripDataUrlPrefix(body?.cutoutBase64);
      const origB64 = stripDataUrlPrefix(body?.originalBase64);
      const frontB64 = stripDataUrlPrefix(body?.frontBase64);
      const backB64 = stripDataUrlPrefix(body?.backBase64);
      const foilMaskB64 = stripDataUrlPrefix(body?.foilMaskBase64);
      let savedCutout = false;
      let savedFront = false;
      let savedBack = false;
      let savedMask = false;

      const savePngBlob = async (b64, suffix) => {
        if (!b64) return false;
        const buf = Buffer.from(b64, 'base64');
        const isPng = buf.length > 64 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
        if (buf.length > 4_200_000) throw new Error('图片文件过大（上限 4MB）');
        if (!isPng) return false;
        await store.set(`images/${user.userId}/${safeId}_${suffix}.png`, buf, {
          metadata: { contentType: 'image/png', updatedAt: Date.now() }
        });
        return true;
      };

      try {
        savedCutout = await savePngBlob(cutoutB64, 'cutout');
        savedFront = await savePngBlob(frontB64, 'front');
        savedBack = await savePngBlob(backB64, 'back');
        savedMask = await savePngBlob(foilMaskB64, 'foil_mask');
      } catch (sizeErr) {
        return jsonResponse({ error: String(sizeErr.message || sizeErr) }, 413);
      }

      if (origB64) {
        const buf = Buffer.from(origB64, 'base64');
        if (buf.length > 4_200_000) {
          return jsonResponse({ error: '原图文件过大（上限 4MB）' }, 413);
        }
        if (buf.length > 64) {
          await store.set(`images/${user.userId}/${safeId}_orig.jpg`, buf, {
            metadata: { contentType: 'image/jpeg', updatedAt: Date.now() }
          });
        }
      }

      const existing = await store.get(`${cardsPrefix}${safeId}.json`, { type: 'json', consistency: 'strong' });
      const cutoutMeta = savedCutout ? true : Boolean(await store.getMetadata(`images/${user.userId}/${safeId}_cutout.png`).catch(() => null));
      const frontMeta = savedFront ? true : Boolean(await store.getMetadata(`images/${user.userId}/${safeId}_front.png`).catch(() => null));
      const backMeta = savedBack ? true : Boolean(await store.getMetadata(`images/${user.userId}/${safeId}_back.png`).catch(() => null));
      const maskMeta = savedMask ? true : Boolean(await store.getMetadata(`images/${user.userId}/${safeId}_foil_mask.png`).catch(() => null));
      const now = Date.now();

      // 切勿把前端本地 data URL / 绝对文件路径 / 占位路径存进云端 JSON
      const cleanCard = { ...cardInput, id: safeId };
      delete cleanCard.cutoutSrc;
      delete cleanCard.frontRenderSrc;
      delete cleanCard.backRenderSrc;
      delete cleanCard.foilMaskSrc;
      delete cleanCard.sealedFrontDataUrl;
      delete cleanCard.sealedBackDataUrl;
      delete cleanCard.sealedFoilMaskDataUrl;
      delete cleanCard.localImageData;
      delete cleanCard.cutoutImageData;

      const record = {
        ...cleanCard,
        isSealed: Boolean(cleanCard.isSealed || existing?.isSealed || (frontMeta && backMeta)),
        ownerId: user.userId,
        hasCutout: cutoutMeta,
        hasFrontRender: frontMeta,
        hasBackRender: backMeta,
        hasFoilMask: maskMeta,
        hasOriginal: Boolean(origB64 || existing?.hasOriginal),
        createdAt: Number(cleanCard.createdAt || existing?.createdAt || now),
        updatedAt: Math.max(Number(cleanCard.updatedAt || 0), now)
      };

      await store.setJSON(`${cardsPrefix}${safeId}.json`, record);
      return jsonResponse({ card: record }, 200);
    } catch (err) {
      return jsonResponse({ error: '上传卡牌至云端失败: ' + String(err?.message || err) }, 500);
    }
  }

  if (req.method === 'DELETE') {
    try {
      const url = new URL(req.url);
      let safeId = sanitizeId(url.searchParams.get('id'));
      if (!safeId) {
        try {
          const body = await req.json();
          safeId = sanitizeId(body?.id);
        } catch {}
      }
      if (!safeId) return jsonResponse({ error: '缺少卡牌 ID' }, 400);

      await Promise.all([
        store.delete(`${cardsPrefix}${safeId}.json`),
        store.delete(`images/${user.userId}/${safeId}_cutout.png`),
        store.delete(`images/${user.userId}/${safeId}_front.png`),
        store.delete(`images/${user.userId}/${safeId}_back.png`),
        store.delete(`images/${user.userId}/${safeId}_foil_mask.png`),
        store.delete(`images/${user.userId}/${safeId}_orig.jpg`)
      ]);

      return jsonResponse({ deleted: safeId }, 200);
    } catch (err) {
      return jsonResponse({ error: '删除云端卡牌失败: ' + String(err?.message || err) }, 500);
    }
  }

  return jsonResponse({ error: 'Method Not Allowed' }, 405);
};

