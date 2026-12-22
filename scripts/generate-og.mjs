/**
 * 构建期生成 OG 分享图（1200×630）
 * 用法：node scripts/generate-og.mjs
 */
import sharp from 'sharp';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const out = join(__dirname, '..', 'public', 'og-image.png');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7C3AED"/>
      <stop offset=".5" stop-color="#EC4899"/>
      <stop offset="1" stop-color="#FB923C"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#0A0A0F"/>
  <circle cx="1050" cy="90" r="280" fill="url(#g)" opacity=".28"/>
  <circle cx="120" cy="600" r="220" fill="url(#g)" opacity=".18"/>
  <circle cx="1020" cy="480" r="56" fill="url(#g)"/>
  <text x="80" y="300" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif" font-size="88" font-weight="800" fill="#F5F5FA">TakumiOnTheMoon</text>
  <text x="84" y="380" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif" font-size="34" fill="#A1A1B5">个人主页 · 作品集 · 博客</text>
  <text x="84" y="560" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', sans-serif" font-size="26" fill="#6E6E85">takumionthemoon.github.io</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(out);
console.warn('generated', out);
