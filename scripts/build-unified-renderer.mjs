#!/usr/bin/env node
/**
 * Builds the 100% offline, zero-CORS, single-file unified card rendering kernel:
 *   CatchCat-WebApp/unified-card-renderer.html
 *   CatchCat-iOS/CatchCat/Resources/unified-card-renderer.html
 *   CatchPet-Android/app/src/main/assets/unified-card-renderer.html
 *
 * All 3 platforms (Web / iOS / Android) share this exact Canvas2D master renderer,
 * guaranteeing 100% pixel-identical cards across CatDex, Detail, Studio, 3D & 4K Export.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const aitoolsRoot = path.resolve(webRoot, '..');

function stripModuleSyntax(src) {
  let out = src;
  // Remove multiline and single-line import statements
  out = out.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  out = out.replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '');
  // Strip `export ` prefix while keeping declarations intact
  out = out.replace(/^\s*export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
  return out;
}

const presetsSrc = stripModuleSyntax(fs.readFileSync(path.join(webRoot, 'js/presets.js'), 'utf8'));
const qrSrc = stripModuleSyntax(fs.readFileSync(path.join(webRoot, 'js/qr.js'), 'utf8'));

// Extract only moodMetricsCache + analyzeCutoutMoodMetrics from ai.js (zero network/localStorage code)
const aiFull = fs.readFileSync(path.join(webRoot, 'js/ai.js'), 'utf8');
const aiStart = aiFull.indexOf('const moodMetricsCache');
const aiEnd = aiFull.indexOf('function attachMoodMetadata');
if (aiStart < 0 || aiEnd < 0) {
  throw new Error('Failed to locate analyzeCutoutMoodMetrics in js/ai.js');
}
const aiMetricsSrc = stripModuleSyntax(aiFull.slice(aiStart, aiEnd));

let rendererSrc = stripModuleSyntax(fs.readFileSync(path.join(webRoot, 'js/cardRenderer.js'), 'utf8'));
// Replace relative assets/app-icon.png fetch with embedded data URL in offline bundle
rendererSrc = rendererSrc.replace(
  /loadImageCached\('assets\/app-icon\.png'\)/g,
  'loadImageCached(window.__CATCHPET_EMBEDDED_EMBLEM__ || "")'
);

const iconPath = path.join(webRoot, 'assets/app-icon.png');
const iconB64 = fs.existsSync(iconPath)
  ? `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`
  : '';

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>CatchPet Unified Offline Card Renderer v4</title>
  <style>
    html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; -webkit-text-size-adjust: 100%; }
  </style>
</head>
<body>
<script>
window.__CATCHPET_EMBEDDED_EMBLEM__ = ${JSON.stringify(iconB64)};
window.__CATCHPET_RENDERER_READY__ = false;

(function () {
'use strict';

// ── 1. presets.js ──
${presetsSrc}

// ── 2. qr.js ──
${qrSrc}

// ── 3. ai.js (analyzeCutoutMoodMetrics) ──
${aiMetricsSrc}

// ── 4. cardRenderer.js ──
${rendererSrc}

// ── 5. Cross-Platform Unified Bridge API ──
window.CatchPetUnifiedRenderer = {
  version: typeof RENDER_ENGINE_VERSION !== 'undefined' ? RENDER_ENGINE_VERSION : 'v4',

  async renderCard(cardInput, cutoutDataUrl, options = {}) {
    const card = typeof cardInput === 'string' ? JSON.parse(cardInput) : (cardInput || {});
    const scale = Number(options.scale || 2);
    const cutoutImg = cutoutDataUrl ? await loadImageCached(cutoutDataUrl) : null;
    const bundle = await renderStandardCardBundle(card, cutoutImg, { scale });
    return {
      version: this.version,
      frontDataUrl: bundle.frontDataUrl,
      backDataUrl: bundle.backDataUrl,
      foilMaskDataUrl: bundle.foilMaskDataUrl
    };
  },

  renderCardAsync(requestId, cardInput, cutoutDataUrl, options = {}) {
    Promise.resolve()
      .then(() => this.renderCard(cardInput, cutoutDataUrl, options))
      .then((res) => {
        try {
          if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.renderDone) {
            window.webkit.messageHandlers.renderDone.postMessage({
              requestId: String(requestId),
              version: res.version,
              frontDataUrl: res.frontDataUrl,
              backDataUrl: res.backDataUrl,
              foilMaskDataUrl: res.foilMaskDataUrl,
              error: ''
            });
          }
        } catch (e) {}
        try {
          if (window.AndroidRendererBridge && window.AndroidRendererBridge.onRenderResult) {
            window.AndroidRendererBridge.onRenderResult(
              String(requestId),
              res.version || 'v4',
              res.frontDataUrl || '',
              res.backDataUrl || '',
              res.foilMaskDataUrl || '',
              ''
            );
          }
        } catch (e) {}
      })
      .catch((err) => {
        const msg = String(err && err.message ? err.message : err);
        try {
          if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.renderDone) {
            window.webkit.messageHandlers.renderDone.postMessage({
              requestId: String(requestId),
              version: 'v4',
              frontDataUrl: '',
              backDataUrl: '',
              foilMaskDataUrl: '',
              error: msg
            });
          }
        } catch (e) {}
        try {
          if (window.AndroidRendererBridge && window.AndroidRendererBridge.onRenderResult) {
            window.AndroidRendererBridge.onRenderResult(String(requestId), 'v4', '', '', '', msg);
          }
        } catch (e) {}
      });
  }
};

window.__CATCHPET_RENDERER_READY__ = true;
try { window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.rendererReady && window.webkit.messageHandlers.rendererReady.postMessage('ready'); } catch (e) {}
try { window.AndroidRendererBridge && window.AndroidRendererBridge.onRendererReady && window.AndroidRendererBridge.onRendererReady(); } catch (e) {}
})();
</script>
</body>
</html>
`;

const targets = [
  path.join(webRoot, 'unified-card-renderer.html'),
  path.join(aitoolsRoot, 'CatchCat-iOS/CatchCat/Resources/unified-card-renderer.html'),
  path.join(aitoolsRoot, 'CatchPet-Android/app/src/main/assets/unified-card-renderer.html')
];

for (const dst of targets) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, html, 'utf8');
  console.log(`✅ Wrote ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB -> ${dst}`);
}
