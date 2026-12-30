# ADR 0006 — 接入 bilalgursen/liquid-glass 组件

> **状态：已被 ADR 0003 设计切换（2026-12-30）取代** — 已切换为纯 CSS 通透胶囊 + 语义外晕，
> 删除 `liquid-glass-react`、vendored 目录与 `@ui-sdk/*` 依赖，零新增依赖；本 ADR 仅保留历史记录。

- 状态：**已接受**
- 日期：2026-12-22

## 背景

导航、主按钮、项目卡片需要「真实折射」的液态玻璃。自研 shader 成本高且该库明确禁止重新实现；
用户指定使用 **bilalgursen/liquid-glass**（不是 glassy-liquid）。

## 决策

- 用 shadcn CLI 按官方命令安装（`shadcn@4.24.1`，不用 `@latest`）到 `src/components/liquid-glass/`：
  - `button-group`（导航 `GlassButtonGroup`）
  - `button`（主 CTA `GlassButton`）
  - `card`（项目卡片 `GlassCard`：首页 Bento 与 `/projects/` 列表页）
- 源码**原样保留**：不改组件文件，只通过 props / `className` / `--glass-tint` 定制
- 许可证：MIT（`src/components/liquid-glass/LICENSE` 原样保留）；引入时上游 commit 记在
  `src/components/liquid-glass/README.md`（`eb79ea775ff7f099145a2731c4468dc756337fbf`），更新需重新复制
- 我们自己的包装放在 `src/components/islands/*.tsx`（遵守项目全部规则）
- 第三方目录从 ESLint / Prettier / 「禁止裸色值」规则中豁免（`.prettierignore` + `eslint.config.mjs`）
- 依赖：`@ui-sdk/core`、`@ui-sdk/react`（`GlassButton` / `GlassButtonGroup` 的行为来自它，beta 版本）
- 挂载方式：
  - 导航、主按钮：`client:idle`（SSR 输出 HTML，hydration 延后到空闲）
  - 卡片：`client:visible`（进入视口才 hydration）
- 配套改动：Tailwind v4 的 `@custom-variant dark` 指向 `[data-theme='dark']`（组件 CSS 兜底里有 `dark:` 类）

## `live` 与性能 / 耗电测量

`GlassCard` 在动态背景上按文档启用 `live`（每帧重绘玻璃）：

| 场景                                | FPS | 主线程占用（5s 窗口 TaskDuration） |
| ----------------------------------- | --- | ---------------------------------- |
| `live` 开（SwiftShader 软件 WebGL） | 10  | 5.036s（≈100%）                    |
| `live` 关（SwiftShader 软件 WebGL） | 60  | —                                  |
| 玻璃全部隐藏（基线）                | 60  | 0.095s                             |

- 测量环境：headless Chromium（Playwright），渲染器为 **SwiftShader（无 GPU）**。
  **有 GPU 的真实设备无法在此环境验证**（iOS Safari 由用户真机验证）。
- 结论/取舍（`live` 开关实现于 `src/components/islands/useLiveGlass.ts`，判定纯函数在 `src/lib/glass.ts`，有单测）：
  - `prefers-reduced-motion: reduce` → 关闭 `live`（极光背景此时也静止，无需每帧重绘）
  - 检测到**软件 WebGL 渲染器**（SwiftShader / llvmpipe / Software / Basic Render 等）→ 关闭 `live`
    （软件渲染下每帧重绘会占满主线程，见上表）
  - 两者都不满足时才开启 `live`（默认 false，hydration 后再按条件打开）
  - 未放宽 Lighthouse 门槛（仍 ≥ 90；当前 4 页 100）

## 兜底

- 无 WebGL2 → 组件内置退回普通 CSS 外观（不空白）
- `prefers-reduced-motion: reduce` → 组件自身减少动效；极光静止；我们关闭卡片的 `live`
- `prefers-reduced-transparency: reduce` → 我们隐藏玻璃画布，`.glass` / `[data-glass-host]` 改为不透明

## 代价

- 首页 JS 体积显著增加（gzip 后 React + glass 引擎 ≈ 130KB，详见 PR 的包体积对比）
- 依赖 `@ui-sdk/*` 的 beta 版本；升级可能破坏兼容
- 引入 React island 的 hydration 成本（导航与按钮首屏即在）

## 被否方案

| 方案                                | 否决原因                                     |
| ----------------------------------- | -------------------------------------------- |
| 自写玻璃 shader                     | 库规则禁止；成本高                           |
| `glassy-liquid`                     | 用户明确指定不用                             |
| 改为 `client:only` 以避免 hydration | SSR 无 HTML → 无 JS / 首屏空白，违背验收要求 |
