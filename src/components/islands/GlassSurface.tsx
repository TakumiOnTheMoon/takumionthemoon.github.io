'use client';

import type { CSSProperties, ReactNode } from 'react';

export interface GlassSurfaceProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  padding?: string;
  /** 胶囊（pill）或面板（panel）圆角 */
  shape?: 'pill' | 'panel';
  /** 语义外晕状态：默认 / 强调 / 绿色完成 / 暖橙提示 */
  tone?: 'default' | 'accent' | 'success' | 'warn';
  /** 铺满父容器宽度（卡片 / 面板） */
  block?: boolean;
  style?: CSSProperties;
  role?: string;
  ariaLabel?: string;
  onClick?: () => void;
}

/**
 * 全站统一的纯 CSS 通透胶囊表面：
 * 微透底色 + backdrop-filter 轻模糊 + 1px 极细高光内描边 + 多层柔和影 + 语义外晕。
 * 不使用 SVG feDisplacementMap / WebGL，Chrome / Safari / Firefox 表现一致。
 * 参数集中在 tokens.css 的 --capsule-* 变量，组件内不写裸色值。
 */
export function GlassSurface({
  children,
  className = '',
  contentClassName = '',
  padding = '0px',
  shape = 'pill',
  tone = 'default',
  block = false,
  style,
  role,
  ariaLabel,
  onClick,
}: GlassSurfaceProps) {
  const toneClass = tone === 'default' ? '' : ` capsule--${tone}`;
  const shapeClass = shape === 'panel' || block ? ' capsule--panel' : '';

  return (
    <div
      className={`capsule${shapeClass}${toneClass} ${className}`}
      data-capsule=""
      role={role}
      aria-label={ariaLabel}
      style={{ padding, ...style }}
      onClick={onClick}
    >
      <div className={contentClassName}>{children}</div>
    </div>
  );
}
