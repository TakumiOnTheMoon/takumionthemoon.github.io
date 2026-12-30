'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { GlassSurface } from './GlassSurface';

export interface GlassNavLink {
  label: string;
  href: string;
  active?: boolean;
}

/**
 * 导航通透胶囊工具栏（React island → 纯 CSS 胶囊）
 * 数据由 Astro 侧传入；方向键在链接间移动焦点，选中/悬停/聚焦共用平滑滑移胶囊。
 */
export function GlassNavGroup({ items }: { items: GlassNavLink[] }) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLAnchorElement | null>(null);
  const [animated, setAnimated] = useState(false);

  const moveCursor = (el: HTMLElement) => {
    const track = trackRef.current;
    if (!track) return;
    track.style.setProperty('--nav-cursor-x', `${el.offsetLeft}px`);
    track.style.setProperty('--nav-cursor-w', `${el.offsetWidth}px`);
    track.style.setProperty('--nav-cursor-opacity', '1');
  };

  /** 离开悬停/聚焦后回到当前选中项，而不是突然隐藏 */
  const restoreActive = () => {
    if (activeRef.current) {
      moveCursor(activeRef.current);
    } else {
      trackRef.current?.style.setProperty('--nav-cursor-opacity', '0');
    }
  };

  // 挂载后同步定位到选中项，再启用过渡，避免从左侧滑入的跳动
  useEffect(() => {
    restoreActive();
    const raf = requestAnimationFrame(() => setAnimated(true));
    const onResize = () => restoreActive();
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, []);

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
      <GlassSurface className="w-max" padding="4px" contentClassName="flex items-center">
        <div
          ref={trackRef}
          className="nav-track relative flex w-max items-center gap-1 whitespace-nowrap"
          onPointerLeave={restoreActive}
          onBlur={restoreActive}
        >
          <span
            className={`nav-cursor ${animated ? 'nav-cursor--animated' : ''}`}
            aria-hidden="true"
          />
          {items.map((item) => (
            <a
              key={item.href}
              ref={item.active ? activeRef : undefined}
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
