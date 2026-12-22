// Generates PNG assets (OG image, PWA icons, apple-touch-icon) with headless Chrome.
// Run once after changing branding: node scripts/generate-assets.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'assets');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'emoji-og-'));
const CHROME = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const logo = fs.readFileSync(path.join(OUT, 'logo.svg'), 'utf8');
const logoSized = (size, radius = 0) =>
  logo.replace('<svg ', `<svg width="${size}" height="${size}" `).replace('rx="18"', `rx="${radius || Math.round(size * 0.28)}"`);

function shot(name, width, height, html, { transparent = false } = {}) {
  const htmlFile = path.join(TMP, `${name}.html`);
  const outFile = path.join(OUT, name);
  fs.writeFileSync(htmlFile, html);
  const args = [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--force-device-scale-factor=1', `--window-size=${width},${height}`,
    `--screenshot=${outFile}`, 'file://' + htmlFile,
  ];
  if (transparent) args.unshift('--default-background-color=00000000');
  execFileSync(CHROME, args, { stdio: 'ignore' });
  const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
  console.log(`✓ ${name} (${width}×${height}, ${kb} KB)`);
}

const iconPage = (bg, size = 512, scale = 1) => `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;width:${size}px;height:${size}px;overflow:hidden;background:transparent}
.wrap{width:100%;height:100%;display:grid;place-items:center;${bg ? `background:${bg};` : ''}}
.wrap svg{display:block;border-radius:0!important}
</style></head><body><div class="wrap"><div style="transform:scale(${scale});display:grid;place-items:center">${logoSized(size, 0)}</div></div></body></html>`;

// ---- PWA icons (rounded, transparent corners) ----
shot('icon-512.png', 512, 512, iconPage('', 512, 0.94), { transparent: true });
shot('icon-192.png', 192, 192, iconPage('', 192, 0.94), { transparent: true });
shot('apple-touch-icon.png', 180, 180, iconPage('linear-gradient(135deg,#6c4bf4,#ff5d8f 55%,#ffb020)', 180, 1));

// ---- Open Graph image 1200x630 ----
const stickers = [
  ['😂', -12, '#fff'], ['❤️', 8, '#fff'], ['🎉', -6, '#fff'],
  ['🥰', 6, '#fff'], ['🐱', -8, '#fff'], ['🚀', 10, '#fff'],
  ['✨', -4, '#fff'], ['🔥', 7, '#fff'], ['🌈', -9, '#fff'],
];
const stickerHtml = stickers
  .map(([e, rot], i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = col * 140 + (row % 2 ? 26 : 0);
    const y = row * 140;
    return `<div class="sticker" style="left:${x}px;top:${y}px;transform:rotate(${rot}deg)">${e}</div>`;
  })
  .join('');

const ogHtml = `<!doctype html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{font-family:ui-rounded,"SF Pro Rounded","Hiragino Maru Gothic ProN","PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;color:#fff;
  background:
    radial-gradient(520px 420px at 88% 12%, rgba(255,255,255,.28), transparent 65%),
    radial-gradient(480px 420px at 6% 96%, rgba(255,224,120,.34), transparent 65%),
    linear-gradient(125deg,#5a36ee 0%,#8a44f2 28%,#ff5d8f 62%,#ffb020 100%);
  position:relative}
.dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.22) 1.6px, transparent 1.6px);background-size:28px 28px;opacity:.5}
.left{position:absolute;left:76px;top:78px;width:610px}
.brandrow{display:flex;align-items:center;gap:22px}
.brandrow svg{filter:drop-shadow(0 14px 22px rgba(30,10,90,.35))}
.brandrow h1{font-size:66px;line-height:1;margin:0;letter-spacing:-2px;font-weight:800;white-space:nowrap;text-shadow:0 6px 22px rgba(40,10,100,.25)}
.sub{margin:30px 0 0;font-size:32px;font-weight:800;letter-spacing:-.5px;line-height:1.28}
.sub span{background:#fff3c4;color:#3b1f8f;padding:2px 14px;border-radius:14px;display:inline-block;transform:rotate(-1.5deg)}
.desc{margin:22px 0 0;font-size:22px;font-weight:600;opacity:.95;line-height:1.55;max-width:560px}
.domain{position:absolute;left:76px;bottom:56px;display:inline-flex;align-items:center;gap:12px;padding:13px 24px;border-radius:999px;background:rgba(255,255,255,.96);color:#4b2bbf;font-size:26px;font-weight:800;letter-spacing:-.3px;box-shadow:0 16px 34px rgba(40,10,100,.28)}
.domain i{width:12px;height:12px;border-radius:50%;background:#ff5d8f;display:inline-block}
.right{position:absolute;right:56px;top:104px;width:440px;height:440px}
.sticker{position:absolute;width:124px;height:124px;border-radius:30px;background:#fff;display:grid;place-items:center;font-size:72px;line-height:1;
  font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;
  box-shadow:0 20px 36px rgba(40,10,100,.3), inset 0 -5px 0 rgba(60,30,140,.08)}
.tag{position:absolute;right:72px;bottom:52px;font-size:22px;font-weight:700;opacity:.95;letter-spacing:.3px}
</style></head><body>
<div class="dots"></div>
<div class="left">
  <div class="brandrow">${logoSized(104, 28)}<h1>Emoji小捕手</h1></div>
  <p class="sub">一键复制 <span>每一个 Emoji 表情</span></p>
  <p class="desc">Emoji Catcher — copy &amp; paste any emoji<br>日本語 · 简体中文 · 繁體中文 · 한국어</p>
</div>
<div class="right">${stickerHtml}</div>
<div class="domain"><i></i>emoji.webcoding.com.cn</div>
<div class="tag">9 大分类 · 1,923 个表情 · 5 种语言</div>
</body></html>`;
shot('og-image.png', 1200, 630, ogHtml);

fs.rmSync(TMP, { recursive: true, force: true });
console.log('Done. Assets written to', OUT);
