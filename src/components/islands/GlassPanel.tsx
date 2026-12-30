'use client';

import type { ReactNode } from 'react';
import { GlassSurface } from './GlassSurface';

export interface GlassPanelProps {
  children?: ReactNode;
  className?: string;
  role?: string;
}

/**
 * 通用玻璃面板：Liquid Glass React 包裹任意 Astro 内容（面板 / 卡片）。
 */
export function GlassPanel({ children, className = '', role }: GlassPanelProps) {
  return (
    <GlassSurface shape="panel" role={role} contentClassName={`text-text ${className}`}>
      {children}
    </GlassSurface>
  );
}
