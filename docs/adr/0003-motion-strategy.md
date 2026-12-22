# ADR 0003 — 动效实现：原生 CSS + 按需 JS

- 状态：**已接受**
- 日期：2026-12-22

## 背景

视觉要求包含：首屏大字动态效果、滚动入场、悬停倾斜、光标光晕、头像渐变光环。
性能预算：Lighthouse ≥ 90，首页 JS（gzip）≤ 60 KB。

## 决策

- **CSS 优先**：渐变流动文字、头像光环、hover 描边、`@keyframes` 全部用 CSS 实现
- **滚动入场**：`IntersectionObserver` + CSS class 切换（约 30 行 JS）
- **光标光晕 / 悬停倾斜**：`pointermove` + `requestAnimationFrame` 节流，仅在 `matchMedia('(hover: hover) and (min-width: 1024px)')` 与未开启 reduced-motion 时初始化
- **JS 按需加载**：`src/lib/motion.ts` 通过 `import()` 动态加载，不阻塞首屏
- 不使用 GSAP（中文需求里提到 GSAP 或原生 CSS；此处选原生 CSS + 少量 JS，理由是性能预算与体积）

## 理由

- 首屏无第三方动画库，LCP 更稳
- reduced-motion 可同时在 CSS 与 JS 层关闭

## 后果

- 复杂的手写时间线（如多元素序列）需要自己写 CSS `animation-delay` 与 `transition`
- 若后续需要更复杂的序列动画，可再引入 GSAP（动态 `import()`），记录在 backlog
