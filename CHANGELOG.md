# Changelog

本项目遵循 [Conventional Commits](https://www.conventionalcommits.org/) 与 [Semantic Versioning](https://semver.org/)。

## [Unreleased]

### Changed

- **设计切换为「通透胶囊 + 极细内描边 + 低饱和语义外晕 + 近临界阻尼形变」**（零新增依赖）：
  退休 `liquid-glass-react` 与 vendored `bilalgursen/liquid-glass`（`src/components/liquid-glass/` 已删除），
  移除 `astro.config.mjs` 的 `navigator` shim 与 `.lg-surface` 兼容层；`GlassSurface.tsx` 改为纯 CSS 胶囊适配层
  （`backdrop-filter` 轻模糊 + 1px `inset` 高光内描边 + 多层柔和影 + 蓝→紫→粉桃 / 绿 / 暖橙语义外晕），
  浅/深主题分别调校 `--capsule-*`；`--ease-spring` 调为近临界阻尼（无抖动过冲）
- 导航选中/悬停/聚焦共用平滑滑移胶囊（只动 `transform` 与 `width`）；主题切换与复制按钮严格几何居中；
  `CopyEmailButton` 默认通透胶囊 → 复制成功绿色 `✓ 已复制` 外晕，失败暖橙提示外晕（保留 `aria-live` 与 `execCommand` 兜底）
- `ReadProgress` 胶囊 HUD 与三位 `NumberRoll` / 进度环 / `aria-valuenow` 完全一致（`100%` 不截断）；
  Hero 新增极低透明度纯 CSS `transform` 呼吸氛围底光；`SplitText` 保留 `70ms` stagger / `680ms` 单字时长并补齐降部空间
- 文档同步：`docs/adr/0003-motion-strategy.md`、`docs/design.md`、`AGENTS.md`、`README.md`、`docs/runbook.md`

### Fixed

- **动效脚本只在首页加载**，导致其他页面缺少光标光晕、且 `.reveal` 元素（`/about/`、`/projects/`、`/blog/`）
  停在 `opacity: 0` 内容不可见；现在动效初始化移入 `BaseLayout`，所有页面统一（仍按空闲时机加载，不占首屏）

### Added

- 动效节奏调优（借鉴 8 个开源 UI 动效库的交互模式，**零新增依赖**，见 ADR 0003 补充）：
  - `tokens.css` 新增 `--ease-snap` / `--ease-spring` / `--ease-emphasized` / `--dur-spring` /
    `--dur-flow` / `--hero-stagger` / `--progress-height`
  - Hero 标题逐字 stagger 入场（`SplitText.astro`，跨字连续渐变，`aria-label` 读屏友好，reduced-motion 关闭）
  - 导航选中高亮弹簧入场、主题切换图标与玻璃按钮按压回弹（`--ease-spring`）
  - 关于页新增玻璃「复制邮箱」按钮（`CopyEmailButton.tsx`，复制→已复制完成态 + `aria-live`）
  - 文章页新增顶部阅读进度条与逐位滚动百分比（`ReadProgress.astro` / `NumberRoll.astro`）
- 极光背景：`body::before` 上 3+ 层低透明度品牌色光斑，缓慢流动（只动 `transform`），`prefers-reduced-motion` 下静止
- 浅色主题改为淡紫→淡粉→淡橙柔和渐变底（不再是纯白），同样叠加光斑
- 接入 [bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)（MIT，原样源码 + 引入 commit 记录）：
  - 桌面导航 → `GlassButtonGroup`
  - Hero 主按钮「查看项目」→ `GlassButton`
  - 项目卡片 → `GlassCard`（首页 Bento + `/projects/` 列表页）
- React 19 island（`src/components/islands/`）：导航/按钮 `client:idle`、卡片 `client:visible`
- **`live` 自动关闭**：检测到软件 WebGL 渲染器（SwiftShader / llvmpipe / Software / Basic Render）
  或 `prefers-reduced-motion: reduce` 时不每帧重绘（`src/lib/glass.ts` + `useLiveGlass.ts`，有单测）
- `prefers-reduced-transparency: reduce` 下的不透明兜底；无 WebGL2 时退回 CSS 外观
- E2E 测试：玻璃工具栏可访问性、键盘方向键、无 WebGL2 回退、reduced-transparency 规则、默认深色、极光背景动效、
  `/projects/` 玻璃卡片、手机端 CLS < 0.1
- 单元测试：`src/lib/glass.ts`（渲染器识别 / `live` 判定）
- ADR 0005（React 19 + Tailwind v4）、ADR 0006（liquid-glass 接入与测量）、ADR 0007（单一 `main` 分支模型）

### Changed

- **玻璃组件单点例外替换（随后已在本轮退休，见上方设计切换）**：引入 `liquid-glass-react@^1.1.1`（rdev/liquid-glass-react，MIT，peer React ≥19），
  删除 vendored `src/components/liquid-glass/`、`useLiveGlass.ts`、`src/lib/glass.ts` 及 `@ui-sdk/*` 依赖；
  所有调用点统一走 `GlassSurface.tsx` 适配层（详见 ADR 0003 补充）
- 修复 `NumberRoll` 100% 截断为 `10%` 的缺陷：新增百位列与 `splitPercentDigits` 单测；
  `ReadProgress` 增加 SVG 圆形进度环（CSS 变量驱动，无 React 重渲染）
- `CopyEmailButton` 补齐 `execCommand` 回退与 idle/copied/error 三态；导航新增平滑让位指示片

- **分支模型收敛为单一 `main`**：`main` 保存源码并作为默认分支；删除 `source` 分支
- GitHub Pages 部署改为 **GitHub Actions**（`actions/upload-pages-artifact` + `actions/deploy-pages`），
  不再把构建产物推到分支（见 ADR 0007）
- CI 触发分支与分支保护规则从 `source` 迁移到 `main`
- **导航改版**：去掉外层毛玻璃底框；左侧保留纯文字站点名 `TakumiOnTheMoon`（渐变文字，无底框，手机端隐藏），
  右侧是 4 个玻璃导航按钮（手机端同样直接显示，不再用折叠菜单）+ 玻璃主题按钮（`GlassButton`，40×40）
- **导航组单独居中**：桌面端 `GlassButtonGroup` 绝对居中于头部（与站点名 / 主题按钮的宽度无关）；
  手机端整组固定在页面底部居中浮起（含 `safe-area`），站点名现在手机端也显示；body 底部留白避免遮挡页脚
- **选中项加浮动玻璃高亮**：`aria-current="page"` 的导航项叠一层 `.nav-highlight`（半透明 + backdrop blur +
  内描边 + 阴影，类似 iOS 分段控件）；深/浅色各有 token（`--color-nav-highlight*`、`--shadow-nav-highlight`）
- **整站面板玻璃化**：新增 `GlassPanel`（封装 `GlassCard`，可包裹任意 Astro 内容）与 `GlassIconLinks`
  （页脚社交图标玻璃按钮）；About 摘要、最近文章、页脚、空状态、`/about/`、`/blog/` 列表与正文、
  `/projects/[slug]` 正文都从 CSS `.glass` 换成 liquid-glass；删除不再使用的 `ui/GlassPanel.astro`
- **主题默认跟随系统**（`auto`），可在「自动 / 浅色 / 深色」三档间手动循环切换，选择写入 `localStorage.theme`；
  系统主题变化时（处于 auto）会自动跟随（`html[data-theme-mode]` 记录模式）
- **光标光晕**改为「移动即显示」（`pointermove` 淡入，`pointerleave`/失焦淡出），此前需按下鼠标才显示
- **Tailwind CSS 3 → v4**：改用 `@tailwindcss/vite`，移除 `@astrojs/tailwind` 与 `tailwind.config.mjs`；
  设计变量仍在 `tokens.css`，通过 `global.css` 的 `@theme inline` 映射到工具类
- 修复 `-webkit-backdrop-filter` / `backdrop-filter` 声明顺序（v4 构建会去掉不带前缀的那条）

## [1.0.0] - 2026-12-22

### Added

- 全新的 Astro 5 静态个人主页：个人主页 + 作品集 + 博客
- 深色为主的视觉设计：紫→粉→橙流动渐变、Liquid Glass 面板、Bento Grid 作品区
- 首屏超大渐变标题（逐字入场）、头像 Story 渐变光环
- 滚动入场、悬停倾斜、光标光晕等微交互（按需加载，尊重 `prefers-reduced-motion`）
- 深浅色主题切换（默认深色，持久化到 localStorage）
- 内容集合（`projects` / `posts`）+ 内容与代码分离的配置（`src/config/*`）
- 设计变量统一在 `src/styles/tokens.css`
- SEO：canonical、Open Graph、Twitter Card、JSON-LD、sitemap、RSS、robots.txt
- 自定义 404、空状态、图片加载失败兜底
- 单元测试（Vitest）、E2E（Playwright，桌面 + 手机，含 axe 无障碍检查）
- Lighthouse CI（性能 / 可访问性 / 最佳实践 / SEO ≥ 90）
- lychee 内部链接检查
- GitHub Actions：`CI`（质量门禁）与 `Deploy to GitHub Pages`
- Dependabot（npm + GitHub Actions）
- 工程文档：`docs/requirements.md`、`docs/design.md`、`docs/adr/*`、`docs/runbook.md`、`docs/backlog.md`、`docs/placeholder-content.md`、`AGENTS.md`

### Changed

- 仓库从 Hexo 5 迁移到 Astro 5
- 删除旧 Hexo 源文件（源文件保留在 `v1.0.0-hexo` tag 中以便回退）

[1.0.0]: https://github.com/TakumiOnTheMoon/takumionthemoon.github.io/releases/tag/v1.0.0
