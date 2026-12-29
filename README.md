# TakumiOnTheMoon.github.io

> 个人主页 + 作品集 + 博客。基于 [Astro 5](https://astro.build/) + [Tailwind CSS v4](https://tailwindcss.com/) + React 19（仅 island），纯静态输出。

线上地址：**https://takumionthemoon.github.io/**

## 特性

- 深色为主的视觉：紫 → 粉 → 橙 的流动渐变、Liquid Glass 面板、Bento Grid 作品区
- 首屏超大渐变标题（逐字入场）、头像 Story 渐变光环
- 滚动入场、悬停倾斜、光标光晕（按需加载，尊重 `prefers-reduced-motion`）
- 深浅色主题切换（默认跟随系统，可切「自动 / 浅色 / 深色」）
- 内容与代码分离：改内容只动 `src/config/*` 与 `src/content/*`
- SEO：Open Graph、Twitter Card、JSON-LD、sitemap、RSS、robots.txt
- 质量门禁：类型检查、ESLint、Prettier、Vitest、Playwright、lychee、Lighthouse CI

## 本地运行

```bash
# 安装依赖（Node 版本见 .nvmrc）
npm ci

# 本地开发
npm run dev

# 构建 + 预览
npm run build
npm run preview
```

## 质量检查

```bash
npm run format:check   # Prettier
npm run lint           # ESLint
npm run check          # 类型检查（astro check）
npm test               # Vitest 单元测试
npm run test:e2e       # Playwright（首次需 npx playwright install chromium）
```

Lighthouse 与链接检查见 [docs/runbook.md](docs/runbook.md) 和 [AGENTS.md](AGENTS.md)。

## 目录结构

```
.
├── .github/
│   ├── workflows/ci.yml            # 质量门禁（PR / push 到 main）
│   ├── workflows/deploy.yml        # 构建并推送 main
│   ├── dependabot.yml
│   └── PULL_REQUEST_TEMPLATE.md
├── docs/                           # requirements / design / adr / runbook / backlog
├── public/                         # 静态资源（favicon、og-image、头像、robots.txt）
├── scripts/                        # 构建辅助脚本（生成 OG 图、分支保护配置）
├── src/
│   ├── components/ui/              # 通用组件（Astro）
│   ├── components/sections/        # 页面区块（Astro）
│   ├── components/islands/         # 我们的 React island（导航/按钮/卡片玻璃组件）
│   ├── islands/                    # React island（含 GlassSurface 适配层，liquid-glass-react）
│   ├── layouts/                    # 页面骨架
│   ├── pages/                      # 路由
│   ├── content/                    # projects / posts 内容集合
│   ├── config/                     # 个人信息、导航、社交链接
│   ├── styles/                     # tokens.css、global.css
│   └── lib/                        # motion / seo / github
├── tests/
│   ├── unit/                       # Vitest
│   └── e2e/                        # Playwright
├── AGENTS.md                       # 给后续开发者的规则与命令
├── CHANGELOG.md
└── README.md
```

## 改内容

| 想改什么                                 | 去哪改                       |
| ---------------------------------------- | ---------------------------- |
| 姓名、身份、简介、技能、经历、邮箱、头像 | `src/config/site.ts`         |
| 导航                                     | `src/config/nav.ts`          |
| 社交链接                                 | `src/config/social.ts`       |
| 项目                                     | `src/content/projects/*.mdx` |
| 文章                                     | `src/content/posts/*.mdx`    |
| 颜色 / 字号 / 间距                       | `src/styles/tokens.css`      |

> 当前有若干 **占位内容**（身份、简介、技能、项目等），清单见 [docs/placeholder-content.md](docs/placeholder-content.md)。

## 部署

- `main`：**唯一长期分支，源码 + 默认分支**；日常开发、PR 都指向它
- 研发分支：验证通过后开 PR 合并进 `main`，合并后删除
- Push 到 `main` 后，`.github/workflows/deploy.yml` 构建并用 `actions/deploy-pages` 部署到 GitHub Pages

GitHub Pages 设置：**Settings → Pages → Build and deployment → Source: GitHub Actions**。

更多细节见 [docs/runbook.md](docs/runbook.md)。

## 回滚

旧 Hexo 站点保存在 tag **`v1.0.0-hexo`** 中，需要时可 checkout 该 tag 恢复。
