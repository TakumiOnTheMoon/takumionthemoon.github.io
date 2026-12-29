# AGENTS.md

给后续参与维护的 agent / 开发者的规则与常用命令。

## 项目概要

- 纯静态个人主页（个人主页 + 作品集 + 博客），Astro 5 + Tailwind CSS v4 + React 19（island）
- 仓库：`TakumiOnTheMoon/takumionthemoon.github.io`
- 线上：https://takumionthemoon.github.io/

## 分支模型

| 分支               | 用途                                                                       |
| ------------------ | -------------------------------------------------------------------------- |
| `main`             | **唯一长期分支，源码 + 默认分支**。日常开发、PR 都指向这里；合并后自动部署 |
| `feat/*` 等        | 研发分支，验证通过后开 PR 合并进 `main`，合并后删除                        |
| 大版本分支（偶尔） | 仅用于跨多个 PR 的大改造，完成后合并并删除                                 |

- 开发新功能：从 `main` 切分支 → 小步 Conventional Commits 提交 → 开 PR 到 `main`
- 合并到 `main` 后，`Deploy to GitHub Pages` 工作流构建并用 `actions/deploy-pages` 部署到 GitHub Pages
- `main` 分支受保护：不允许 force push / 删除，PR 必须通过状态检查
- 已合并 / 已关闭的研发分支应及时删除（只保留 `main` 与当前研发分支）

## 常用命令

```bash
npm ci            # 安装依赖（严格按 lockfile）
npm run dev       # 本地开发（http://localhost:4321）
npm run build     # 生产构建到 dist/
npm run preview   # 预览 dist/
npm run check     # Astro + TypeScript 类型检查
npm run lint      # ESLint
npm run format    # Prettier 写入
npm run format:check  # Prettier 检查（CI 用）
npm test          # Vitest 单元测试
npm run test:e2e  # Playwright E2E（需先 npx playwright install chromium）
```

Lighthouse 本地运行：

```bash
CHROME_PATH="$(...你的 Chrome 可执行文件...)" npx lhci autorun
```

链接检查（本地需 `brew install lychee`）：

```bash
lychee --offline --no-progress --root-dir "$PWD/dist" "$PWD/dist"
```

## 质量门禁（CI 必须全绿才能合并）

`.github/workflows/ci.yml` 在 PR / push 到 `main` 时运行：

1. **quality**：format:check → lint → check → test（单测）→ build
2. **e2e**：Playwright（桌面 + 手机）
3. **links**：lychee 内部链接检查
4. **lighthouse**：Performance / Accessibility / Best Practices / SEO 均 ≥ 90

任何一步失败都会阻止合并与部署。

## 内容在哪里改

| 内容                                     | 文件                         |
| ---------------------------------------- | ---------------------------- |
| 姓名、身份、简介、技能、经历、头像、邮箱 | `src/config/site.ts`         |
| 导航                                     | `src/config/nav.ts`          |
| 社交链接                                 | `src/config/social.ts`       |
| 项目                                     | `src/content/projects/*.mdx` |
| 文章                                     | `src/content/posts/*.mdx`    |
| 颜色/字号/间距等设计变量                 | `src/styles/tokens.css`      |

**规则**

- 组件内**不写裸色值 / 裸字号**，一律引用 `tokens.css` 里的变量
- 不改文案硬编码在组件里；文案来自 `src/config/*` 或内容集合
- 新增交互要尊重 `prefers-reduced-motion`
- 新增图片要有 `alt`、`width/height`、懒加载
- 不引入后端、数据库、复杂状态管理
- 不添加第三方脚本 / 统计（需要先问）
- 不放手机号、住址、内网地址、IP、密钥

## 玻璃组件（Liquid Glass React，单点例外）

玻璃效果使用 npm 包 **`liquid-glass-react@^1.1.1`**（[rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react)，MIT，peer `react >=19` / `react-dom >=19`），
替换了此前的 vendored `bilalgursen/liquid-glass`，**不允许双库并存**。详见 `docs/adr/0003-motion-strategy.md`。

- 所有玻璃调用点统一走 `src/components/islands/GlassSurface.tsx` 适配层：集中调校折射/模糊/圆角/色差参数，
  并在 `src/styles/global.css` 用 `.lg-surface` 修正库的装饰层定位与浅色主题高光
- `astro.config.mjs` 在 Node 20 SSR 下补 `navigator` shim；`GlassSurface.tsx` 解包 CJS/ESM 默认导出
- 该库在 Safari / Firefox 仅部分支持位移折射（无位移效果），`tokens.css` 的玻璃底色与边框提供可读性兜底
- 我们自己的 React island 放在 `src/components/islands/`（如 `GlassNavGroup.tsx`、`GlassLinkButton.tsx`），
  遵守全部项目规则；React 仅用于需要交互的玻璃组件，按 `client:idle` / `client:visible` 挂载，静态内容仍由 Astro 渲染

## 入口与结构

- `src/pages/index.astro` — 首页（Hero → Bento → About → Posts）
- `src/components/ui/` — 通用组件（GlassPanel、GradientText、Icon、Picture…）
- `src/components/sections/` — 页面区块（SiteNav、Hero、ProjectBento…）
- `src/components/islands/` — 我们的 React island（玻璃导航 / 玻璃主按钮 / 玻璃项目卡片 / `GlassSurface` 适配层）
- `src/lib/motion.ts` — 滚动入场 / 光标光晕（移动即显示）/ 悬停倾斜（按需 `import()`）
- `src/lib/seo.ts` — SEO 元信息拼装（有单测）
- `src/lib/github.ts` — 构建时拉取 GitHub 项目，失败时兜底本地数据（有单测）

## 回滚

- 旧 Hexo 站点保留在 tag `v1.0.0-hexo`
- 发布回滚：把 `main` 指向之前的部署提交（见 `docs/runbook.md`）
