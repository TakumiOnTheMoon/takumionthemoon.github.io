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

  test('falls back to plain CSS look without WebGL2 (content still usable)', async ({
    page,
  }, testInfo) => {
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
    // 导航仍可用：桌面看玻璃工具栏，手机看折叠菜单
    if (testInfo.project.name === 'desktop-chromium') {
      const toolbar = page.getByRole('toolbar', { name: '主导航菜单' });
      await expect(toolbar.getByRole('link', { name: '项目' })).toBeVisible();
    } else {
      await page.locator('summary[aria-label="打开菜单"]').click();
      await expect(page.getByRole('link', { name: '项目', exact: true }).last()).toBeVisible();
    }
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
});
