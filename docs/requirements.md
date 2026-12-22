# 需求文档 — takumionthemoon.github.io

> 状态：**待确认**（阶段 1 / 6）
> 最后更新：2026-12-22

## 1. 背景与目标

原站点是基于 Hexo 5 + Matery 主题的博客，2021 年后基本未维护。仓库已重命名为 `takumionthemoon.github.io` 并作为 GitHub Pages **用户站点**发布，但内容只有一篇默认的 hello-world，主题仍是第三方模板，缺少现代视觉、SEO 与工程质量保障。

本次重构目标：

| 编号 | 目标 | 说明 |
| --- | --- | --- |
| G1 | 把站点从「Hexo 博客」升级为**个人主页 + 作品集 + 博客**三合一 | 首屏自我介绍、作品展示、可写作 |
| G2 | 建立可持续维护的工程体系 | 文档、分支策略、CI 质量门禁、版本与变更日志、运维手册 |
| G3 | 视觉有辨识度 | 深色为主、紫→粉→橙流动渐变、Bento Grid、Liquid Glass、首屏大标题动效 |
| G4 | 性能与无障碍达标 | Lighthouse 性能 / 可访问性 ≥ 90，尊重 `prefers-reduced-motion` |
| G5 | 内容与代码分离 | 个人信息、导航、项目数据集中在 `src/config` / `src/content`，改内容不改组件 |

**非目标（本次不做）**

- 不引入后端、数据库、SSR、复杂状态管理（纯静态输出）
- 不接入评论系统、登录、统计脚本（除非你明确同意）
- 不迁移 Hexo 的旧内容（只有一篇模板文章，不保留）
- 不做多语言（预留结构，不实现）
- 不接入 Instagram 的品牌名、logo、图标（只借鉴氛围）

## 2. 受众与使用场景

- **招聘方 / 合作方**：快速了解你是谁、做过什么，能直接点进项目或联系方式
- **同行 / 读者**：浏览文章、项目细节
- **你自己的维护视角**：改内容只动配置文件，发文章只加内容文件

## 3. 页面清单

| 路径 | 类型 | 内容 | 是否必须有 |
| --- | --- | --- | --- |
| `/` | 首页 | 首屏 Hero、Bento Grid 项目区、关于摘要、文章入口、页脚 | 必须 |
| `/projects/[slug]/` | 项目详情 | 单个项目：截2图、角色、技术栈、链接、时间 | 必须（有项目才有页面，无则空状态） |
| `/blog/` | 文章列表 | 文章卡片流 | 必须 |
| `/blog/[slug]/` | 文章详情 | Markdown/MDX 正文、日期、阅读时长 | 必须（无文章时空状态） |
| `/about/` | 关于 | 个人介绍、技能、经历（**缺的内容用占位符**） | 必须 |
| `/404` | 错误页 | 自定义 404，能返回首页 | 必须 |
| `/rss.xml` | 订阅 | RSS | 可选 |
| `/sitemap-index.xml` | SEO | 由 `@astrojs/sitemap` 生成 | 必须 |
| `/robots.txt` | SEO | 允许抓取 + 指向 sitemap | 必须 |

> 说明：项目与文章详情页均由内容集合（Content Collections）生成；若集合为空，列表页显示空状态而非报错。

## 4. 内容清单（需要你提供 / 待占位）

以下内容**当前仓库里没有可靠来源**，我不会编造，先用明显占位符，并在交付时列出清单：

| 字段 | 当前状态 | 占位方案 |
| --- | --- | --- |
| 真实姓名 / 昵称 | 只知道 GitHub 用户名 `TakumiOnTheMoon`，旧配置作者 `Takumi Wu` | 用 `Takumi Wu`，待确认 |
| 身份 / 职业标签 | 缺失 | 占位 `[你的身份]` |
| 一句话简介 | 缺失 | 占位 `[一句话介绍你自己]` |
| 技能列表 | 缺失 | 占位 3–5 项 |
| 项目列表（名称 / 描述 / 角色 / 技术栈 / 链接 / 截图 / 时间） | 缺失 | 1 个示例占位项目 + 说明 |
| 头像 | 旧主题有 `themes/matery/source/medias/avatar.jpg`，可复用为占位 | 复用并提示替换 |
| 社交链接 | 已知 GitHub `TakumiOnTheMoon`、邮箱 `samuikwu@gmail.com`；其余未知 | 只保留已确认的，其余留空 |
| 文章 | 只有 Hexo 模板 `hello-world.md` | 重建 1 篇「网站重构记录」或留空 |
| 经历 / 教育 | 缺失 | 占位 `[你的经历]` |

## 5. 非功能性需求

### 5.1 性能预算

| 指标 | 预算 |
| --- | --- |
| Lighthouse Performance（移动端） | ≥ 90 |
| Lighthouse Accessibility / Best Practices / SEO | ≥ 90，目标 ≥ 95 |
| LCP | ≤ 2.5s（移动端 Slow 4G） |
| CLS | ≤ 0.1 |
| 首页 JS（gzip 后） | ≤ 60 KB（GSAP 按需动态 `import()`，不阻塞首屏） |
| 图片 | 一律 WebP/AVIF + `width/height` + `loading="lazy"` + `decoding="async"`，首屏图 `fetchpriority="high"` |
| 字体 | 系统字体栈优先；如需网络字体，自托管 + `font-display: swap` + 子集化 |

### 5.2 可访问性

- 语义化标签、每页唯一 `h1`、合理标题层级
- 所有图片有 `alt`（装饰图 `alt=""`）；图片加载失败有兜底样式
- 全部交互可用键盘完成，Focus 可见（自定义 `:focus-visible` 样式）
- 文字对比度：正文 ≥ 4.5:1，大字 ≥ 3:1；渐变字有纯色回退
- 尊重 `prefers-reduced-motion: reduce`：关闭滚动动画、流动渐变、光标光晕、悬停倾斜
- 深色模式为默认，同时提供浅色模式切换（`prefers-color-scheme` + 手动切换持久化）

### 5.3 兼容性

- 移动优先；断点：`<640`、`640–1024`、`>1024`
- 现代浏览器（Chrome / Edge / Safari / Firefox 最近两个大版本）
- JS 关闭时仍能浏览内容（渐进增强，不依赖 JS 渲染主体内容）

### 5.4 安全与隐私

- 公开仓库，**不放**手机号、住址、内网地址、服务器 IP、任何密钥
- 不引用私有仓库内容
- 第三方脚本 / 统计：**不添加**，除 GitHub API 构建时拉取外无外部请求；如需添加先问你
- 外部链接 `rel="noopener noreferrer"`；图片加载失败不抛错

## 6. 验收标准

- [ ] `npm run build` 成功，产物为纯静态，无客户端路由依赖
- [ ] 首页 / 项目 / 博客 / 关于 / 404 全部可达，空集合有友好空状态
- [ ] 内容与代码分离：修改 `src/config/site.ts` 即可改姓名、简介、社交链接
- [ ] 所有颜色/字号/间距来自 `src/styles/tokens.css`（或等价 token 文件），组件中无裸色值
- [ ] `prefers-reduced-motion` 与深浅色切换实测有效
- [ ] CI 全部检查通过：类型检查、Lint、格式、单元测试、Playwright E2E、链接检查、Lighthouse CI
- [ ] PR 合并到 `main` 后自动部署到 GitHub Pages
- [ ] 有 `CHANGELOG.md`、语义化版本 tag、`docs/runbook.md` 回滚步骤
- [ ] Dependabot 已配置（npm + GitHub Actions）
- [ ] 交付时给出桌面/手机截图 + 测试结果
- [ ] 占位内容清单已列出

## 7. 风险与待确认

1. **Pages 发布来源需改动**（见 `docs/adr/0003-pages-deploy-strategy.md` 待定），改动前会向你确认
2. **默认分支是否为 `source`**：当前仓库 `source` 为 Hexo 源文件、`main` 为构建产物；重构后需定分支模型
3. **真实内容缺失**：需你补充或接受占位
4. **头像来源**：复用旧主题 `avatar.jpg` 还是你提供新图

## 8. 阶段划分

| 阶段 | 产出 | 需要你 |
| --- | --- | --- |
| 1 需求 | 本文件 + 待确认问题清单 | 确认需求与范围 |
| 2 设计 | `docs/design.md`、`docs/adr/*`、首页视觉方案 | 确认设计 |
| 3 开发 | 新分支 `feat/astro-rewrite`，小步 Conventional Commits | — |
| 4 测试 | 单测、E2E、链接检查、Lighthouse CI | 查看结果 |
| 5 发布 | PR → main 自动部署、版本 tag、CHANGELOG | 确认合并 |
| 6 运维 | `docs/runbook.md`、Dependabot | — |
