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

## 补充（2026-12-29）：动效库选型落地与单点例外

对照 8 个开源 UI 动效库（Liquid Glass React / Motion / NumberFlow / dnd kit / Animate UI /
React Bits / Magic UI / Bézier Easing），其余 7 项**只借鉴交互模式、零新增依赖**：

- **Bézier Easing** → `--ease-out` / `--ease-snap` / `--ease-spring` / `--ease-emphasized` 集中在 `tokens.css`；
  `--ease-spring` 调为近临界阻尼 `cubic-bezier(0.2, 1.04, 0.32, 1)`（几乎无过冲，干脆利落）
- **React Bits** → `SplitText.astro` 逐字入场 + `--hero-stagger: 70ms` / `--hero-char-dur: 680ms`，
  保持跨字连续渐变、`aria-label` 读屏友好，降部不裁切
- **Motion / Animate UI** → 导航选中/悬停共用的平滑滑移胶囊（只动 `transform` 与 `width`）、主题图标与按钮按压近临界阻尼形变（不引入 `motion` 包）
- **Magic UI** → `CopyEmailButton.tsx`（idle/copied/error 三态 + `execCommand` 回退 + 绿色完成态外晕）与 `ReadProgress.astro`（胶囊 HUD + 进度条 + SVG 进度环）
- **NumberFlow** → `NumberRoll.astro` 三位数字逐位滚动（0–99 紧凑、100 准确）、百分号独立对齐；`splitPercentDigits` 单测覆盖
- **dnd kit** → 静态个人主页无拖拽排序场景，不引入

### 设计切换（2026-12-30）：退休透镜折射，统一纯 CSS 通透胶囊 + 语义外晕

- 设计方向由 `feDisplacementMap` 透镜弯折切换为**「通透胶囊 + 1px 极细内描边 + 低饱和语义外晕 + 近临界阻尼形变」**
- **零新增依赖**（保持 ADR 0003 原则）：移除 `liquid-glass-react@^1.1.1` 及 `astro.config.mjs` 的 Node 20 `navigator` shim；
  此前已退休 vendored `src/components/liquid-glass/`（`bilalgursen/liquid-glass`）、`useLiveGlass.ts`、`src/lib/glass.ts` 与 `@ui-sdk/*`，
  **严禁两套玻璃样式并存**
- 所有调用点统一走 `src/components/islands/GlassSurface.tsx` 纯 CSS 适配层：`data-capsule` + `.capsule`，
  使用 `tokens.css` 的 `--capsule-*`（微透背景 / `backdrop-filter` 轻模糊 / `inset` 高光内描边 / 多层柔和影）
  与 `--capsule-glow-accent`（蓝→紫→粉桃微光）、`--capsule-glow-success`（绿色完成态）、
  `--capsule-glow-warn`（暖橙提示/错误区分）；浅/深主题分别调校，保证对比度
- 无 SVG 滤镜、无 WebGL/canvas：Chrome / Safari / Firefox 表现一致；LCP / CLS 不受影响
- `prefers-reduced-motion: reduce` 下所有形变、滑移与光晕动画立即归位；
  `prefers-reduced-transparency: reduce` 下退回不透明实体底色
- 体积与门禁：不再有第三方玻璃引擎 chunk；ESLint 对已删除 vendored 目录的豁免与 1 个 `webkitMaskImage` 弃用 hint 均已消除；
  Lighthouse 门槛仍 ≥ 90（目标 100）
