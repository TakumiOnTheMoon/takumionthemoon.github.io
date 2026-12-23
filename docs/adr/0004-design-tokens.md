# ADR 0004 — 样式与设计 Token

- 状态：**已接受**
- 日期：2026-12-22

## 背景

要求：颜色等样式值统一用设计变量，不写裸色值；Tailwind CSS 4 与设计 token 需配合。

## 决策

- 设计变量集中在 `src/styles/tokens.css`（CSS 自定义属性），同时通过 `global.css` 的 `@theme inline` 映射到 Tailwind v4 工具类
- 组件内**禁止**裸色值/裸字号；需要新值先加到 tokens 再引用
- 深浅色通过 `html[data-theme]` + `:root` 变量覆盖实现；默认 `auto`（跟随系统 `prefers-color-scheme`），
  可手动切「自动 / 浅色 / 深色」，选择存 `localStorage.theme`
- 主题初始化脚本内联在 `<head>`（避免闪烁），按同一规则设置 `data-theme` 与 `data-theme-mode`，并监听系统主题变化

## 理由

- 单一事实来源，改一处全局生效
- 便于后续自动化检查（可加 stylelint 规则拦截裸值）

## 后果

- `tokens.css` 需持续维护，新增组件时先检查是否已有可用 token
