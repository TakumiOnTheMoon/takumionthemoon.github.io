/**
 * 玻璃渲染相关的纯函数（可在 Node 下单测）
 * 放在这里是为了让 React island 的判定逻辑有单元测试覆盖。
 */

/** 软件 WebGL 渲染器（无 GPU 加速）的特征串：SwiftShader / llvmpipe / Software / Basic Render… */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|basic render|swangle/i;

/** 判断 WebGL renderer 字符串是否代表软件渲染（无 GPU 加速） */
export function isSoftwareRenderer(renderer: string | null | undefined): boolean {
  if (!renderer) return false;
  return SOFTWARE_RENDERER.test(renderer);
}

export interface LiveRepaintInput {
  /** 用户是否开启了「减少动效」 */
  reducedMotion: boolean;
  /** 是否检测到软件 WebGL 渲染器（无 GPU 加速） */
  softwareRenderer: boolean;
}

/**
 * 是否应开启 GlassCard 的 `live`（每帧重绘玻璃）。
 * 只有「背景在动（极光动画）且不是软件渲染」时才值得每帧重绘；
 * 软件渲染下每帧重绘会占满主线程（实测 SwiftShader 约 10 FPS / 100% CPU）。
 */
export function shouldLiveRepaint({ reducedMotion, softwareRenderer }: LiveRepaintInput): boolean {
  if (reducedMotion) return false;
  if (softwareRenderer) return false;
  return true;
}
