// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import mdx from '@astrojs/mdx';

// liquid-glass-react@1.1.1 在渲染期读取 navigator.userAgent；
// .nvmrc 为 Node 20.18.1（无全局 navigator），SSR 预渲染前补一个最小 shim。
if (typeof globalThis.navigator === 'undefined') {
  Object.defineProperty(globalThis, 'navigator', {
    value: { userAgent: '' },
    configurable: true,
  });
}

/**
 * 站点配置
 * - output: static（默认），纯静态输出
 * - site: 用于 sitemap / canonical / OG URL
 * - trailingSlash: always，避免 GitHub Pages 的目录索引歧义
 */
export default defineConfig({
  site: 'https://takumionthemoon.github.io',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: (page) => !page.includes('/404'),
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
