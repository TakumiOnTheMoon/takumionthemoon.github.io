# ADR 0005 — 引入 React 19 + Tailwind CSS v4

> **状态：部分被取代** — Tailwind v4 仍有效；玻璃组件已改为 npm 包 `liquid-glass-react@^1.1.1`
> （见 ADR 0003 补充），不再通过 shadcn CLI 复制 vendored 源码。

- 状态：**已接受**
- 日期：2026-12-22

## 背景

站点视觉需要接入 `bilalgursen/liquid-glass`（Liquid Glass UI）组件。该库的硬性要求：

- React 19（组件是 React 组件）
- Tailwind CSS v4
- `@/` 导入别名指向源码目录

当前项目是 Astro 5 + Tailwind CSS 3，没有任何 React。

## 决策

### Tailwind 3 → v4

- 移除 `@astrojs/tailwind`，改用官方推荐的 `@tailwindcss/vite` 插件（写在 `astro.config.mjs` 的 `vite.plugins`）
- 删除 `tailwind.config.mjs`；设计 token 依然集中在 `src/styles/tokens.css`（CSS 变量），
  通过 `global.css` 的 `@theme inline` 映射成工具类（`--color-*`、`--radius-*`、`--container-content`、`--font-*`）
- `@theme inline` 让工具类直接展开 `var(--color-*)`，因此 `html[data-theme]` 的深浅色切换继续生效

### 引入 React 19（按需 island）

- 安装 `@astrojs/react@^4.4.2` + `react@^19` + `react-dom@^19`（`@astrojs/react@4.4.2` 依赖 Vite 6，与 Astro 5.18 的 Vite 6 匹配；`@astrojs/react@5/6/7` 依赖 Vite 7/8，不兼容）
- React 只用于需要交互的玻璃组件，按 `client:idle` / `client:visible` 挂载为 island；静态内容仍由 Astro 渲染

## 理由

- `liquid-glass` 组件以源码形式复制进 `src/components/liquid-glass/`（shadcn registry），不是 npm 包，
  它的渲染引擎依赖 React 运行时；自研玻璃效果被该库明确禁止
- Tailwind v4 是 `liquid-glass` 的前提，同时 v4 的 `@theme` 与现有 CSS 变量体系天然契合

## 代价

- 引入 React 运行时，首页 JS 包会增大（实测见 PR 的包体积对比）
- 构建依赖更多（`@astrojs/react`、`react`、`react-dom`、`@tailwindcss/vite`）
- React island 会带来一次 hydration；通过 `client:idle` / `client:visible` 与静态首屏降低影响
- Tailwind v4 要求 `@theme inline` 映射，新增 token 需同时改 `tokens.css` 与 `global.css`

## 被否方案

| 方案                     | 否决原因                                          |
| ------------------------ | ------------------------------------------------- |
| 继续 Tailwind 3          | `liquid-glass` 要求 v4；且无法使用 v4 的 `@theme` |
| 禁用 React，自写玻璃效果 | 违反该库"禁止自行实现/移植引擎"的规则             |
| 使用 `glassy-liquid`     | 用户已明确选择 `bilalgursen/liquid-glass`         |
