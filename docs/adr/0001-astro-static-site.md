# ADR 0001 — 用 Astro 5 静态站点替代 Hexo

- 状态：**已接受**（待你在阶段 2 确认）
- 日期：2026-12-22

## 背景

现有站点基于 Hexo 5 + Matery 主题，停留在 2021 年的依赖（Hexo 5、Valine、旧 Express 依赖链），且主题为第三方模板，定制成本高、工程化能力弱（无类型检查、无 CI 门禁、无单测/E2E）。

## 决策

使用 **Astro 5**（`output: 'static'`）重建站点，内容用 Content Collections（MDX），样式用 Tailwind CSS 4。

## 理由

- 默认输出零 JS，符合性能预算（Lighthouse ≥ 90）
- 内置 Content Collections + schema 校验，内容与代码天然分离
- 官方 Tailwind 集成、`@astrojs/sitemap`、`@astrojs/rss` 等开箱即用
- 生态活跃，长期维护成本低

## 后果

- 旧 Hexo 源文件（`source/`、`themes/`、`scaffolds/`、`_config.yml`）会被移除或归档
- 旧站保留回退能力：tag `v1.0.0-hexo`（已推送），以及 Pages 上 2021 年的构建产物
- 需要重写少量内容（仅有一篇模板文章，不保留）

## 被否方案

| 方案                 | 否决原因                                 |
| -------------------- | ---------------------------------------- |
| Next.js              | 对纯内容站过重，需要处理 RSC/客户端边界  |
| 继续用 Hexo + 新主题 | 依赖链老旧、无类型检查，工程化要求难满足 |
| 纯手写 HTML/CSS      | 维护成本高，无内容集合与构建管线         |
