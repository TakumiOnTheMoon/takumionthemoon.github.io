import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Home page', () => {
  test('shows hero, projects, about and posts sections', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Takumi Wu/);
    await expect(page.locator('h1')).toContainText('把想法做成');
    await expect(page.getByRole('heading', { name: '作品' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '关于' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '最近写的' })).toBeVisible();
  });

  const analyzeAfterMotion = async (page: import('@playwright/test').Page) => {
    // 等待滚动入场动画结束，避免取到 opacity 过渡中的混合色
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll('.reveal')).every(
        (el) => getComputedStyle(el).opacity === '1',
      ),
    );
    return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  };

  test('has no accessibility violations on home page (dark)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const results = await analyzeAfterMotion(page);
    expect(results.violations).toEqual([]);
  });

  test('has no accessibility violations on home page (light)', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('theme', 'light');
      } catch {
        /* ignore */
      }
    });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const results = await analyzeAfterMotion(page);
    expect(results.violations).toEqual([]);
  });

  test('follows the system color scheme by default (auto), and reacts to changes', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'auto');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('aurora background uses only transform animation and stops under reduced motion', async ({
    page,
  }) => {
    await page.goto('/');
    const style = await page.evaluate(() => {
      const pseudo = getComputedStyle(document.body, '::before');
      return {
        animationName: pseudo.animationName,
        backgroundImage: pseudo.backgroundImage,
        position: pseudo.position,
      };
    });
    expect(style.position).toBe('fixed');
    expect(style.backgroundImage).toContain('radial-gradient');
    expect(style.animationName).toBe('aurora-drift');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    const reduced = await page.evaluate(
      () => getComputedStyle(document.body, '::before').animationName,
    );
    expect(reduced).toBe('none');
  });

  test('navigates to projects list and detail', async ({ page }) => {
    await page.goto('/');
    await page
      .getByRole('toolbar', { name: '主导航菜单' })
      .getByRole('link', { name: '项目', exact: true })
      .click();
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.getByRole('heading', { name: '项目', exact: true, level: 1 })).toBeVisible();

    const card = page.locator('main a[href="/projects/placeholder-project/"]').first();
    await card.click();
    await expect(page).toHaveURL(/\/projects\/placeholder-project\/$/);
  });

  test('theme toggle cycles auto → light → dark and persists', async ({ page }) => {
    await page.goto('/');
    // 等 island hydration（点击由 React 处理）
    await page.waitForFunction(
      () => document.querySelectorAll('astro-island:not([ssr])').length > 0,
    );

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme-mode', 'auto');
    const systemDark = await page.evaluate(
      () => window.matchMedia('(prefers-color-scheme: dark)').matches,
    );
    await expect(html).toHaveAttribute('data-theme', systemDark ? 'dark' : 'light');

    await page.locator('#theme-toggle').click();
    await expect(html).toHaveAttribute('data-theme-mode', 'light');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.locator('#theme-toggle').click();
    await expect(html).toHaveAttribute('data-theme-mode', 'dark');
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.locator('#theme-toggle').click();
    await expect(html).toHaveAttribute('data-theme-mode', 'auto');

    // 手动选择会被记住（刷新后仍生效）
    await page.locator('#theme-toggle').click(); // light
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'light');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('theme toggle is keyboard accessible', async ({ page }) => {
    await page.goto('/');
    await page.waitForFunction(
      () => document.querySelectorAll('astro-island:not([ssr])').length > 0,
    );
    await page.locator('#theme-toggle').focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme-mode', 'light');
  });

  test('404 page is reachable', async ({ page }) => {
    await page.goto('/this-page-does-not-exist/');
    await expect(page.locator('body')).toContainText('404');
    await page.getByRole('link', { name: '回首页' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('blog empty state is shown when no posts', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page.locator('body')).toContainText('还没有文章');
  });

  test('about page shows profile and placeholders', async ({ page }) => {
    await page.goto('/about/');
    await expect(page.getByRole('heading', { name: '关于我' })).toBeVisible();
    await expect(page.locator('body')).toContainText('技能');
  });
});

test.describe('SEO metadata', () => {
  test('has canonical, og tags and structured data', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://takumionthemoon.github.io/',
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  });
});

test.describe('Mobile layout', () => {
  test('renders home page on mobile viewport', async ({ page }, testInfo) => {
    if (testInfo.project.name !== 'mobile-chromium') test.skip();
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    // 移动端同样直接显示四个玻璃导航按钮（不再有折叠菜单）
    const toolbar = page.getByRole('toolbar', { name: '主导航菜单' });
    await expect(toolbar.getByRole('link', { name: '项目', exact: true })).toBeVisible();
    await expect(toolbar.getByRole('link', { name: '关于', exact: true })).toBeVisible();
    await expect(page.locator('#theme-toggle')).toBeVisible();
  });
});
