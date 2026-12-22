# Liquid Glass UI（第三方源码）

本目录的组件是 **[bilalgursen/liquid-glass](https://github.com/bilalgursen/liquid-glass)** 的源码，
通过 shadcn CLI 原样复制（MIT License，见同目录 `LICENSE`）。**不要修改这里的文件**。
自定义只通过文档化的 props、`className`（`bg-*` / `text-*` / 尺寸）与 `--glass-tint` 变量。

## 来源

- 上游仓库：https://github.com/bilalgursen/liquid-glass
- 文档：https://liquidglass.onemorethink.dev
- 引入时上游 commit：`eb79ea775ff7f099145a2731c4468dc756337fbf`（2026-12-22）
- 引入方式：

  ```bash
  npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button-group.json
  npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button.json
  ```

  当前已安装：`glass-button-group`（含 `glass-popup`）、`glass-button`，以及共同依赖
  `engine.ts`、`glass-layer.tsx`、`dom-snapshot.ts`。

## 更新方式

按官方命令重新安装（**不要** `@latest`，用文档写明的 `shadcn@4.24.1`）：

```bash
npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button-group.json
npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button.json
```

如果 CLI 提示文件相同会跳过；如需强制覆盖加 `--overwrite`。
更新后把上面的「引入时上游 commit」更新为新的 HEAD，并跑一遍 CI。

## 本项目的豁免（见根目录 `AGENTS.md`）

- `src/components/liquid-glass/**` 不做 ESLint 检查、不做 Prettier 格式化、不受「禁止裸色值」规则约束
