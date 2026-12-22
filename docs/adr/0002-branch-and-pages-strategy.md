# ADR 0002 — 分支模型与 Pages 发布策略

- 状态：**已被 ADR 0007 取代**（2026-12-22：收敛为只有 `main` 一个长期分支 + GitHub Actions 部署）
- 日期：2026-12-22

## 背景

- 仓库默认分支历史上是 `source`（Hexo 源文件），`main` 存放构建产物
- GitHub Pages 当前配置：`Deploy from a branch` → `main` / `/ (root)`（`legacy` build type）
- 用户已确认**不修改** Pages 的部署来源

## 决策

- **`source` 分支**：保存源码（Astro 项目、docs、CI 配置），日常开发在这里
- **`main` 分支**：只保存构建产物（`dist/`），由 GitHub Actions 自动推送，**不手改**
- Pages 继续从 `main` 分支 `/ (root)` 部署

## 工作流

- `Source - CI`（PR / push 到 `source`）：类型检查、Lint、格式、单测、E2E、链接检查、Lighthouse CI — 全部通过是合并前门禁
- `Source - Build & Publish`（push 到 `source` 的 main 通过 CI 后）：`astro build` → `peaceiris/actions-gh-pages` 推 `dist/` 到 `main`

## 备选方案（未采用）

| 备选                                               | 否决原因                                                 |
| -------------------------------------------------- | -------------------------------------------------------- |
| 用 `actions/deploy-pages`（Pages 从 Actions 部署） | 需要修改 Pages 源的 `build_type`，你明确要求先告知并确认 |
| 保留 `main` 为默认分支、源码放 `gh-pages`          | 与现有仓库结构相反，迁移成本高                           |

## 风险

- `source` 是默认分支，GitHub 的「PR 合并到 main」在 UI 上要注意选 base 分支
- `main` 每次被强制重写（`force_orphan: true`），历史记录不保留在 main，历史在 `source`
