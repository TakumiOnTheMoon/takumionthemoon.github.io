'use client';

import { useEffect, useState } from 'react';
import { GlassSurface } from './GlassSurface';

export type ThemeMode = 'auto' | 'light' | 'dark';

const KEY = 'theme';
const ORDER: ThemeMode[] = ['auto', 'light', 'dark'];
const LABELS: Record<ThemeMode, string> = {
  auto: '自动（跟随系统）',
  light: '浅色',
  dark: '深色',
};

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'auto' || value === 'light' || value === 'dark';
}

function effectiveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode !== 'auto') return mode;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyMode(mode: ThemeMode) {
  const root = document.documentElement;
  root.setAttribute('data-theme-mode', mode);
  root.setAttribute('data-theme', effectiveTheme(mode));
}

/** 自动：半明半暗的圆；浅色：太阳；深色：月亮 */
function ModeIcon({ mode }: { mode: ThemeMode }) {
  const common = {
    xmlns: 'http://www.w3.org/2000/svg',
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    focusable: 'false' as const,
  };

  if (mode === 'light') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }
  if (mode === 'dark') {
    return (
      <svg {...common}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      </svg>
    );
  }
  // auto：半明半暗
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * 玻璃主题切换（React island）。
 * 模式循环：自动（跟随系统）→ 浅色 → 深色；选择写入 localStorage.theme。
 * 首屏的 data-theme 由 BaseLayout 的 head 内联脚本按同一规则设置，避免闪烁。
 */
export function GlassThemeToggle() {
  // 挂载前用 auto 渲染（与 SSR 一致），挂载后读取真实模式
  const [mode, setMode] = useState<ThemeMode>('auto');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme-mode');
    if (isThemeMode(current)) setMode(current);
    setMounted(true);
  }, []);

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(mode) + 1) % ORDER.length] ?? 'auto';
    setMode(next);
    applyMode(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable */
    }
  };

  const label = mounted ? LABELS[mode] : '主题';

  return (
    <GlassSurface
      padding="0px"
      cornerRadius={999}
      displacementScale={36}
      blurAmount={0.02}
      saturation={130}
      aberrationIntensity={1}
      elasticity={0.15}
      contentClassName="flex items-center justify-center"
    >
      <button
        id="theme-toggle"
        type="button"
        className="spring-hit text-text rounded-pill inline-flex h-10 w-10 items-center justify-center border-0 bg-transparent p-0"
        onClick={cycle}
        aria-label={`主题：${label}（点击切换）`}
        title={`主题：${label}（点击切换 自动/浅色/深色）`}
      >
        <span key={mode} className="icon-spring">
          <ModeIcon mode={mode} />
        </span>
      </button>
    </GlassSurface>
  );
}
