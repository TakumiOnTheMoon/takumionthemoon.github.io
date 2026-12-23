import { test, expect } from '@playwright/test';

test.describe('Motion on all pages', () => {
  for (const path of ['/projects/', '/about/']) {
    test(`reveal elements become visible on ${path}`, async ({ page }) => {
      await page.goto(path);
      // 等动效脚本初始化后，.reveal 元素应过渡到 opacity 1
      await page.waitForFunction(
        () =>
          Array.from(document.querySelectorAll('.reveal')).every(
            (el) => getComputedStyle(el).opacity === '1',
          ),
        undefined,
        { timeout: 15000 },
      );
    });
  }

  test('cursor glow is initialised and follows the pointer on sub pages', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'hover device only');
    await page.goto('/about/');
    // 动效脚本会在空闲时创建 .cursor-glow
    await page.waitForFunction(() => !!document.querySelector('.cursor-glow'), undefined, {
      timeout: 15000,
    });
    await page.mouse.move(320, 320);
    await expect(page.locator('.cursor-glow')).toHaveClass(/is-active/);
  });
});
