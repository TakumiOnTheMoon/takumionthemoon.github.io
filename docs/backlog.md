# Backlog（想法记录，未排期）

> 记录过程中想到的、但不在当前需求范围内的改进点。你确认后才排期。

## 视觉 / 交互

- [ ] 光标流光可加"磁吸"效果到卡片描边
- [ ] 项目 Bento 卡片的 hover 预览（桌面端）动态展示演示画面
- [ ] 深色模式下可选的背景网格/噪点（注意性能与喧宾夺主）
- [x] Hero 标题逐字入场的 stagger 时间可调（`--hero-stagger` token）

## 功能

- [ ] 命令面板（⌘K）快速跳转页面与文章
- [ ] 构建时拉取 GitHub 项目（Pinned Repos / 最近更新），失败时兜底本地 `src/content/projects`
- [ ] 博客标签筛选、按年归档
- [ ] RSS（`@astrojs/rss`）
- [x] 文章阅读进度条
- [ ] 站内搜索（纯前端 Pagefind，零后端）

## 工程 / 质量

- [ ] 图片构建期优化（Astro `<Image>` + sharp；当前先用占位）
- [ ] Stylelint 自定义规则：拦截组件中的裸色值
- [ ] Lighthouse CI 预算档位收紧（移动端 PWA 检查）
- [ ] 可选：提交前 husky + lint-staged
- [ ] 可选：`astro check` 与 TypeScript 严格模式全开

## SEO

- [ ] `og:image` 按站点名自动生成（satori / sharp）
- [ ] JSON-LD：`Person` + `WebSite`（首页做，项目/文章页可选）
- [ ] `robots.txt` + sitemap（Astro 自带，计划做）

## 内容（待你提供）

- 见 `docs/placeholder-content.md`，全部替换真实内容后才能算"完成内容"。

## Liquid Glass / 性能

- [x] `GlassCard` 的 `live` 在低端 / 无 GPU 设备上代价很大：已按设备能力关闭（软件 WebGL 渲染器检测 +
      `prefers-reduced-motion`，见 `src/lib/glass.ts` / `useLiveGlass.ts`）
- [ ] 考虑把导航与主按钮合并成一个 island，减少一次 `hydrateRoot`
- [ ] 评估改用 `client:visible` / 更晚的 `client:idle` 进一步降低首屏 hydration 成本（首页 JS gzip ≈80 KB 初始 / ≈147 KB 水合后）
- [x] 已替换为 npm 包 `liquid-glass-react@^1.1.1`（见 ADR 0003 补充），删除 `@ui-sdk/*` 与 vendored 目录
