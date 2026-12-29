'use client';

import type { ReactNode } from 'react';
import { GlassSurface } from './GlassSurface';

export type GlassIconName = 'github' | 'email' | 'rss' | 'x' | 'weibo' | 'zhihu';

export interface GlassIconLink {
  href: string;
  label: string;
  icon: GlassIconName;
}

const PATHS: Record<GlassIconName, ReactNode> = {
  github: (
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  ),
  email: (
    <>
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </>
  ),
  rss: (
    <>
      <path d="M4 11a9 9 0 0 1 9 9" />
      <path d="M4 4a16 16 0 0 1 16 16" />
      <circle cx="5" cy="19" r="1" />
    </>
  ),
  x: (
    <>
      <path d="M4 4l7.5 9.5L4.5 20" />
      <path d="M20 4l-7.5 9.5L19.5 20" />
    </>
  ),
  weibo: (
    <>
      <circle cx="12" cy="13" r="7" />
      <path d="M17 4a5 5 0 0 1 3 3" />
    </>
  ),
  zhihu: (
    <>
      <path d="M5 6h9" />
      <path d="M9.5 6v12" />
      <path d="M5 12h9" />
      <path d="M14 6l5 12" />
    </>
  ),
};

function IconSvg({ name }: { name: GlassIconName }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  );
}

/** 社交图标链接（玻璃按钮，40×40），用于页脚 */
export function GlassIconLinks({ items }: { items: GlassIconLink[] }) {
  return (
    <ul className="flex items-center gap-3">
      {items.map((item) => {
        const external = item.href.startsWith('http');
        return (
          <li key={item.href}>
            <GlassSurface
              padding="0px"
              cornerRadius={999}
              displacementScale={36}
              blurAmount={0.02}
              saturation={130}
              aberrationIntensity={1}
              elasticity={0.12}
              contentClassName="flex items-center justify-center"
            >
              <a
                href={item.href}
                aria-label={item.label}
                title={item.label}
                className="text-text rounded-pill inline-flex h-10 w-10 items-center justify-center no-underline"
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <IconSvg name={item.icon} />
              </a>
            </GlassSurface>
          </li>
        );
      })}
    </ul>
  );
}
