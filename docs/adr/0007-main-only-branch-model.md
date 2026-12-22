# ADR 0007 — 收敛为单一 `main` 分支 + GitHub Actions 部署 Pages

- 状态：**已接受**（用户确认）
- 日期：2026-12-22
- 取代：ADR 0002

## 背景

ADR 0002 采用「`source` 源码 + `main` 构建产物」两个长期分支、Pages 从 `main` 分支部署。
用户要求：**长期分支理论上只有 `main`**（+ 当前研发分支，偶尔的大版本分支）；
凡验证并部署过的内容都应合并进 `main`。

## 决策

- **`main`**：唯一长期分支，保存源代码，并设为**默认分支**
- 研发分支：从 `main` 切出，PR 合并回 `main` 后删除
- GitHub Pages：`Build and deployment → Source: GitHub Actions`
  - `deploy.yml` 用 `actions/upload-pages-artifact` + `actions/deploy-pages`（不再推构建产物分支）
  - 权限：`pages: write`、`id-token: write`；`environment: github-pages`
- 分支保护与 CI 从 `source` 迁移到 `main`（规则不变：必需状态检查、strict、禁 force push/删除、`enforce_admins: true`）
- 删除 `source` 分支；旧 tag `v1.0.0-hexo` 仍可用于回退

## 迁移步骤（一次性）

1. 在 `chore/main-branch-model` 分支改好 workflow 与文档
2. Pages 的 `build_type` 切为 `workflow`
3. 用新内容重写 `main`（原 `main` 只有构建产物，无需保留）
4. 默认分支改为 `main`；保护从 `source` 移到 `main`；删除 `source`

## 后果

- 长期分支只剩 `main`，历史连续（源码历史在 `main` 上，不再有孤儿产物分支）
- 部署产物不再进入 git（由 Pages artifact 承载）
- Pages 设置从「分支部署」变为「GitHub Actions」——已获用户确认
- 旧的 `pages build and deployment`（legacy）工作流不再出现

## 被否方案

| 备选                                          | 否决原因                  |
| --------------------------------------------- | ------------------------- |
| 维持 `source` + `main` 双长期分支（ADR 0002） | 不符合「只有 main」的要求 |
| `main` 存源码，产物放 `gh-pages` 分支         | 仍然多一个长期分支        |
