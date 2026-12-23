'use client';

import { useEffect, useState } from 'react';
import { isSoftwareRenderer, shouldLiveRepaint } from '@lib/glass';

/** 读取一次 WebGL renderer 字符串（结果在模块级缓存，避免每个 island 重复探测） */
let cachedRenderer: string | null | undefined;

function readRendererString(): string | null {
  if (cachedRenderer !== undefined) return cachedRenderer;
  cachedRenderer = null;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ?? (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      if (ext) {
        cachedRenderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
      }
      // 探测完立刻释放上下文，避免占用 WebGL context 配额
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    cachedRenderer = null;
  }
  return cachedRenderer;
}

/**
 * GlassCard 是否开启 `live`（每帧重绘）：
 * - `prefers-reduced-motion: reduce` → 极光静止，不重绘
 * - 软件 WebGL 渲染（无 GPU 加速）→ 不重绘（省电，避免主线程被打满）
 * - 其余情况 → 重绘，让玻璃跟随极光背景
 */
export function useLiveGlass(): boolean {
  // 默认 false：先不每帧重绘，挂载后按条件开启（避免软件渲染设备一上来就满帧重绘）
  const [live, setLive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () =>
      setLive(
        shouldLiveRepaint({
          reducedMotion: mq.matches,
          softwareRenderer: isSoftwareRenderer(readRendererString()),
        }),
      );
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return live;
}
