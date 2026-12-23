'use client';

import type { ReactNode } from 'react';
import { GlassCard } from '@/components/liquid-glass/glass-card';
import { useLiveGlass } from './useLiveGlass';

export interface GlassPanelProps {
  children?: ReactNode;
  className?: string;
  role?: string;
}

/**
 * 通用玻璃面板：用 GlassCard 包裹任意 Astro 内容（面板 / 卡片）。
 * `live` 与卡片同样按设备能力决定（见 useLiveGlass）。
 */
export function GlassPanel({ children, className = '', role }: GlassPanelProps) {
  const live = useLiveGlass();
  return (
    <GlassCard
      live={live}
      role={role}
      className={`text-text rounded-card border border-transparent ${className}`}
    >
      {children}
    </GlassCard>
  );
}
