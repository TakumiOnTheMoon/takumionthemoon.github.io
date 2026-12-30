# 设计文档 — takumionthemoon.github.io

> 状态：**待确认**（阶段 2 / 6）
> 最后更新：2026-12-22

## 1. 视觉规范

### 1.1 关键词与氛围

- **深色为主**（默认 dark），紫 → 粉 → 橙 的流动渐变作为唯一高饱和度元素，其余大面积留暗
- **通透胶囊 + 语义外晕**（纯 CSS）：微透表面 + `backdrop-filter` 轻模糊 + 1px 极细高光内描边（`inset`）+ 多层柔和影，交互/完成/提示态叠低饱和语义外晕（蓝→紫→粉桃 / 绿 / 暖橙），不依赖 `feDisplacementMap` 或 WebGL
- **近临界阻尼形变**：`--ease-spring: cubic-bezier(0.2, 1.04, 0.32, 1)`，胶囊切换与导航滑移干脆不抖动
- **Bento Grid**：作品区用不规则便当盒网格，卡片尺寸按内容权重区分（大卡 2×2、中卡 2×1、小卡 1×1）
- **Instagram 氛围**（不出现其 logo / 名称 / 图标）：头像 Story 式渐变光环、项目区可点开“故事”式详情、首屏超大标题
- 整体气质：**炫酷但不噪**，一个招牌效果做足，其余克制

### 1.2 色彩 Token（写入 `src/styles/tokens.css`）

```
--grad-1: #7C3AED   /* 紫 */
--grad-2: #EC4899   /* 粉 */
--grad-3: #FB923C   /* 橙 */

深色（默认）：
--bg:            #0A0A0F   /* 页面背景（近黑带紫调） */
--bg-gradient:   none
--surface:       #131320   /* 卡片底 */
--surface-glass: rgba(19, 19, 32, 0.55)
--border:        rgba(255, 255, 255, 0.12)
--text:          #F5F5FA   /* 正文（对 --bg 对比 ≈ 16:1） */
--text-muted:    #A1A1B5   /* 次要文字 */
--text-subtle:   #8B8BA3
--accent:        #C084FC
--aurora-1:      rgba(124, 58, 237, 0.42)   /* 极光光斑 1（紫） */
--aurora-2:      rgba(236, 72, 153, 0.30)   /* 极光光斑 2（粉） */
--aurora-3:      rgba(251, 146, 60, 0.22)   /* 极光光斑 3（橙） */
--aurora-opacity: 1

/* 胶囊材质（通透 + 1px 内描边 + 多层柔和影） */
--capsule-bg:            rgba(22, 22, 36, 0.58)
--capsule-stroke:        rgba(255, 255, 255, 0.18)
--capsule-shadow:        0 1px 2px rgba(0,0,0,.32), 0 10px 28px rgba(0,0,0,.24)
--capsule-glow-accent:   蓝→紫→粉桃低饱和外晕（rgba(var(--glow-blue/purple/peach), .08–.16)）
--capsule-glow-success:  柔和绿色完成态外晕（rgba(var(--glow-green), .10–.18)）
--capsule-glow-warn:     暖橙轻提示外晕（rgba(var(--glow-orange), .08–.16)）
--hero-ambient-opacity:  0.12

浅色（手动切换）：
--bg:            #F3EEFB
--bg-gradient:   linear-gradient(160deg, #F6F1FD 0%, #F9F0F6 45%, #FDF3EA 100%)  /* 淡紫→淡粉→淡橙，不纯白 */
--surface:       #FFFFFF
--surface-glass: rgba(255, 255, 255, 0.62)
--border:        rgba(10, 10, 15, 0.14)
--text:          #16161D
--text-muted:    #44445A
--text-subtle:   #5C5C72
--accent:        #6D28D9
--aurora-1:      rgba(124, 58, 237, 0.16)
--aurora-2:      rgba(236, 72, 153, 0.14)
--aurora-3:      rgba(251, 146, 60, 0.12)
--aurora-opacity: 0.85

/* 浅色胶囊：白底微透 + 柔和扩散影 + 轻彩光外晕 */
--capsule-bg:            rgba(255, 255, 255, 0.72)
--capsule-stroke:        rgba(255, 255, 255, 0.92)
--capsule-shadow:        0 1px 2px rgba(76,29,149,.06), 0 10px 28px rgba(76,29,149,.09)
--capsule-glow-accent:   蓝→紫→粉桃轻彩光外晕
--capsule-glow-success:  柔和绿色完成态外晕
--capsule-glow-warn:     暖橙轻提示外晕
--hero-ambient-opacity:  0.18
```

**主题默认跟随系统**（`auto`）；可在「自动 / 浅色 / 深色」之间手动切换，选择记在 `localStorage.theme`
（`html[data-theme]` 为生效的 `light|dark`，`html[data-theme-mode]` 为 `auto|light|dark`）。

**极光背景（aurora）**：`body::before` 固定定位（`fixed; inset: -25%`）的大面积光斑，由 4 层低透明度
`radial-gradient`（品牌色 `--aurora-1/2/3`）组成，缓慢漂移（`aurora-drift` 38s）。
动画**只动 `transform`**（`translate3d` / `scale`）；`prefers-reduced-motion: reduce` 时静止；
`prefers-reduced-transparency: reduce` 时降低不透明度。光斑放在内容之下（`z-index: -1`），让玻璃卡片有东西可折射。

渐变只用于：标题文字渐变、头像光环、按钮/卡片的 hover 描边等**装饰层**。正文与链接一律用纯色 token，保证对比度。

### 1.3 字体与字号

- 字体栈：系统 UI 字体优先（`-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif`），不加载网络字体（性能优先）
- 首屏标题 `clamp(3rem, 10vw, 7.5rem)`，字重 800，字距 `-0.04em`

| Token       | 值                            | 用途     |
| ----------- | ----------------------------- | -------- |
| `--fs-hero` | `clamp(3rem, 10vw, 7.5rem)`   | 首屏标题 |
| `--fs-h2`   | `clamp(1.75rem, 3vw, 2.5rem)` | 区块标题 |
| `--fs-h3`   | `1.25rem`                     | 卡片标题 |
| `--fs-body` | `1rem`                        | 正文     |
| `--fs-sm`   | `0.875rem`                    | 辅助信息 |

### 1.4 间距与圆角

- 间距刻度：`4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96` px
- 圆角：卡片 `--radius-card: 20px`，胶囊 `999px`，小元素 `12px`
- 容器最大宽度 `1180px`；移动端左右留白 `16px`，桌面 `32px`

### 1.5 动效原则

1. **招牌效果只有一个**：首屏标题的渐变流动 + 光标流光（仅桌面端、`hover: hover` 设备）
2. 其余是微交互：滚动入场、悬停倾斜（≤ 3deg）、卡片 hover 描边
3. 全部动效在 `prefers-reduced-motion: reduce` 下关闭（CSS + JS 双重判断）
4. 滚动动画逻辑拆到 `src/lib/motion.ts`，按需 `import()`，不阻塞首屏
5. 若使用 GSAP，仅用于 Hero 标题序列且动态 `import()`；否则纯 CSS 实现
6. **光标光晕**改为「移动即显示」：首次 `pointermove` 后淡入，指针离开窗口（`pointerleave`）或窗口失焦淡出；
   仍然只在桌面端 `hover: hover` 且未开启减少动效时启用
7. **极光背景**动画只动 `transform`，`prefers-reduced-motion` 下静止（见 §1.2）
8. **缓动节奏集中在 `tokens.css`**：`--ease-out`（入场快起慢收）、`--ease-snap`（跟手滑动）、
   `--ease-spring`（近临界阻尼，几乎无过冲）、`--ease-emphasized`（面板展开）；对应 `--dur-capsule` / `--dur-spring`
   / `--dur-flow` / `--hero-stagger: 70ms` / `--hero-char-dur: 680ms`。参考 Bézier Easing 的控制点调法，不引入运行时库
9. **借鉴 8 个开源 UI 动效库的交互模式，零新增依赖**（见 ADR 0003）：
   - React Bits SplitText → Hero 逐字入场（`src/components/ui/SplitText.astro`，连续渐变跨字，`--hero-stagger`）
   - Motion / Animate UI → 导航滑移胶囊（只动 `transform` / `width`）、主题图标与按钮按压近临界阻尼形变
   - Magic UI → 关于页复制邮箱绿色完成态外晕；文章页胶囊 HUD + 阅读进度条
   - NumberFlow → 阅读百分比逐位滚动（`src/components/ui/NumberRoll.astro`，`%` 独立对齐）
   - Liquid Glass 引擎已全部退休；dnd kit 无拖拽排序场景，不引入

### 1.6 图标

- 内联 SVG（stroke 风格，24×24，`currentColor`），**不用 emoji**
- 社交图标自托管 SVG，不引外部请求

### 1.7 通透胶囊组件（纯 CSS，零新增依赖）

- **设计方向**：「通透胶囊 + 1px 极细内描边 + 低饱和语义外晕 + 近临界阻尼形变」，
  不再使用 `feDisplacementMap` 透镜弯折 / WebGL；`bilalgursen/liquid-glass` 与 `liquid-glass-react` 均已退休，严禁两套玻璃并存
- 所有调用点统一走 `src/components/islands/GlassSurface.tsx` 适配层（`data-capsule` + `.capsule`），
  参数集中在 `tokens.css` 的 `--capsule-*`，组件内不写裸色值：
  - 胶囊（pill，`--radius-pill`）：导航、主题按钮、Hero 主按钮、复制邮箱按钮、页脚社交图标
  - 面板（panel，`--radius-card`）：项目卡片、About / 文章 / 页脚等内容面板（`GlassPanel`）
  - 语义外晕：`--capsule-glow-accent`（蓝→紫→粉桃微光，主按钮与悬停/聚焦）、
    `--capsule-glow-success`（绿色完成态，`CopyEmailButton` 复制成功）、
    `--capsule-glow-warn`（暖橙轻提示，复制失败区分）
  - 浅色：白底微透胶囊 + 柔和扩散影 + 轻彩光外晕；深色：低亮度半透面 + 1px 高光内描边 + 收敛外晕
- 使用位置：
  - 导航 → `GlassNavGroup`（4 个导航胶囊；桌面端绝对居中于头部，手机端固定在页面底部浮起含 safe-area；
    `.nav-highlight` 标记 `aria-current="page"`，`.nav-cursor` 作为共用滑移胶囊，只动 `transform` 与 `width` 平滑让位）
  - 站点名 `TakumiOnTheMoon` → 左侧纯文字（渐变文字，无底框）
  - 主题切换 → `GlassThemeToggle`（40×40 图标胶囊，「自动 / 浅色 / 深色」三档循环）
  - Hero 主 CTA「查看项目」、About「了解更多」→ `GlassLinkButton`（主/次）
  - 项目卡片、内容面板 → `GlassPanel` / `GlassProjectBento` / `GlassProjectList`（统一 `.capsule--panel`）
  - 页脚社交图标 → `GlassIconLinks`（40×40 图标胶囊）
- React island 按需挂载：导航与主按钮 `client:idle`（SSR 已出 HTML，hydration 延后），卡片 / 面板 `client:visible`
- **兜底**：
  - `prefers-reduced-motion: reduce` → 所有形变、导航滑移与光晕脉冲立即归位；极光与 Hero 氛围底光静止
  - `prefers-reduced-transparency: reduce` → 去掉 `backdrop-filter`，`.capsule` / `.nav-*` / 进度 HUD 退回不透明实体底色
  - Chrome / Safari / Firefox 均走同一套 CSS 胶囊与外晕，无位移折射的浏览器盲区

## 2. 首页视觉方案（关键）

```
┌───────────────────────────────────────────────────────────────┐
│  TakumiOnTheMoon        Home  Projects  Blog  About  [主题]  ← 站点名纯文字；导航组居中；选中项=浮动玻璃高亮 │
│  （手机端：导航组固定在页面底部居中浮起）                       │
│                                                               │
│   ┌──────────── 首屏 Hero ───────────────────────┐              │
│   │                                             │              │
│   │   把 想 法 做 成 简 单 的 东 西    ← 超大标题   │              │
│   │   （渐变流动文字：紫→粉→橙，逐字入场）          │              │
│   │                                             │              │
│   │   身份字符串 · 一句具体的话介绍自己在做什么     │              │
│   │   ◉ 头像（Story 渐变光环，缓慢旋转）           │              │
│   │   [查看项目]  [关于我]  ← 主/次按钮             │              │
│   └─────────────────────────────────────────────┘              │
│                                                               │
│   ── 作品 Bento Grid（便当盒）──────────────────────            │
│   ┌──────────────┬──────────┬───────────┐                     │
│   │ 项目 A (2×2) │ 项目 B   │ 项目 C    │                     │
│   │ 大图 + 摘要  │ (1×1)    │ (1×1)     │                     │
│   │              ├──────────┴───────────┤                     │
│   │              │ 项目 D (2×1)         │                     │
│   └──────────────┴──────────────────────┘                     │
│   卡片 hover：倾斜 + 渐变描边；点击展开“故事”详情层              │
│                                                               │
│   ── 关于摘要 ──  3 行简介 + 技能胶囊 + [了解更多]               │
│   ── 文章 ──     最近 3 篇（无文章则空状态）                     │
│   ── 页脚 ──     社交图标 + 版权 + RSS                          │
└───────────────────────────────────────────────────────────────┘
```

要点：

- 首屏**不是**居中大标题 + 三张卡片；而是左对齐超大标题 + 渐变流动文字 + 右侧头像光环的非对称布局
- 项目卡点开为全屏“故事”层（`<dialog>`），展示项目详情；关闭按钮清晰、可键盘 ESC 关闭
- 手机端：Hero 单列；Bento Grid 退化为单列或 2 列，卡片顺序按重要性排

### 2.1 各页布局

| 页面                | 布局要点                                                       |
| ------------------- | -------------------------------------------------------------- |
| `/`                 | Hero → Bento Grid 作品 → 关于摘要 → 文章 → 页脚                |
| `/projects/[slug]/` | 标题 + 返回链接；左信息（角色/年份/技术栈/链接），右大图；正文 |
| `/blog/`            | 文章卡片流（封面 + 标题 + 日期 + 摘要）；空状态                |
| `/blog/[slug]/`     | 正文排版（`max-width: 68ch`）、标题层级、代码块                |
| `/about/`           | 头像光环 + 简介 + 技能 + 经历；缺内容占位                      |
| `/404/`             | 大字 404 + “这里什么都没有” + 返回首页按钮                     |

## 3. 组件划分

```
src/
├── components/
│   ├── ui/                     # 通用、无业务语义
│   │   ├── GradientText.astro  # 渐变文字（含纯色回退）
│   │   ├── Badge.astro         # 胶囊标签
│   │   ├── Icon.astro          # 内联 SVG 图标
│   │   ├── Picture.astro       # 响应式图片（WebP/AVIF + alt + 懒加载 + 失败兜底）
│   │   ├── Button.astro        # 次按钮（Astro；主 CTA 用玻璃按钮）
│   │   ├── EmptyState.astro    # 空状态（GlassPanel）
│   ├── sections/               # 页面区块，含业务语义
│   │   ├── Hero.astro
│   │   ├── ProjectBento.astro  # Bento Grid（卡片由 GlassProjectBento island 渲染）
│   │   ├── AboutSummary.astro
│   │   ├── RecentPosts.astro
│   │   ├── SiteNav.astro
│   │   └── SiteFooter.astro
│   ├── islands/                # 我们自己的 React island（遵守全部项目规则）
│   │   ├── GlassSurface.tsx     # 纯 CSS 通透胶囊适配层（零新增依赖）
│   │   ├── GlassNavGroup.tsx   # 导航玻璃工具栏（client:idle，含选中项浮动玻璃高亮）
│   │   ├── GlassThemeToggle.tsx # 主题切换玻璃按钮（自动/浅色/深色，client:idle）
│   │   ├── GlassLinkButton.tsx # 主按钮/文字玻璃按钮（client:idle）
│   │   ├── GlassPanel.tsx      # 通用玻璃面板（包裹任意 Astro 内容，client:visible）
│   │   ├── GlassIconLinks.tsx  # 社交图标玻璃按钮（页脚，client:visible）
│   │   ├── GlassProjectBento.tsx # 首页项目卡片（client:visible）
│   │   └── GlassProjectList.tsx  # /projects/ 列表页卡片（client:visible）
│   └── StructuredData.astro    # JSON-LD
├── layouts/
│   ├── BaseLayout.astro        # <html>、meta、OG、主题初始化脚本
│   └── PostLayout.astro
├── pages/
│   ├── index.astro
│   ├── about.astro
│   ├── 404.astro
│   ├── blog/index.astro
│   ├── blog/[...slug].astro
│   └── projects/[slug].astro
├── content/                    # Content Collections（projects / posts）
│   └── config.ts
├── config/                     # 个人信息、导航、社交链接
│   ├── site.ts
│   ├── nav.ts
│   └── social.ts
├── styles/
│   ├── tokens.css
│   └── global.css
└── lib/
    ├── motion.ts               # 滚动入场、光标光晕、倾斜
    ├── github.ts               # 构建时拉取 GitHub 项目（失败兜底本地数据）
    └── seo.ts                  # 标题/描述/OG 拼装
```

## 4. 技术选型及理由

| 选择                           | 理由                                                      | 被否方案                               |
| ------------------------------ | --------------------------------------------------------- | -------------------------------------- |
| **Astro 5**（静态输出）        | 默认零 JS、内容集合内置、构建快，适合内容站               | Next.js（过重）、纯 HTML（难维护）     |
| **Tailwind CSS v4**            | `@tailwindcss/vite`；设计 token 通过 `@theme inline` 映射 | CSS Modules（重复多）                  |
| **React 19（仅 island）**      | 仅用于需要交互的胶囊控件；视觉由纯 CSS 实现，零新增依赖   | 引入第三方玻璃引擎（体积与兼容性代价） |
| **原生 CSS 动画 + 按需 JS**    | 性能预算紧；GSAP 仅用于 Hero 序列且动态 `import()`        | 全量 GSAP / Framer Motion（体积大）    |
| **TypeScript + `astro check`** | 类型检查可作 CI 门禁                                      | 纯 JS（无门禁）                        |
| **ESLint + Prettier**          | 统一风格，CI 可拦截                                       | —                                      |
| **Vitest**                     | 单测工具函数（`github.ts` 兜底、`seo.ts`、motion 判定）   | Jest（配置重）                         |
| **Playwright**                 | E2E：首页、导航、主题切换、项目 dialog、404、移动视口     | Cypress                                |
| **Lighthouse CI**              | 性能预算门禁（≥ 90）                                      | 手动跑                                 |
| **lychee**                     | 链接检查（内部 + 外部缓存）                               | 手点                                   |
| **Dependabot**                 | npm + GitHub Actions 自动更新 PR                          | Renovate                               |

> 详细决策记录见 `docs/adr/`。

## 5. 内容与配置分离

- `src/config/site.ts`：姓名、身份、简介、邮箱、头像、OG 图、站点标题/描述/URL
- `src/config/nav.ts`：导航项
- `src/config/social.ts`：社交链接（空数组则不渲染）
- `src/content/projects/*.mdx`：项目（frontmatter：title, summary, role, date, tags, links, cover, featured）
- `src/content/posts/*.mdx`：文章（title, date, summary, cover, tags）
- 组件只读这些数据，不写死文案。

## 6. 目录结构（预期）

```
.
├── .github/
│   ├── workflows/ci.yml           # 质量门禁（PR 与 push）
│   ├── workflows/deploy.yml       # push 到 main：构建 + actions/deploy-pages
│   ├── dependabot.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/
│   ├── requirements.md
│   ├── design.md
│   ├── adr/
│   ├── runbook.md
│   ├── backlog.md
│   └── placeholder-content.md     # 待补内容清单
├── public/
│   ├── favicon.svg / favicon.ico
│   ├── og-image.png
│   ├── robots.txt
│   └── images/
├── src/  （见 §3）
├── tests/
│   ├── unit/
│   └── e2e/
├── AGENTS.md
├── CHANGELOG.md
├── README.md
├── astro.config.mjs
└── package.json
```

## 7. 待确认的设计取舍

见下方问题与 `docs/backlog.md`。
