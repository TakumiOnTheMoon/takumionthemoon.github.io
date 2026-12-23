# 运维手册（Runbook）

> 线上地址：https://takumionthemoon.github.io/
> 仓库：https://github.com/TakumiOnTheMoon/takumionthemoon.github.io

## 1. 架构

- **源码**：`main` 分支（Astro 项目，**默认分支**，唯一长期分支）
- **部署**：GitHub Pages，`Build and deployment → Source: GitHub Actions`
  （`actions/upload-pages-artifact` + `actions/deploy-pages`，不再使用构建产物分支）
- **CI/CD**：
  - `.github/workflows/ci.yml`：质量门禁（PR / push 到 `main`）
  - `.github/workflows/deploy.yml`：push 到 `main` 后构建并部署到 Pages
- 研发分支：`main` 之外只应有当前研发分支（及偶尔的大版本分支），合并/关闭后删除

## 2. 日常发布流程

1. 从 `main` 切分支：`git checkout -b feat/xxx main`
2. 小步提交（Conventional Commits）
3. 推送并开 PR 到 `main`
4. 等 CI 全绿（quality / e2e / links / lighthouse）
5. 合并 PR
6. `Deploy to GitHub Pages` 自动运行，构建并部署
7. GitHub Pages 约 1 分钟后生效

## 3. 回滚

### 3.1 回滚站点到上一次部署

```bash
# 查看 main 最近的提交
git fetch origin main
git log origin/main --oneline -5

# 回滚代码改动（推荐，保留历史）
git revert <commit-sha>
git push origin main   # main 受保护：走 PR 或 admin 绕过
```

更简单的办法：在 GitHub 仓库 **Actions → Deploy to GitHub Pages** 里找到上一个成功的 workflow run 点
**Re-run all jobs**（重新部署对应提交的构建产物）。

### 3.2 回滚这次重构（回到 Hexo 站点）

旧站点源码在 tag `v1.0.0-hexo`，可以 checkout 出来作为分支查看/回退。

### 3.3 回滚代码改动

见 3.1 的 `git revert`。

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

已在 GitHub 仓库为 `main` 分支启用保护：

- Require a pull request before merging（`required_approving_review_count: 0`，单人维护无需他人审查）
- Require status checks to pass：`Quality gates`、`E2E tests`、`Link check`、`Lighthouse CI`
- Require branches to be up to date before merging（`strict: true`）
- Require conversation resolution
- Do not allow force pushes / deletions
- **enforce_admins: true**（管理员同样受状态检查约束，不能用 admin 权限绕过）

已合并的 PR 会触发 `Deploy to GitHub Pages`。**不要直接 push 到 `main`**（已被拒绝）。

对应的 API 命令（需 admin 权限）：

```bash
# 读取当前保护
gh api repos/TakumiOnTheMoon/takumionthemoon.github.io/branches/main/protection

# 应用保护（JSON 见仓库 scripts/protect-branch.json，需先走 PR 合并该文件改动）
gh api -X PUT repos/TakumiOnTheMoon/takumionthemoon.github.io/branches/main/protection \
  --input scripts/protect-branch.json
```

### 更新 Dependabot PR 时

Dependabot PR 的分支在 `main` 变化后会 `BEHIND`。用本地 rebase + force push：

```bash
git checkout -B dependabot/<name> origin/dependabot/<name>
git rebase main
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

> 注：接入 liquid-glass（React 19 + 玻璃引擎）后，首页 JS 实测：HTML 直接引用 ≈80 KB（gzip）、
> 含 island 水合 ≈147 KB（gzip）。这是引入该库的既定代价；是否把上面的 60 KB 预算上调到 160 KB 仍待确认。
> Lighthouse 门槛未调整（仍 ≥ 90，当前 4 页 100）。

## 9. 内容更新

- 改文案/身份/技能：`src/config/site.ts`
- 加项目：在 `src/content/projects/` 新建 `.mdx`（参考 `placeholder-project.mdx`）
- 加文章：在 `src/content/posts/` 新建 `.mdx`
- 改头像：替换 `public/images/avatar.jpg`
- 改 OG 图：`node scripts/generate-og.mjs` 或直接替换 `public/og-image.png`
