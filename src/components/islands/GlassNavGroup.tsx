'use client';

import { useRef, type KeyboardEvent } from 'react';
import { GlassSurface } from './GlassSurface';

export interface GlassNavLink {
  label: string;
  href: string;
  active?: boolean;
}

/**
 * 导航玻璃按钮组（React island → Liquid Glass React）
 * 数据由 Astro 侧传入；方向键在链接间移动焦点，选中项叠浮动玻璃高亮。
 */
export function GlassNavGroup({ items }: { items: GlassNavLink[] }) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const moveCursor = (el: HTMLElement) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.setProperty('--nav-cursor-x', `${el.offsetLeft}px`);
    track.style.setProperty('--nav-cursor-w', `${el.offsetWidth}px`);
    track.style.setProperty('--nav-cursor-opacity', '1');
  };

  const hideCursor = () => trackRef.current?.style.setProperty('--nav-cursor-opacity', '0');

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    const links = Array.from(toolbarRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []);
    const index = links.indexOf(document.activeElement as HTMLAnchorElement);
    if (index === -1 || links.length === 0) return;
    event.preventDefault();
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % links.length
        : (index - 1 + links.length) % links.length;
    links[next]?.focus();
  };

  return (
    <div ref={toolbarRef} role="toolbar" aria-label="主导航菜单" onKeyDown={handleKeyDown}>
      <GlassSurface
        className="w-max"
        padding="4px"
        cornerRadius={999}
        displacementScale={48}
        blurAmount={0.02}
        saturation={130}
        aberrationIntensity={1.2}
        elasticity={0.1}
        contentClassName="flex items-center"
      >
        <div
          ref={trackRef}
          className="nav-track relative flex w-max items-center gap-1 whitespace-nowrap"
          onPointerLeave={hideCursor}
          onBlur={hideCursor}
        >
          <span className="nav-cursor" aria-hidden="true" />
          {items.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              onPointerEnter={(e) => moveCursor(e.currentTarget)}
              onFocus={(e) => moveCursor(e.currentTarget)}
              className={`spring-hit rounded-pill relative z-10 inline-flex h-8 shrink-0 items-center justify-center px-3.5 text-sm font-semibold no-underline transition-colors ${
                item.active
                  ? 'nav-highlight text-[var(--color-nav-active)]'
                  : 'text-[var(--color-text)]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </div>
      </GlassSurface>
    </div>
  );
}
