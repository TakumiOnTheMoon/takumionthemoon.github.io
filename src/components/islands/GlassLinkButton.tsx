'use client';

import { GlassSurface } from './GlassSurface';

export interface GlassLinkButtonProps {
  href: string;
  children: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** 主按钮使用品牌渐变文字色（tinted）或不使用（clear） */
  tone?: 'primary' | 'plain';
  /** 末端显示箭头图标 */
  arrow?: boolean;
}

function ArrowIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

const PADDINGS: Record<NonNullable<GlassLinkButtonProps['size']>, string> = {
  sm: '6px 14px',
  md: '10px 18px',
  lg: '12px 22px',
  xl: '16px 28px',
};

/**
 * 以玻璃按钮形式渲染的站内/站外链接。
 * primary 使用品牌渐变底色 + 白字；plain 使用 clear 玻璃。
 */
export function GlassLinkButton({
  href,
  children,
  size = 'lg',
  tone = 'primary',
  arrow = false,
}: GlassLinkButtonProps) {
  return (
    <GlassSurface
      padding={PADDINGS[size]}
      cornerRadius={999}
      displacementScale={36}
      blurAmount={0.02}
      saturation={130}
      aberrationIntensity={1}
      elasticity={0.15}
      contentClassName="inline-flex items-center justify-center"
    >
      <a
        href={href}
        className={`rounded-pill inline-flex items-center justify-center gap-2 text-sm font-semibold no-underline ${
          tone === 'primary'
            ? 'bg-[linear-gradient(100deg,var(--grad-1),var(--grad-2)_50%,var(--grad-3))] text-white'
            : 'text-text'
        }`}
      >
        {children}
        {arrow && <ArrowIcon />}
      </a>
    </GlassSurface>
  );
}
