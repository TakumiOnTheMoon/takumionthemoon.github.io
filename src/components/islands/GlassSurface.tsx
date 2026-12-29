'use client';

import * as LiquidGlassModule from 'liquid-glass-react';
import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';

// 该包无 exports 字段：Node SSR 走 CJS（default 为 { default: fn }），
// 浏览器构建走 ESM（default 即 fn）；此处统一解包。
const LiquidGlass =
  (LiquidGlassModule.default as unknown as { default?: typeof LiquidGlassModule.default })
    .default ?? LiquidGlassModule.default;

export interface GlassSurfaceProps {
  children: ReactNode;
  className?: string;
  contentClassName?: string;
  padding?: string;
  cornerRadius?: number;
  displacementScale?: number;
  blurAmount?: number;
  saturation?: number;
  aberrationIntensity?: number;
  elasticity?: number;
  mode?: 'standard' | 'polar' | 'prominent' | 'shader';
  style?: CSSProperties;
  role?: string;
  ariaLabel?: string;
  onClick?: () => void;
  /** 铺满父容器宽度（卡片 / 面板） */
  block?: boolean;
}

/** 读取减少动效偏好，供 LiquidGlass 的 elasticity 使用 */
function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(motionMq.matches);
    update();
    motionMq.addEventListener('change', update);
    return () => motionMq.removeEventListener('change', update);
  }, []);
  return reduced;
}

/**
 * 统一封装 Liquid Glass React（rdev/liquid-glass-react）：
 * 边缘折射明显、中心文字与图标保持锐利（滤镜只作用于 .glass__warp 背景层）。
 * 参数集中在 tokens.css 的玻璃变量 + 下方默认值，避免各 island 各自裸调。
 */
export function GlassSurface({
  children,
  className = '',
  contentClassName = '',
  padding = '0px',
  cornerRadius = 20,
  displacementScale = 42,
  blurAmount = 0.02,
  saturation = 130,
  aberrationIntensity = 1.2,
  elasticity = 0.12,
  mode = 'standard',
  style,
  role,
  ariaLabel,
  onClick,
  block = false,
}: GlassSurfaceProps) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className={`lg-surface ${block ? 'lg-surface--block block w-full' : 'inline-block'} ${className}`}
      data-glass-host=""
      role={role}
      aria-label={ariaLabel}
      style={style}
    >
      <LiquidGlass
        className="lg-surface__glass"
        padding={padding}
        cornerRadius={cornerRadius}
        displacementScale={displacementScale}
        blurAmount={blurAmount}
        saturation={saturation}
        aberrationIntensity={aberrationIntensity}
        elasticity={reducedMotion ? 0 : elasticity}
        mode={mode}
        overLight={false}
        onClick={onClick}
      >
        <div className={contentClassName}>{children}</div>
      </LiquidGlass>
    </div>
  );
}
