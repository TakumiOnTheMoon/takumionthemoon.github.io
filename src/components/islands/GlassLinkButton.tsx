'use client';

import { GlassButton } from '@/components/liquid-glass/glass-button';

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
    <GlassButton
      asChild
      size={size}
      material={tone === 'primary' ? 'tinted' : 'clear'}
      tint={tone === 'primary' ? 0.2 : 0.45}
    >
      <a
        href={href}
        className={
          tone === 'primary'
            ? 'bg-[linear-gradient(100deg,var(--grad-1),var(--grad-2)_50%,var(--grad-3))] text-white'
            : 'text-text'
        }
      >
        {arrow ? (
          <>
            {children}
            <ArrowIcon />
          </>
        ) : (
          children
        )}
      </a>
    </GlassButton>
  );
}
