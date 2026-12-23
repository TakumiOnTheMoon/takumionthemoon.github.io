import { test, expect } from '@playwright/test';

test.describe('Liquid glass islands', () => {
  test('desktop nav is a glass toolbar with accessible links', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'desktop nav only');
    await page.goto('/');
    const toolbar = page.getByRole('toolbar', { name: '主导航菜单' });
    await expect(toolbar).toBeVisible();

    // 每个导航项都是一个真实链接
    const links = toolbar.getByRole('link');
    await expect(links).toHaveCount(4);
    await expect(toolbar.getByRole('link', { name: '首页' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  test('nav works with keyboard (arrow keys move between items)', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'desktop nav only');
    await page.goto('/');
    // 等 island hydration 完成（玻璃组件的键盘逻辑在 hydration 之后才挂上）
    await page.waitForFunction(
      () => document.querySelectorAll('astro-island:not([ssr])').length > 0,
    );
    const first = page.getByRole('toolbar', { name: '主导航菜单' }).getByRole('link').first();
    await first.focus();
    await page.keyboard.press('ArrowRight');
    const focusedText = await page.evaluate(() => document.activeElement?.textContent?.trim());
    expect(focusedText).toBe('项目');
  });

  test('falls back to plain CSS look without WebGL2 (content still usable)', async ({ page }) => {
    // 关掉 WebGL2，模拟不支持的环境
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      // @ts-expect-error test shim
      HTMLCanvasElement.prototype.getContext = function (type: string, ...args: unknown[]) {
        if (type === 'webgl2' || type === 'webgl') return null;
        return (original as (...a: unknown[]) => unknown).call(this, type, ...args);
      };
    });

    await page.goto('/');
    // 主按钮仍在且可用
    await expect(page.getByRole('link', { name: '查看项目' })).toBeVisible();
    // 导航仍可用（桌面与手机都直接显示四个玻璃导航按钮）
    const toolbar = page.getByRole('toolbar', { name: '主导航菜单' });
    await expect(toolbar.getByRole('link', { name: '项目', exact: true })).toBeVisible();
  });

  test('ships opaque fallback CSS for prefers-reduced-transparency', async ({ page }) => {
    await page.goto('/');
    const ruleText = await page.evaluate(() => {
      const found: string[] = [];
      const walk = (rules: CSSRuleList) => {
        for (const rule of Array.from(rules)) {
          if (rule instanceof CSSMediaRule) {
            if (rule.conditionText.includes('prefers-reduced-transparency')) {
              found.push(rule.cssText);
            }
            walk(rule.cssRules);
          } else if ('cssRules' in rule) {
            walk((rule as CSSGroupingRule).cssRules);
          }
        }
      };
      for (const sheet of Array.from(document.styleSheets)) {
        try {
          walk(sheet.cssRules);
        } catch {
          /* cross-origin */
        }
      }
      return found.join('\n');
    });
    expect(ruleText).toContain('backdrop-filter');
    expect(ruleText).toContain('canvas');
  });

  test('projects list page renders glass cards and links work', async ({ page }) => {
    await page.goto('/projects/');
    const card = page.locator('main a[href="/projects/placeholder-project/"]').first();
    await expect(card).toBeVisible();
    // 卡片是 GlassCard（data-glass-host），并且进入视口后会 hydrate
    await expect(page.locator('main [data-glass-host]').first()).toBeAttached();
    await card.click();
    await expect(page).toHaveURL(/\/projects\/placeholder-project\/$/);
  });

  test('no significant layout shift on load and scroll (mobile)', async ({ page }, testInfo) => {
    if (testInfo.project.name !== 'mobile-chromium') test.skip();
    await page.addInitScript(() => {
      const w = window as unknown as { __cls?: number };
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          const shift = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
          if (!shift.hadRecentInput) w.__cls = (w.__cls ?? 0) + (shift.value ?? 0);
        }
      }).observe({ type: 'layout-shift', buffered: true } as PerformanceObserverInit);
    });

    await page.goto('/');
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, 900));
    await page.waitForTimeout(1500);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(800);

    const cls = await page.evaluate(() => (window as unknown as { __cls?: number }).__cls ?? 0);
    expect(cls).toBeLessThan(0.1);
  });

  test('active nav item has its own floating glass highlight', async ({ page }) => {
    await page.goto('/');
    const active = page.locator('[role="toolbar"] a[aria-current="page"]');
    await expect(active).toHaveCount(1);
    await expect(active).toHaveClass(/nav-highlight/);
    const style = await active.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        bg: cs.backgroundColor,
        backdrop: cs.backdropFilter || cs.getPropertyValue('-webkit-backdrop-filter'),
      };
    });
    expect(style.bg).not.toBe('rgba(0, 0, 0, 0)');
    expect(style.backdrop).toContain('blur');
  });

  test('nav group is centred on desktop and floats at the bottom on mobile', async ({
    page,
  }, testInfo) => {
    await page.goto('/');
    const box = await page.evaluate(() => {
      const toolbar = document.querySelector('[role="toolbar"]');
      if (!toolbar) return null;
      const rect = toolbar.getBoundingClientRect();
      let positioned: { position: string; rect: DOMRect } | null = null;
      let node: Element | null = toolbar;
      while (node) {
        const position = getComputedStyle(node).position;
        if (position === 'fixed' || position === 'absolute') {
          positioned = { position, rect: node.getBoundingClientRect() };
          break;
        }
        node = node.parentElement;
      }
      return {
        centerX: rect.left + rect.width / 2,
        bottom: rect.bottom,
        innerWidth: window.innerWidth,
        innerHeight: window.innerHeight,
        positioned,
      };
    });
    expect(box).not.toBeNull();
    if (!box) return;
    // 居中
    expect(Math.abs(box.centerX - box.innerWidth / 2)).toBeLessThan(3);

    if (testInfo.project.name === 'mobile-chromium') {
      expect(box.positioned?.position).toBe('fixed');
      // 浮在视口底部附近
      expect(box.innerHeight - box.bottom).toBeLessThan(60);
    } else {
      expect(box.positioned?.position).toBe('absolute');
    }
  });
});
