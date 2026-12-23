'use client';

import {
  GlassButtonGroup,
  GlassButtonGroupItem,
} from '@/components/liquid-glass/glass-button-group';

export interface GlassNavLink {
  label: string;
  href: string;
  active?: boolean;
}

/**
 * 导航玻璃按钮组（React island）
 * 数据由 Astro 侧传入，这里只负责渲染与交互。
 * `tinted` + token 颜色：跟随 data-theme 的深浅色切换。
 */
export function GlassNavGroup({ items }: { items: GlassNavLink[] }) {
  return (
    <GlassButtonGroup
      aria-label="主导航菜单"
      size="md"
      material="tinted"
      className="bg-[var(--color-surface)] text-[var(--color-text)]"
    >
      {items.map((item) => (
        <GlassButtonGroupItem
          key={item.href}
          asChild
          className={item.active ? 'nav-highlight' : undefined}
        >
          <a
            href={item.href}
            aria-current={item.active ? 'page' : undefined}
            className={item.active ? 'text-[var(--color-nav-active)]' : 'text-[var(--color-text)]'}
          >
            {item.label}
          </a>
        </GlassButtonGroupItem>
      ))}
    </GlassButtonGroup>
  );
}
