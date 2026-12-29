/**
 * 动效逻辑（按需加载）
 * - 遵循 prefers-reduced-motion
 * - 光标光晕与悬停倾斜仅在桌面端 hover 设备启用
 */

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function isHoverDevice(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: hover) and (min-width: 1024px)').matches
  );
}

/** 滚动入场：给带 .reveal 的元素加 .is-visible */
export function initReveal(): void {
  const elements = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  if (elements.length === 0) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    elements.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 },
  );

  elements.forEach((el) => observer.observe(el));
}

/** 光标光晕：跟随指针的柔和光斑（首次移动即淡入，离开窗口淡出） */
export function initCursorGlow(): void {
  if (prefersReducedMotion() || !isHoverDevice()) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  glow.setAttribute('aria-hidden', 'true');
  document.body.appendChild(glow);

  let raf = 0;
  let lastX = 0;
  let lastY = 0;

  const show = () => glow.classList.add('is-active');
  const hide = () => glow.classList.remove('is-active');

  const move = (e: PointerEvent) => {
    lastX = e.clientX;
    lastY = e.clientY;
    show();
    if (!raf) {
      raf = requestAnimationFrame(() => {
        glow.style.transform = `translate3d(${lastX}px, ${lastY}px, 0) translate(-50%, -50%)`;
        raf = 0;
      });
    }
  };

  window.addEventListener('pointermove', move, { passive: true });
  // 指针离开窗口：淡出；重新进入由 pointermove 负责淡入
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
}

/** 悬停倾斜：给带 .tilt 的卡片加 3D 倾斜 */
export function initTilt(): void {
  if (prefersReducedMotion() || !isHoverDevice()) return;

  const cards = document.querySelectorAll<HTMLElement>('.tilt');
  cards.forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty('--tilt-x', `${(-y * 4).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(x * 4).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
}

/** 阅读进度百分比（0–100，纯函数便于单测） */
export function readProgress(
  scrollY: number,
  scrollHeight: number,
  viewportHeight: number,
): number {
  const scrollable = scrollHeight - viewportHeight;
  if (scrollable <= 0) return 100;
  return Math.min(100, Math.max(0, (scrollY / scrollable) * 100));
}

export interface PercentDigits {
  /** 与 aria-valuenow 一致的整数百分比（0–100） */
  value: number;
  /** 百位：仅 100 为 '1'，否则为空字符串（不占宽度） */
  hundreds: string;
  tens: string;
  ones: string;
}

/** 把百分比 Round 后拆成三位数字，保证数字滚轮与 aria-valuenow 完全一致 */
export function splitPercentDigits(percent: number): PercentDigits {
  const value = Math.min(100, Math.max(0, Math.round(percent)));
  if (value === 100) return { value, hundreds: '1', tens: '0', ones: '0' };
  return {
    value,
    hundreds: '',
    tens: String(Math.floor(value / 10)),
    ones: String(value % 10),
  };
}

/** 阅读进度条 + 进度环 + 逐位滚动百分比（仅文章页存在对应元素时激活） */
export function initReadProgress(): void {
  const root = document.querySelector<HTMLElement>('[data-read-progress]');
  const digits = document.querySelector<HTMLElement>('[data-read-percent]');
  if (!root && !digits) return;

  const hundreds = digits?.querySelector<HTMLElement>('[data-digit="hundreds"]');
  const tens = digits?.querySelector<HTMLElement>('[data-digit="tens"]');
  const ones = digits?.querySelector<HTMLElement>('[data-digit="ones"]');

  let raf = 0;
  const update = () => {
    raf = 0;
    const percent = readProgress(
      window.scrollY,
      document.documentElement.scrollHeight,
      window.innerHeight,
    );
    const parts = splitPercentDigits(percent);
    root?.style.setProperty('--progress', (parts.value / 100).toFixed(4));
    root?.setAttribute('aria-valuenow', String(parts.value));
    digits?.style.setProperty('--hundreds-width', parts.hundreds ? '1em' : '0em');
    hundreds?.style.setProperty('--digit', parts.hundreds === '1' ? '1' : '0');
    tens?.style.setProperty('--digit', parts.tens);
    ones?.style.setProperty('--digit', parts.ones);
  };

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };

  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
}

/** 入口：页面加载后调用 */
export function initMotion(): void {
  initReveal();
  initCursorGlow();
  initTilt();
  initReadProgress();
}
