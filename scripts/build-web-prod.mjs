#!/usr/bin/env node
/**
 * Production anti-decompilation build pipeline for CatchCat-WebApp.
 *
 * 1. Bundles all proprietary ES modules under js/ into a single minified ESM bundle
 *    while preserving external Three.js importmap specifiers ('three', 'three/addons/*').
 * 2. Applies high-strength, zero-regression obfuscation (RC4 string encryption,
 *    control-flow flattening, dead-code injection, number-to-expression encoding,
 *    hex identifier mangling, console stripping, zero source maps).
 * 3. Minifies styles.css and strips HTML comments in dist/index.html.
 * 4. Publishes ONLY runtime assets into dist/ (zero raw js/ source files, zero scripts/).
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import JavaScriptObfuscator from 'javascript-obfuscator';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const webRoot = path.resolve(__dirname, '..');
const distDir = path.join(webRoot, 'dist');

function sha8(content) {
  return crypto.createHash('sha256').update(content).digest('hex').slice(0, 8);
}

function copyRecursive(src, dst) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dst, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      if (entry === '.DS_Store') continue;
      copyRecursive(path.join(src, entry), path.join(dst, entry));
    }
  } else {
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.copyFileSync(src, dst);
  }
}

console.log('🔒 Starting CatchPet Web production anti-decompilation build...');
fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

// 1. Bundle & minify js/app.js (preserving Three.js importmap externals)
const jsBuild = await esbuild.build({
  entryPoints: [path.join(webRoot, 'js/app.js')],
  bundle: true,
  format: 'esm',
  target: ['es2020', 'safari15'],
  minify: true,
  sourcemap: false,
  legalComments: 'none',
  external: ['three', 'three/addons/*'],
  write: false
});

const bundledJs = jsBuild.outputFiles[0].text;
console.log(`📦 Bundled & minified JS: ${(Buffer.byteLength(bundledJs, 'utf8') / 1024).toFixed(1)} KB`);

// 2. High-strength, zero-regression obfuscation
const obfuscatedJs = JavaScriptObfuscator.obfuscate(bundledJs, {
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
  reservedStrings: ['^three$', '^three/addons/'],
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

const jsHash = sha8(obfuscatedJs);
const jsFileName = `app.${jsHash}.js`;
fs.writeFileSync(path.join(distDir, jsFileName), obfuscatedJs, 'utf8');
console.log(`🛡️  Obfuscated JS: ${(Buffer.byteLength(obfuscatedJs, 'utf8') / 1024).toFixed(1)} KB -> dist/${jsFileName}`);

// 3. Minify styles.css
const rawCss = fs.readFileSync(path.join(webRoot, 'styles.css'), 'utf8');
const minCss = (await esbuild.transform(rawCss, {
  loader: 'css',
  minify: true,
  legalComments: 'none'
})).code;
const cssHash = sha8(minCss);
const cssFileName = `styles.${cssHash}.css`;
fs.writeFileSync(path.join(distDir, cssFileName), minCss, 'utf8');
console.log(`🎨 Minified CSS: ${(Buffer.byteLength(minCss, 'utf8') / 1024).toFixed(1)} KB -> dist/${cssFileName}`);

// 4. Rewrite index.html -> dist/index.html (strip HTML comments, wire hashed assets)
let html = fs.readFileSync(path.join(webRoot, 'index.html'), 'utf8');
html = html.replace(/<!--[\s\S]*?-->/g, '');
html = html.replace(/href="styles\.css(?:\?[^"]*)?"/, `href="${cssFileName}"`);
html = html.replace(
  /<script\s+type="module"\s+src="js\/app\.js(?:\?[^"]*)?"><\/script>/,
  `<script type="module" src="${jsFileName}"></script>`
);
fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');

// 5. Copy static runtime assets ONLY (never raw js/ or scripts/)
copyRecursive(path.join(webRoot, 'assets'), path.join(distDir, 'assets'));
copyRecursive(path.join(webRoot, 'vendor'), path.join(distDir, 'vendor'));
copyRecursive(path.join(webRoot, 'site'), path.join(distDir, 'site'));
for (const file of ['manifest.webmanifest', '.nojekyll', 'unified-card-renderer.html']) {
  const src = path.join(webRoot, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(distDir, file));
  }
}

console.log('✅ Production dist/ build complete (zero raw source files exposed).');
