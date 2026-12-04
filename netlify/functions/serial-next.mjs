import {
  getCloudStore,
  jsonResponse,
  optionsResponse
} from '../lib/cloud.mjs';

const COUNTER_KEY = 'meta/global_serial_counter.json';

function formatGlobalSerial(seq) {
  const n = Math.max(1, Math.floor(Number(seq) || 1));
  return `NO.${String(n).padStart(6, '0')}`;
}

export default async (req) => {
  if (req.method === 'OPTIONS') return optionsResponse();
  if (req.method !== 'POST' && req.method !== 'GET') {
    return jsonResponse({ error: 'Method Not Allowed' }, 405);
  }

  try {
    const store = getCloudStore();
    const current = await store.get(COUNTER_KEY, { type: 'json', consistency: 'strong' }).catch(() => null);
    let currentSeq = Math.max(0, Math.floor(Number(current?.seq || 0)));

    if (req.method === 'GET') {
      return jsonResponse({
        seq: currentSeq,
        nextSerialNumber: formatGlobalSerial(currentSeq + 1)
      });
    }

    let requestedFloor = 0;
    try {
      const body = await req.json();
      requestedFloor = Math.max(0, Math.floor(Number(body?.minSeq || 0)));
    } catch {
      requestedFloor = 0;
    }

    const nextSeq = Math.max(currentSeq, requestedFloor) + 1;
    await store.setJSON(COUNTER_KEY, {
      seq: nextSeq,
      updatedAt: Date.now()
    });

    return jsonResponse({
      seq: nextSeq,
      serialNumber: formatGlobalSerial(nextSeq)
    }, 200);
  } catch (err) {
    return jsonResponse({ error: '分配全球唯一编号失败: ' + String(err?.message || err) }, 500);
  }
};
