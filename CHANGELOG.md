# Changelog

本项目遵循 [Conventional Commits](https://www.conventionalcommits.org/) 与 [Semantic Versioning](https://semver.org/)。

## [Unreleased]

### Changed

- **分支模型收敛为单一 `main`**：`main` 保存源码并作为默认分支；删除 `source` 分支
- GitHub Pages 部署改为 **GitHub Actions**（`actions/upload-pages-artifact` + `actions/deploy-pages`），
  不再把构建产物推到分支（见 ADR 0007）
- CI 触发分支与分支保护规则从 `source` 迁移到 `main`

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
