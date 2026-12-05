#!/usr/bin/env node
/**
 * Builds the 100% offline, zero-CORS, obfuscated single-file unified card rendering kernel:
 *   CatchCat-WebApp/unified-card-renderer.html
 *   CatchCat-iOS/CatchCat/Resources/unified-card-renderer.html
 *   CatchPet-Android/app/src/main/assets/unified-card-renderer.html
 *
 * All 3 platforms (Web / iOS / Android) share this exact Canvas2D master renderer,
 * guaranteeing 100% pixel-identical cards while protecting core rendering logic
 * against reverse engineering and AI code cloning.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const aitoolsRoot = path.resolve(webRoot, '..');

function stripModuleSyntax(src) {
  let out = src;
  out = out.replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '');
  out = out.replace(/^\s*import\s+['"][^'"]+['"];?\s*$/gm, '');
  out = out.replace(/^\s*export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
  return out;
}

const presetsSrc = stripModuleSyntax(fs.readFileSync(path.join(webRoot, 'js/presets.js'), 'utf8'));
const qrSrc = stripModuleSyntax(fs.readFileSync(path.join(webRoot, 'js/qr.js'), 'utf8'));

const aiFull = fs.readFileSync(path.join(webRoot, 'js/ai.js'), 'utf8');
const aiStart = aiFull.indexOf('const moodMetricsCache');
const aiEnd = aiFull.indexOf('function attachMoodMetadata');
if (aiStart < 0 || aiEnd < 0) {
  throw new Error('Failed to locate analyzeCutoutMoodMetrics in js/ai.js');
}
const aiMetricsSrc = stripModuleSyntax(aiFull.slice(aiStart, aiEnd));

let rendererSrc = stripModuleSyntax(fs.readFileSync(path.join(webRoot, 'js/cardRenderer.js'), 'utf8'));
rendererSrc = rendererSrc.replace(
  /loadImageCached\('assets\/app-icon\.png'\)/g,
  'loadImageCached(window.__CATCHPET_EMBEDDED_EMBLEM__ || "")'
);

const iconPath = path.join(webRoot, 'assets/app-icon.png');
const iconB64 = fs.existsSync(iconPath)
  ? `data:image/png;base64,${fs.readFileSync(iconPath).toString('base64')}`
  : '';

const rawKernelJs = `
(function () {
'use strict';
${presetsSrc}
${qrSrc}
${aiMetricsSrc}
${rendererSrc}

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
`;

const minified = await esbuild.transform(rawKernelJs, {
  loader: 'js',
  minify: true,
  target: ['es2020', 'safari15'],
  legalComments: 'none'
});

const obfuscated = JavaScriptObfuscator.obfuscate(minified.code, {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.45,
  deadCodeInjection: true,
  deadCodeInjectionThreshold: 0.15,
  debugProtection: false,
  disableConsoleOutput: true,
  identifierNamesGenerator: 'hexadecimal',
  numbersToExpressions: true,
  renameGlobals: false,
  reservedNames: [
    'CatchPetUnifiedRenderer',
    'renderCard',
    'renderCardAsync',
    '__CATCHPET_RENDERER_READY__',
    '__CATCHPET_EMBEDDED_EMBLEM__',
    'AndroidRendererBridge',
    'onRendererReady',
    'onRenderResult',
    'webkit',
    'messageHandlers',
    'renderDone',
    'rendererReady'
  ],
  selfDefending: false,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 10,
  stringArray: true,
  stringArrayCallsTransform: true,
  stringArrayEncoding: ['rc4'],
  stringArrayIndexShift: true,
  stringArrayRotate: true,
  stringArrayShuffle: true,
  stringArrayThreshold: 0.85,
  stringArrayWrappersCount: 2,
  stringArrayWrappersType: 'function',
  target: 'browser',
  transformObjectKeys: false,
  unicodeEscapeSequence: false
}).getObfuscatedCode();

const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>CatchPet Core</title><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;-webkit-text-size-adjust:100%}</style></head><body><script>window.__CATCHPET_EMBEDDED_EMBLEM__=${JSON.stringify(iconB64)};window.__CATCHPET_RENDERER_READY__=false;${obfuscated}</script></body></html>`;

const targets = [
  path.join(webRoot, 'unified-card-renderer.html'),
  path.join(aitoolsRoot, 'CatchCat-iOS/CatchCat/Resources/unified-card-renderer.html'),
  path.join(aitoolsRoot, 'CatchPet-Android/app/src/main/assets/unified-card-renderer.html')
];

for (const dst of targets) {
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.writeFileSync(dst, html, 'utf8');
  console.log(`✅ Wrote obfuscated kernel ${(Buffer.byteLength(html, 'utf8') / 1024).toFixed(1)} KB -> ${dst}`);
}
