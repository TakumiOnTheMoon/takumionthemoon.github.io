# 运维手册（Runbook）

> 线上地址：https://takumionthemoon.github.io/
> 仓库：https://github.com/TakumiOnTheMoon/takumionthemoon.github.io

## 1. 架构

- **源码**：`source` 分支（Astro 项目）
- **产物**：`main` 分支（`dist/`，由工作流推送）
- **部署**：GitHub Pages，从 `main` 分支 `/ (root)` 部署（`Deploy from a branch`，`legacy` 构建）
- **CI/CD**：
  - `.github/workflows/ci.yml`：质量门禁（PR / push 到 `source`）
  - `.github/workflows/deploy.yml`：push 到 `source` 后构建并推送 `main`

## 2. 日常发布流程

1. 从 `source` 切分支：`git checkout -b feat/xxx source`
2. 小步提交（Conventional Commits）
3. 推送并开 PR 到 `source`
4. 等 CI 全绿（quality / e2e / links / lighthouse）
5. 合并 PR
6. `Deploy to GitHub Pages` 自动运行，构建并更新 `main`
7. GitHub Pages 约 1 分钟后生效

## 3. 回滚

### 3.1 回滚站点到上一次部署

```bash
# 查看 main 最近的部署提交
git fetch origin main
git log origin/main --oneline -5

# 把 main 重置到上一个正常的部署提交（保留历史用 revert，或直接强制）
git push --force origin <上一版本提交>:main
```

更简单的办法：在 GitHub 仓库 **Actions → Deploy to GitHub Pages** 里找到上一个成功的 workflow run，点 **Re-run all jobs**（它会重新构建对应提交并推 `main`）。

### 3.2 回滚这次重构（回到 Hexo 站点）

旧站点源码在 tag `v1.0.0-hexo`：

```bash
git checkout -b revert/hexo v1.0.0-hexo
# 或者把 source 重置到该 tag（会丢弃 Astro 改动，谨慎）
```

旧 Hexo 构建产物在工作流出现前的 `main` 历史里（2021-12-09 的提交）。需要时可以 checkout 对应提交并强制推 `main`。

### 3.3 回滚代码改动

```bash
git revert <commit-sha>
git push origin source
```

## 4. 常见故障

| 现象            | 排查                                                                                |
| --------------- | ----------------------------------------------------------------------------------- |
| 页面 404        | 检查 Pages 设置是否仍为 `main` / `/ (root)`；检查 `Deploy to GitHub Pages` 是否成功 |
| 样式丢失        | 检查 `dist` 是否完整（构建日志）；确认 `tokens.css` 已引入                          |
| CI 红           | 打开 Actions 日志，按 quality → e2e → links → lighthouse 顺序看                     |
| Lighthouse < 90 | 看 `.lighthouseci` 报告（artifact），重点看 LCP 与 CLS                              |
| 链接检查失败    | 本地跑 `lychee --offline --no-progress --root-dir "$PWD/dist" "$PWD/dist"`          |

## 5. 依赖更新

- Dependabot 每周一自动开 PR（npm + GitHub Actions，minor/patch 自动分组）
- 每个 Dependabot PR 会触发 CI；全绿后合并
- 大版本升级（如 Astro 主版本）需要手动：
  1. 本地 `npm ci`
  2. 按 `docs/adr/` 评估影响
  3. `npm run check && npm run test && npm run build && npm run test:e2e`
  4. 打开本地页面目测（桌面 + 手机）
  5. 在 PR 里附截图后再合并

## 6. 分支保护（已配置）

已在 GitHub 仓库为 `source` 分支启用保护：

- Require a pull request before merging（`required_approving_review_count: 0`，单人维护无需他人审查）
- Require status checks to pass：`Quality gates`、`E2E tests`、`Link check`、`Lighthouse CI`
- Require branches to be up to date before merging（`strict: true`）
- Require conversation resolution
- Do not allow force pushes / deletions
- **enforce_admins: true**（管理员同样受状态检查约束，不能用 admin 权限绕过）

已合并的 PR 会触发 `Deploy to GitHub Pages`。**不要直接 push 到 `source`**（已被拒绝）。

对应的 API 命令（需 admin 权限）：

```bash
# 读取当前保护
gh api repos/TakumiOnTheMoon/takumionthemoon.github.io/branches/source/protection

# 应用保护（JSON 见仓库 scripts/protect-branch.json，需先走 PR 合并该文件改动）
gh api -X PUT repos/TakumiOnTheMoon/takumionthemoon.github.io/branches/source/protection \
  --input scripts/protect-branch.json
```

### 更新 Dependabot PR 时

Dependabot PR 的分支在 `source` 变化后会 `BEHIND`。用本地 rebase + force push：

```bash
git checkout -B dependabot/<name> origin/dependabot/<name>
git rebase source
git push --force-with-lease origin dependabot/<name>
```

（`gh pr update-branch` 会因缺少 `workflow` scope 被拒绝。）

## 7. 密钥与权限

- 仓库里不存任何密钥；CI 使用 `GITHUB_TOKEN`（工作流自动提供）
- 本地 `GH_TOKEN` 放在 `~/.config/github.env`（权限 `600`，不提交）
- 生产部署用 GitHub Pages 内置机制，无需额外密钥

## 8. 性能预算

| 指标                                            | 预算    |
| ----------------------------------------------- | ------- |
| Lighthouse Performance（桌面）                  | ≥ 90    |
| Lighthouse Accessibility / Best Practices / SEO | ≥ 90    |
| 首页 JS（gzip）                                 | ≤ 60 KB |
| LCP                                             | ≤ 2.5s  |
| CLS                                             | ≤ 0.1   |

## 9. 内容更新

- 改文案/身份/技能：`src/config/site.ts`
- 加项目：在 `src/content/projects/` 新建 `.mdx`（参考 `placeholder-project.mdx`）
- 加文章：在 `src/content/posts/` 新建 `.mdx`
- 改头像：替换 `public/images/avatar.jpg`
- 改 OG 图：`node scripts/generate-og.mjs` 或直接替换 `public/og-image.png`
