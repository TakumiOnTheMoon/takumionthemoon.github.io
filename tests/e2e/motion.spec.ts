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

test.describe('UI motion patterns', () => {
  test('hero title splits into staggered characters with an accessible label', async ({ page }) => {
    await page.goto('/');
    const heading = page.locator('h1');
    await expect(heading).toHaveAttribute('aria-label', '把想法做成简单的东西');

    const chars = page.locator('.hero-char');
    await expect(chars).toHaveCount(10);
    await expect(chars.first()).toHaveAttribute('aria-hidden', 'true');

    const delays = await chars.evaluateAll((els) =>
      els.map((el) => getComputedStyle(el).animationDelay.split(',')[0]?.trim()),
    );
    expect(delays[0]).not.toBe(delays[delays.length - 1]);

    await expect
      .poll(async () => chars.first().evaluate((el) => getComputedStyle(el).animationName))
      .toContain('hero-char-in');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await expect(chars.first()).toHaveCSS('animation-name', 'none');
    await expect(chars.first()).toHaveCSS('opacity', '1');
  });

  test('theme toggle icon uses spring pop on state change', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(
      () => document.querySelectorAll('astro-island:not([ssr])').length > 0,
    );
    const icon = page.locator('#theme-toggle .icon-spring');
    await expect(icon).toHaveCSS('animation-name', 'icon-pop');
    await page.locator('#theme-toggle').click();
    await expect(icon).toHaveCSS('animation-name', 'icon-pop');
  });

  test('copy email button shows completion state and writes to clipboard', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/about/');
    await page.waitForFunction(
      () => document.querySelectorAll('astro-island:not([ssr])').length > 0,
    );

    const button = page.getByRole('button', { name: /复制邮箱/ });
    await button.click();
    await expect(page.getByRole('button', { name: /已复制/ })).toBeVisible();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toBe('hi.takumionthemoon@gmail.com');
  });

  test('copy email falls back to hidden textarea when Clipboard API is unavailable', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
      (document as unknown as { execCommand: (cmd: string) => boolean }).execCommand = () => true;
    });
    await page.goto('/about/');
    await page.waitForFunction(
      () => document.querySelectorAll('astro-island:not([ssr])').length > 0,
    );
    await page.getByRole('button', { name: /复制邮箱/ }).click();
    await expect(page.getByRole('button', { name: /已复制/ })).toBeVisible();
    await expect(page.locator('[role="status"][aria-live="polite"]')).toContainText('已复制');
  });

  test('copy email shows error state instead of false success', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new Error('denied')) },
        configurable: true,
      });
      (document as unknown as { execCommand: (cmd: string) => boolean }).execCommand = () => false;
    });
    await page.goto('/about/');
    await page.waitForFunction(
      () => document.querySelectorAll('astro-island:not([ssr])').length > 0,
    );
    await page.getByRole('button', { name: /复制邮箱/ }).click();
    await expect(page.getByRole('button', { name: /复制失败/ })).toBeVisible();
    await expect(page.locator('[role="status"][aria-live="polite"]')).toContainText('复制失败');
    await expect(page.getByRole('button', { name: /已复制/ })).toHaveCount(0);
  });
});
