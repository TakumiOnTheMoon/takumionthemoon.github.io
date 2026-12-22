# TakumiOnTheMoon.github.io

> 个人博客 / GitHub 动态页，基于 [Hexo](https://hexo.io/) + [Matery](https://github.com/blinkfox/hexo-theme-matery) 主题构建。

## 线上地址

https://takumionthemoon.github.io/

> 仓库原名 `imTakumi.github.io`，已重命名为 `takumionthemoon.github.io`，以便作为 GitHub Pages 的**用户站点**（根域名）发布。

## 仓库分支说明

| 分支 | 内容 |
| --- | --- |
| `source` | Hexo 源文件（文章、主题、配置），**日常在这里修改** |
| `main` | 构建产物（HTML/CSS/JS），由 GitHub Actions 自动生成，**不要手动修改** |

## 工作流

推送 `source` 分支后，`.github/workflows/hexo.yml` 会自动执行：

1. `npm ci` 安装依赖
2. `hexo clean && hexo generate` 生成静态站点
3. 把 `public/` 推送到 `main` 分支，GitHub Pages 从 `main` 提供访问

也可以在 GitHub 仓库的 **Actions → Build and Deploy Hexo → Run workflow** 手动触发。

## Pages 配置

**Settings → Pages → Build and deployment → Source 选择 `Deploy from a branch` → Branch 选择 `main` / `/ (root)`**

原生部署分支为 `main`，由 `pages-build-deployment` 工作流自动构建。更换仓库名或分支后无需手动改这里。

## 本地开发

```bash
# 安装依赖
npm ci

# 本地预览（http://localhost:4000）
npm run server

# 生成静态文件到 public/
npm run build

# 清理缓存
npm run clean
```

## 写文章

```bash
npx hexo new "文章标题"
```

文章生成在 `source/_posts/` 下，编辑完成后提交并推送到 `source` 分支即可自动发布。

## 目录结构

```
.
├── .github/workflows/hexo.yml   # 自动构建 & 发布
├── source/                      # 博客源文件（文章、页面、数据）
│   ├── _posts/                  # 文章
│   ├── _data/friends.json       # 友情链接
│   └── about/ contact/ friends/ # 自定义页面
├── themes/matery/               # Matery 主题（含主题配置 _config.yml）
├── scaffolds/                   # 新建文件模板
└── _config.yml                  # Hexo 站点配置
```

## 备注

- 评论系统使用 Valine（LeanCloud 国际版），配置位于 `themes/matery/_config.yml` 的 `valine` 段。
- 站内图片资源位于 `themes/matery/source/medias/`。
- `package-lock.json` 中的 `resolved` 地址已统一为 `https://registry.npmjs.org/`，避免旧镜像（nlark / npmmirror / taobao）失效导致安装失败。
- 主题中首页 GitHub 按钮、社交链接、Fork 角标已改为指向 `TakumiOnTheMoon` 本人的 GitHub / 本仓库。
- 仓库里仍保留了 Dependabot 在 2022 年左右开的若干升级 PR（Hexo 5 → 6/7、generator 等主版本变更）。这些涉及大版本升级与主题兼容性，升级前建议：
  1. 在本地 `npm ci` 后跑 `npm run build`；
  2. 打开浏览器检查首页、文章页、评论、搜索、归档是否正常；
  3. 确认无误后再合并对应 PR 并删除旧分支。


