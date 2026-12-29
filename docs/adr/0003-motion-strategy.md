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

- **Bézier Easing** → `--ease-out` / `--ease-snap` / `--ease-spring` / `--ease-emphasized` 集中在 `tokens.css`
- **React Bits** → `SplitText.astro` 逐字入场 + `--hero-stagger`，保持跨字连续渐变、`aria-label` 读屏友好
- **Motion / Animate UI** → 导航高亮与让位指示片、主题图标、按钮按压用 `--ease-spring` 回弹（不引入 `motion` 包）
- **Magic UI** → `CopyEmailButton.tsx`（idle/copied/error 三态 + 回退）与 `ReadProgress.astro`（进度条 + SVG 进度环）
- **NumberFlow** → `NumberRoll.astro` 三位数字逐位滚动（0–99 紧凑、100 准确）、百分号独立对齐；`splitPercentDigits` 单测覆盖
- **dnd kit** → 静态个人主页无拖拽排序场景，不引入

### 单点例外：批准引入 Liquid Glass React 替换 vendored 组件

- **官方包**：`liquid-glass-react@1.1.1`（`^1.1.1`），对应 [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react)
- **License**：MIT；**peerDependencies**：`react >=19`、`react-dom >=19`（当前 React 19.3.1 兼容）
- **替换范围**：删除 `src/components/liquid-glass/`（原 `bilalgursen/liquid-glass`）、`useLiveGlass.ts`、
  `src/lib/glass.ts` 及其单测；所有调用点统一迁移到 `GlassSurface.tsx`（`client:idle` / `client:visible`），严禁双库并存
- **SSR / 构建适配**：
  - 包内渲染期直接读 `navigator.userAgent`，`.nvmrc` 为 Node 20.18.1（无全局 `navigator`）：
    `astro.config.mjs` 在 SSR 前补最小 `navigator` shim
  - 包无 `exports` 字段，Node SSR 走 CJS、浏览器走 ESM：`GlassSurface.tsx` 对默认导出做运行时解包
  - 包模板里的 `opacity-0` 等 Tailwind 类在 `node_modules` 未被扫描生成，`.lg-surface` 适配层隐藏其
    `bg-black` 叠层与 mix-blend 高光层，改用 token 化内描边，避免浅色主题被洗灰
  - 库给内容容器自身写了 `translate(-50%,-50%)`，`.lg-surface__glass` 重置 transform 使装饰层与内容对齐
- **体积与门禁**：新玻璃 chunk gzip ≈33.8 KB，旧引擎核心 + 配套 ≈65.6 KB；Lighthouse 4 页 × 3 次全部 100 分；
  ESLint/Prettier 对 vendored 目录的豁免及原有 1 个 `webkitMaskImage` 弃用 hint 一并消除
- **浏览器盲区**：README 明确 Safari / Firefox 仅部分支持（无位移折射），由 `tokens.css` 玻璃底色与边框兜底可读性；
  真机 Safari / Firefox 未在本机验证
